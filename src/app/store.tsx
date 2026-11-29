import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { initialState } from "../mocks/data";
import { makeFuturePrediction } from "../mocks/forecast";
import { forecastCost, modelSupports, vietnamDate } from "../services/forecast";
import { completeOrder, completePrediction, validateTopup } from "../mocks/adapter";
import { api, ApiError } from "../services/api";
import { postOnce } from "../services/idempotency";
import { API_BASE_URL, TOKEN_PRICE, uid, USE_MOCKS } from "../services/config";
import type {
  Account,
  DemoState,
  ForecastOptions,
  GoldModel,
  GoldRecord,
  Order,
  OrderStatus,
  Prediction,
  Role,
  Transaction,
} from "../services/types";

const EMPTY: DemoState = {
  accounts: [],
  currentId: null,
  models: [],
  gold: [],
  predictions: [],
  orders: [],
  transactions: [],
  guestDay: null,
  audit: [],
};
const KEY = "gold-ai-demo-v1";
function readState(): DemoState {
  if (!USE_MOCKS) return structuredClone(EMPTY);
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) {
      const s = JSON.parse(stored);
      if (s.accounts && s.gold && s.models && s.audit) return s;
    }
  } catch {
    /* Unavailable storage starts a fresh, non-sensitive demo. */
  }
  return initialState();
}

interface Store {
  state: DemoState;
  user: Account | undefined;
  role: Role;
  theme: "light" | "dark";
  setTheme: () => void;
  toast: (message: string) => void;
  notification: string;
  dismiss: () => void;
  switchRole: (role: Role) => void;
  reset: () => void;
  error: string;
  loading: boolean;
  login: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  predict: (options: ForecastOptions) => Promise<Prediction>;
  createOrder: (amount: number, method: "bank" | "momo") => Promise<Order>;
  updateOrder: (id: string, status?: OrderStatus) => Promise<void>;
  updateState: (updater: (state: DemoState) => DemoState) => void;
  saveProfile: (name: string) => Promise<void>;
  refreshGold: () => Promise<void>;
}
const Context = createContext<Store>(null!);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(readState);
  const stateRef = useRef(state);
  const [notification, setNotification] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!USE_MOCKS && !!API_BASE_URL);
  const [theme, changeTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("gold-ai-theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch {}
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const inFlight = useRef(false);
  const orderInFlight = useRef(false);
  const user = state.accounts.find((a) => a.id === state.currentId);
  function updateState(updater: (previous: DemoState) => DemoState) {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
  }
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("gold-ai-theme", theme);
    } catch {}
  }, [theme]);
  useEffect(() => {
    if (USE_MOCKS) {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch {}
    }
  }, [state]);
  useEffect(() => {
    if (notification) {
      const id = setTimeout(() => setNotification(""), 5500);
      return () => clearTimeout(id);
    }
  }, [notification]);
  useEffect(() => {
    if (USE_MOCKS) return;
    if (!API_BASE_URL) {
      setError(
        "API tài khoản, lịch sử và mô hình chưa được cấu hình. Giá XAU/USD dùng nguồn công khai riêng.",
      );
      return;
    }
    const market = Promise.allSettled([
      api.get<GoldRecord[]>("/gold/history"),
      api.get<GoldModel[]>("/models"),
    ]).then(([gold, models]) => {
      updateState((s) => ({
        ...s,
        gold:
          gold.status === "fulfilled"
            ? gold.value.sort((a, b) => a.date.localeCompare(b.date))
            : [],
        models: models.status === "fulfilled" ? models.value : [],
      }));
      const failure = [gold, models].find((item) => item.status === "rejected");
      if (failure?.status === "rejected") setError(failure.reason.message);
    });
    const session = api
      .get<{ authenticated: boolean; account: Account | null }>("/auth/session")
      .then(({ account }) => {
        if (account) updateState((s) => ({ ...s, accounts: [account], currentId: account.id }));
      })
      .catch((e) => {
        setError(e.message);
      });
    Promise.all([market, session]).finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (USE_MOCKS || !user) return;
    let active = true;
    const id = user.id;
    Promise.all([
      api.get<Prediction[]>("/predictions"),
      api.get<Order[]>("/billing/orders"),
      api.get<Transaction[]>("/billing/transactions"),
    ])
      .then(([predictions, orders, transactions]) => {
        if (active && stateRef.current.currentId === id)
          updateState((s) => ({ ...s, predictions, orders, transactions }));
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);
  const toast = (message: string) => setNotification(message);
  const switchRole = (role: Role) => {
    if (!USE_MOCKS) return;
    updateState((s) => ({
      ...s,
      currentId:
        role === "guest" ? null : s.accounts.find((a) => a.role === role && !a.locked)?.id || null,
    }));
    toast(
      `Đã chuyển sang ${role === "guest" ? "Khách" : role === "admin" ? "Quản trị viên" : "Người dùng"} demo.`,
    );
  };
  const login = async (email: string, password: string, name?: string) => {
    if (!USE_MOCKS) {
      const account = await api.post<Account>(name ? "/auth/register" : "/auth/login", {
        email,
        password,
        ...(name ? { name } : {}),
      });
      updateState((s) => ({ ...s, accounts: [account], currentId: account.id }));
      return;
    }
    const existing = stateRef.current.accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase(),
    );
    if (existing?.locked) throw new Error("Tài khoản demo đang bị khóa.");
    if (name && existing) throw new Error("Email này đã có tài khoản demo.");
    if (existing) updateState((s) => ({ ...s, currentId: existing.id }));
    else {
      const account: Account = {
        id: uid("USER"),
        email,
        name: name || email.split("@")[0],
        balance: 0,
        role: "user",
      };
      updateState((s) => ({ ...s, accounts: [...s.accounts, account], currentId: account.id }));
    }
  };
  const logout = async () => {
    if (!USE_MOCKS) {
      try {
        await api.post("/auth/logout", {});
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 401)) {
          toast((e as Error).message);
          return;
        }
      }
    }
    updateState((s) =>
      USE_MOCKS
        ? { ...s, currentId: null }
        : {
            ...s,
            currentId: null,
            accounts: [],
            orders: [],
            predictions: [],
            transactions: [],
            audit: [],
          },
    );
    toast("Bạn đã đăng xuất.");
  };
  const predict = async (options: ForecastOptions): Promise<Prediction> => {
    const { modelIds, horizon, failure, instrument = "GC=F" } = options;
    if (inFlight.current) throw new Error("Một yêu cầu đang được xử lý.");
    inFlight.current = true;
    try {
      const s = stateRef.current;
      const current = s.accounts.find((a) => a.id === s.currentId);
      const issuedAt = new Date();
      const cost = forecastCost(current?.role || "guest", modelIds.length);
      const today = vietnamDate(issuedAt);
      const admin = current?.role === "admin";
      if (
        (admin
          ? modelIds.length < 1 || modelIds.length > s.models.length
          : ![1, 3].includes(modelIds.length)) ||
        new Set(modelIds).size !== modelIds.length
      )
        throw new Error(
          admin
            ? "Chọn ít nhất một mô hình khác nhau."
            : "Vui lòng chọn đúng 1 hoặc 3 mô hình khác nhau.",
        );
      if (!Number.isInteger(horizon) || horizon < 1)
        throw new Error("Số phiên phải là số nguyên dương.");
      if (!current && (horizon !== 1 || modelIds.length !== 1 || modelIds[0] !== "LightGBM"))
        throw new Error("Vui lòng đăng nhập để sử dụng tính năng này.");
      if (!current && s.guestDay === today)
        throw new Error("Bạn đã dùng hết lượt miễn phí hôm nay. Đăng nhập để tiếp tục.");
      if (current && current.balance < cost)
        throw new Error(`Bạn còn thiếu ${cost - current.balance} token. Vui lòng nạp thêm.`);
      if (
        modelIds.some(
          (id) =>
            !s.models.some(
              (m) =>
                m.id === id &&
                !modelSupports(
                  m,
                  instrument,
                  horizon,
                  options.requestedHorizon || "sessions",
                  USE_MOCKS,
                ),
            ),
        )
      )
        throw new Error("Có mô hình đang tạm ngưng hoặc không hỗ trợ số phiên đã chọn.");
      if (!USE_MOCKS) {
        const raw = await postOnce<Prediction>(`predict:${current?.id || "guest"}`, "/predict", {
          modelIds,
          horizon,
          series: instrument,
          ...(options.requestedHorizon ? { requested_horizon: options.requestedHorizon } : {}),
        });
        const result = !raw.fx && options.fx ? { ...raw, fx: options.fx } : raw;
        if (current) {
          updateState((prev) => ({
            ...prev,
            predictions: [result, ...prev.predictions.filter((p) => p.id !== result.id)],
          }));
          try {
            const account = await api.get<Account>("/auth/me");
            updateState((prev) => ({
              ...prev,
              accounts: prev.accounts.map((a) => (a.id === account.id ? account : a)),
            }));
          } catch {
            toast(
              "Dự báo đã hoàn thành. Số dư đang chờ đồng bộ; không chạy lại để kiểm tra số dư.",
            );
          }
        }
        return result;
      }
      await new Promise((resolve) => setTimeout(resolve, 1400));
      if (failure)
        throw new Error(
          "Mô hình LSTM không phản hồi. Toàn bộ lượt đã hủy, không trừ token. Bạn có thể thử lại.",
        );
      if (!options.anchor)
        throw new Error("Chưa có giá gốc hiện tại để dự báo. Không dùng lịch sử demo thay thế.");
      if (
        options.anchor &&
        (Date.parse(options.anchor.asOf) > issuedAt.getTime() + 300000 ||
          issuedAt.getTime() - Date.parse(options.anchor.asOf) > 36 * 3600000 ||
          !Number.isFinite(Date.parse(options.anchor.asOf)))
      )
        throw new Error("Giá gốc đã cũ hoặc thiếu mốc nguồn. Không trừ token.");
      const result = makeFuturePrediction(
        current?.id || "guest",
        options,
        s.models,
        cost,
        issuedAt,
      );
      if (result.runDate && result.points.some((point) => point.date <= vietnamDate()))
        throw new Error("Mốc dự báo đã qua, hãy chạy lại. Không trừ token.");
      updateState((prev) => completePrediction(prev, result, today));
      return result;
    } finally {
      inFlight.current = false;
    }
  };
  const createOrder = async (amount: number, method: "bank" | "momo"): Promise<Order> => {
    if (orderInFlight.current) throw new Error("Đơn nạp đang được tạo.");
    orderInFlight.current = true;
    try {
      const current = stateRef.current.accounts.find((a) => a.id === stateRef.current.currentId);
      if (!current) throw new Error("Vui lòng đăng nhập để nạp token.");
      validateTopup(amount);
      const order: Order = USE_MOCKS
        ? {
            id: uid("NAP"),
            userId: current.id,
            amount,
            tokens: amount / TOKEN_PRICE,
            method,
            status: "pending",
            createdAt: new Date().toISOString(),
          }
        : await postOnce<Order>(`topup:${current.id}`, "/billing/orders", { amount, method });
      updateState((s) => ({ ...s, orders: [order, ...s.orders] }));
      return order;
    } finally {
      orderInFlight.current = false;
    }
  };
  const updateOrder = async (id: string, status?: OrderStatus) => {
    if (!USE_MOCKS) {
      const order = await api.get<Order>(`/billing/orders/${encodeURIComponent(id)}`);
      const account = await api.get<Account>("/auth/me");
      updateState((s) => ({
        ...s,
        orders: s.orders.map((o) => (o.id === id ? order : o)),
        accounts: s.accounts.map((a) => (a.id === account.id ? account : a)),
      }));
      return;
    }
    const order = stateRef.current.orders.find(
      (o) => o.id === id && o.userId === stateRef.current.currentId,
    );
    if (!order || order.status !== "pending") return;
    if (!status) {
      toast("Đang chờ xác nhận. Demo: chọn một kết quả giả lập bên dưới.");
      return;
    }
    updateState((s) => completeOrder(s, id, order.userId, status));
    toast(
      status === "paid"
        ? `Đã cộng ${order.tokens} token demo vào ví.`
        : "Đã cập nhật trạng thái đơn demo.",
    );
  };
  const saveProfile = async (name: string) => {
    if (!name.trim()) throw new Error("Vui lòng nhập họ tên.");
    if (!USE_MOCKS) await api.patch("/auth/me", { name });
    updateState((s) => ({
      ...s,
      accounts: s.accounts.map((a) => (a.id === s.currentId ? { ...a, name: name.trim() } : a)),
    }));
    toast("Đã cập nhật hồ sơ.");
  };
  return (
    <Context.Provider
      value={{
        state,
        user,
        role: user?.role || "guest",
        theme,
        setTheme: () => changeTheme((t) => (t === "light" ? "dark" : "light")),
        toast,
        notification,
        dismiss: () => setNotification(""),
        switchRole,
        reset: () => {
          if (USE_MOCKS) {
            updateState(() => initialState());
            toast("Đã đặt lại dữ liệu demo.");
          }
        },
        error,
        loading,
        login,
        logout,
        predict,
        createOrder,
        updateOrder,
        updateState,
        saveProfile,
        refreshGold: async () => {
          if (USE_MOCKS || !API_BASE_URL) return;
          const gold = await api.get<GoldRecord[]>("/gold/history");
          updateState((s) => ({
            ...s,
            gold: [...gold].sort((a, b) => a.date.localeCompare(b.date)),
          }));
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useStore = () => useContext(Context);
