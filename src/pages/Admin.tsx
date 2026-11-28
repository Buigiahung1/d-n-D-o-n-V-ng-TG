import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  Activity,
  ArrowUpRight,
  Check,
  Coins,
  Database,
  Edit3,
  FileClock,
  Layers3,
  LockKeyhole,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UnlockKeyhole,
  Users,
  Wallet,
} from "lucide-react";
import { RowActions } from "../components/RowActions";
import { DatasetPanel } from "../components/DatasetPanel";
import { useStore } from "../app/store";
import { Badge, Empty, Modal, Notice, OrderBadge, PageTitle, PanelTitle } from "../components/ui";
import { dateLabel, money, number, uid, USE_MOCKS } from "../services/config";
import type { Account, DemoState, GoldRecord } from "../services/types";
import { api } from "../services/api";
import { postOnce } from "../services/idempotency";

const tabs = [
  { to: "/admin", label: "Tổng quan", icon: Activity, end: true },
  { to: "/admin/users", label: "Người dùng", icon: Users },
  { to: "/admin/data", label: "Dữ liệu vàng", icon: Database },
  { to: "/admin/models", label: "Mô hình", icon: Layers3 },
  { to: "/admin/predictions", label: "Dự báo", icon: FileClock },
  { to: "/admin/topups", label: "Đơn nạp", icon: Wallet },
];
export default function Admin() {
  const { state: sharedState, user, updateState, toast } = useStore();
  const [remoteState, setRemoteState] = useState<DemoState | null>(null);
  const state = USE_MOCKS
    ? sharedState
    : remoteState || {
        ...sharedState,
        accounts: [],
        orders: [],
        predictions: [],
        audit: [],
      };
  const section = useLocation().pathname.split("/")[2] || "overview";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editingUser, setEditingUser] = useState<Partial<Account> | null>(null);
  const [deleting, setDeleting] = useState<Account | GoldRecord | null>(null);
  const [adjusting, setAdjusting] = useState<Account | null>(null);
  const [goldEdit, setGoldEdit] = useState<Partial<GoldRecord> | null>(null);
  const [newGold, setNewGold] = useState(false);
  const [error, setError] = useState("");
  async function reloadAdmin() {
    const [accounts, audit, predictions, orders] = await Promise.all([
      api.get<DemoState["accounts"]>("/admin/users"),
      api.get<DemoState["audit"]>("/admin/audit"),
      api.get<DemoState["predictions"]>("/admin/predictions"),
      api.get<DemoState["orders"]>("/admin/topups"),
    ]);
    setRemoteState({ ...sharedState, accounts, audit, predictions, orders });
  }
  useEffect(() => {
    if (!USE_MOCKS) reloadAdmin().catch((e) => setError(e.message));
  }, [user?.id]);
  function mutate(action: string, updater: (s: DemoState) => DemoState) {
    if (!USE_MOCKS) {
      toast("Thao tác quản trị thật đang chờ tích hợp API và kiểm tra quyền server.");
      return;
    }
    updateState((s) => ({
      ...updater(s),
      audit: [
        { id: uid("AUDIT"), actor: user!.id, action, createdAt: new Date().toISOString() },
        ...s.audit,
      ],
    }));
    toast(action);
  }
  function protectedAdmin(account: Account, nextRole?: string) {
    if (account.id === user?.id && nextRole !== "admin")
      return "Không thể xóa, khóa hoặc hạ quyền tài khoản đang thao tác.";
    if (
      account.role === "admin" &&
      !account.locked &&
      state.accounts.filter((a) => a.role === "admin" && !a.locked).length <= 1 &&
      nextRole !== "admin"
    )
      return "Không thể thay đổi quản trị viên hoạt động cuối cùng.";
    return "";
  }
  async function saveUser(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name")).trim(),
      email = String(fd.get("email")).trim(),
      role = String(fd.get("role")) as Account["role"];
    const existing = editingUser?.id
      ? state.accounts.find((a) => a.id === editingUser.id)
      : undefined;
    const blocked = existing && protectedAdmin(existing, role);
    if (blocked) {
      setError(blocked);
      return;
    }
    if (!USE_MOCKS) {
      try {
        if (existing) await api.patch(`/admin/users/${encodeURIComponent(existing.id)}`, { name, email, role });
        else await api.post("/admin/users", { name, email, role, password: String(fd.get("password")) });
        await reloadAdmin();
        setEditingUser(null);
        toast("Đã cập nhật tài khoản và ghi nhật ký server.");
      } catch (e) {
        setError((e as Error).message);
      }
      return;
    }
    if (
      state.accounts.some(
        (a) => a.email.toLowerCase() === email.toLowerCase() && a.id !== existing?.id,
      )
    ) {
      setError("Email đã tồn tại.");
      return;
    }
    mutate(existing ? `Đã cập nhật người dùng ${name}` : `Đã thêm người dùng ${name}`, (s) => ({
      ...s,
      accounts: existing
        ? s.accounts.map((a) => (a.id === existing.id ? { ...a, name, email, role } : a))
        : [...s.accounts, { id: uid("USER"), name, email, role, balance: 0 }],
    }));
    setEditingUser(null);
  }
  function saveGold(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const record: GoldRecord = {
      date: String(fd.get("date")),
      open: Number(fd.get("open")),
      high: Number(fd.get("high")),
      low: Number(fd.get("low")),
      close: Number(fd.get("close")),
      volume: fd.get("volume") ? Number(fd.get("volume")) : undefined,
    };
    if (
      record.low > Math.min(record.open, record.close) ||
      record.high < Math.max(record.open, record.close) ||
      record.low > record.high
    ) {
      setError("Low phải ≤ Open/Close và High phải ≥ Open/Close.");
      return;
    }
    if (newGold && state.gold.some((r) => r.date === record.date)) {
      setError("Ngày giao dịch đã tồn tại.");
      return;
    }
    if ([0, 6].includes(new Date(`${record.date}T12:00:00Z`).getUTCDay())) {
      setError("Không thêm giá cho ngày cuối tuần.");
      return;
    }
    mutate(`${newGold ? "Đã thêm" : "Đã cập nhật"} dữ liệu giá ${record.date}`, (s) => ({
      ...s,
      gold: [...s.gold.filter((r) => r.date !== record.date), record].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    }));
    setGoldEdit(null);
  }
  async function deleteItem() {
    if (!deleting) return;
    if ("email" in deleting) {
      const blocked = protectedAdmin(deleting);
      if (blocked) {
        setError(blocked);
        return;
      }
      if (!USE_MOCKS) {
        try {
          await api.delete(`/admin/users/${encodeURIComponent(deleting.id)}`);
          await reloadAdmin();
          setDeleting(null);
          toast("Đã xóa quyền truy cập, thu hồi phiên; giữ sổ giao dịch.");
        } catch (e) { setError((e as Error).message); }
        return;
      }
      mutate(`Đã xóa người dùng demo ${deleting.name}; giữ sổ giao dịch`, (s) => ({
        ...s,
        accounts: s.accounts.filter((a) => a.id !== deleting.id),
      }));
    } else
      mutate(`Đã xóa dữ liệu phiên ${deleting.date}`, (s) => ({
        ...s,
        gold: s.gold.filter((r) => r.date !== deleting.date),
      }));
    setDeleting(null);
  }
  async function lockUser(account: Account) {
    if (!account.locked) {
      const blocked = protectedAdmin(account);
      if (blocked) {
        toast(blocked);
        return;
      }
    }
    if (!USE_MOCKS) {
      try {
        await api.patch(`/admin/users/${encodeURIComponent(account.id)}`, {
          locked: !account.locked,
        });
        await reloadAdmin();
        toast("Đã cập nhật trạng thái tài khoản trên server.");
      } catch (e) {
        toast((e as Error).message);
      }
      return;
    }
    mutate(`Đã ${account.locked ? "mở khóa" : "khóa"} ${account.name}`, (s) => ({
      ...s,
      accounts: s.accounts.map((a) => (a.id === account.id ? { ...a, locked: !a.locked } : a)),
    }));
  }
  async function adjust(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const delta = Number(fd.get("delta")),
      reason = String(fd.get("reason")).trim();
    if (
      !Number.isInteger(delta) ||
      !delta ||
      !reason ||
      !adjusting ||
      adjusting.balance + delta < 0
    ) {
      setError("Nhập số nguyên khác 0, không làm âm số dư và bắt buộc có lý do.");
      return;
    }
    if (!USE_MOCKS) {
      try {
        await postOnce(
          `adjust:${user!.id}`,
          `/admin/users/${encodeURIComponent(adjusting.id)}/tokens`,
          { delta, reason },
        );
        await reloadAdmin();
        setAdjusting(null);
        toast("Đã điều chỉnh token và ghi sổ giao dịch server.");
      } catch (e) {
        setError((e as Error).message);
      }
      return;
    }
    mutate(
      `Điều chỉnh ${delta > 0 ? "+" : ""}${delta} token cho ${adjusting.name}: ${reason}`,
      (s) => ({
        ...s,
        accounts: s.accounts.map((a) =>
          a.id === adjusting.id ? { ...a, balance: a.balance + delta } : a,
        ),
        transactions: [
          {
            id: uid("ADJ"),
            userId: adjusting.id,
            delta,
            reason: `Admin: ${reason}`,
            createdAt: new Date().toISOString(),
            reference: user!.id,
          },
          ...s.transactions,
        ],
      }),
    );
    setAdjusting(null);
  }
  const users = state.accounts.filter(
    (a) =>
      `${a.name} ${a.email}`.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "all" || (filter === "locked" ? a.locked : a.role === filter)),
  );
  const gold = [...state.gold]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((r) => r.date.includes(query));
  const predictions = state.predictions.filter(
    (p) =>
      (filter === "all" || p.modelIds.some((id) => id === filter)) &&
      `${p.id} ${p.createdAt}`.toLowerCase().includes(query.toLowerCase()),
  );
  const orders = state.orders.filter(
    (o) =>
      (filter === "all" || o.status === filter) &&
      `${o.id} ${o.userId}`.toLowerCase().includes(query.toLowerCase()),
  );
  function changeTab() {
    setQuery("");
    setFilter("all");
    setPage(1);
  }
  const filters = (
    <div className="table-filters">
      <div className="input-with-icon">
        <Search size={16} />
        <input
          placeholder={section === "data" ? "Tìm ngày YYYY-MM-DD…" : "Tìm kiếm…"}
          value={query}
          aria-label="Tìm kiếm quản trị"
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
      </div>
      {section === "users" && (
        <select
          aria-label="Lọc người dùng"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">Tất cả vai trò</option>
          <option value="user">Người dùng</option>
          <option value="admin">Quản trị viên</option>
          <option value="locked">Đã khóa</option>
        </select>
      )}
      {section === "predictions" && (
        <select
          aria-label="Lọc mô hình"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">Tất cả mô hình</option>
          {state.models.map((m) => (
            <option key={m.id}>{m.id}</option>
          ))}
        </select>
      )}
      {section === "topups" && (
        <select
          aria-label="Lọc trạng thái đơn"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="pending">Chờ thanh toán</option>
          <option value="paid">Đã thanh toán</option>
          <option value="failed">Thất bại</option>
          <option value="cancelled">Đã hủy</option>
          <option value="expired">Hết hạn</option>
        </select>
      )}
    </div>
  );
  function pagination(total: number) {
    return (
      <div className="pagination">
        <span>
          {total} bản ghi · Trang {page}/{Math.max(1, Math.ceil(total / 10))}
        </span>
        <div>
          <button
            className="button button-outline button-small"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Trước
          </button>
          <button
            className="button button-outline button-small"
            disabled={page * 10 >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            Tiếp
          </button>
        </div>
      </div>
    );
  }
  return (
    <>
      <PageTitle
        eyebrow="KHÔNG GIAN QUẢN TRỊ"
        title="Quản trị hệ thống"
        description="Người dùng, dữ liệu, mô hình và giao dịch."
        action={
          <Badge color="purple">
            <ShieldCheck size={12} />
            Quản trị viên
          </Badge>
        }
      />
      <Notice>
        {USE_MOCKS
          ? "Quản trị demo: thay đổi chỉ ảnh hưởng dữ liệu giả trong trình duyệt. Thao tác người dùng và ví được ghi vào nhật ký bên dưới."
          : "Thêm, sửa, xóa quyền truy cập và điều chỉnh token được kiểm tra trên server. Xóa giữ sổ giao dịch; không xóa được chính mình hoặc Admin cuối. Danh sách tối đa 100 bản ghi."}
      </Notice>
      {error && <Notice tone="error">{error}</Notice>}
      <nav className="admin-tabs">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={changeTab}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      {section === "overview" && (
        <>
          <div className="admin-stats">
            {[
              { label: "Người dùng", value: state.accounts.length, icon: Users },
              { label: "Lượt dự báo", value: state.predictions.length, icon: Activity },
              {
                label: "Đơn đã thanh toán",
                value: state.orders.filter((o) => o.status === "paid").length,
                icon: Wallet,
              },
              {
                label: "Mô hình hoạt động",
                value: state.models.filter((m) => m.active).length,
                icon: Layers3,
              },
            ].map(({ label, value, icon: Icon }) => (
              <div className="summary-card" key={label}>
                <div className="summary-label">
                  {label}
                  <Icon size={18} />
                </div>
                <div className="summary-value">{number(value)}</div>
                <p className="field-hint">{USE_MOCKS ? "Dữ liệu demo" : "Dữ liệu từ hệ thống"}</p>
              </div>
            ))}
          </div>
          <div className="admin-shortcuts">
            {tabs.slice(1).map(({ to, label, icon: Icon }) => (
              <Link className="panel" to={to} key={to} onClick={changeTab}>
                <Icon size={21} />
                <b>{label}</b>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        </>
      )}
      {section === "users" && (
        <section className="panel">
          <PanelTitle
            title="Quản lý người dùng"
            description="Mật khẩu mới được băm trên server, không hiển thị trong danh sách."
          >
            <button
              className="button button-gold button-small"
              onClick={() => {
                setEditingUser({ role: "user" });
                setError("");
              }}
            >
              <Plus size={14} />
              Thêm người dùng
            </button>
          </PanelTitle>
          {filters}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Người dùng</th>
                  <th>Vai trò</th>
                  <th className="num">Số dư</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.slice((page - 1) * 10, page * 10).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <b>{a.name}</b>
                      <small className="table-email">{a.email}</small>
                    </td>
                    <td>
                      <Badge color={a.role === "admin" ? "purple" : "muted"}>
                        {a.role === "admin" ? "Admin" : "User"}
                      </Badge>
                    </td>
                    <td className="num">{a.balance} token</td>
                    <td>
                      <Badge color={a.locked ? "red" : "green"}>
                        {a.locked ? "Đã khóa" : "Hoạt động"}
                      </Badge>
                    </td>
                    <td>
                      <RowActions
                        name={a.name}
                        actions={[
                          {
                            label: "Sửa tài khoản",
                            icon: Edit3,
                            run: () => {
                              setEditingUser(a);
                              setError("");
                            },
                          },
                          {
                            label: "Điều chỉnh ví",
                            icon: Coins,
                            run: () => {
                              setAdjusting(a);
                              setError("");
                            },
                          },
                          {
                            label: a.locked ? "Mở khóa" : "Khóa tài khoản",
                            icon: a.locked ? UnlockKeyhole : LockKeyhole,
                            run: () => lockUser(a),
                          },
                          {
                            label: "Xóa tài khoản",
                            icon: Trash2,
                            danger: true,
                            run: () => {
                              setDeleting(a);
                              setError("");
                            },
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!users.length && <Empty />}
          {pagination(users.length)}
        </section>
      )}
      {section === "data" && (
        <section className="panel">
          <DatasetPanel />
          <PanelTitle title={USE_MOCKS ? "Dữ liệu vàng GC=F" : "Snapshot XAU/USD"} description="USD/troy oz · Giá Open/High/Low/Close">
            <button
              className="button button-gold button-small"
              disabled={!USE_MOCKS}
              onClick={() => {
                setNewGold(true);
                setGoldEdit({});
                setError("");
              }}
            >
              <Plus size={14} />
              Thêm phiên
            </button>
          </PanelTitle>
          {filters}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th className="num">Open</th>
                  <th className="num">High</th>
                  <th className="num">Low</th>
                  <th className="num">Close</th>
                  <th className="num">Volume</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {gold.slice((page - 1) * 10, page * 10).map((r) => (
                  <tr key={r.date}>
                    <td>{dateLabel(r.date)}</td>
                    <td className="num">{number(r.open, 2)}</td>
                    <td className="num">{number(r.high, 2)}</td>
                    <td className="num">{number(r.low, 2)}</td>
                    <td className="text-strong num">{number(r.close, 2)}</td>
                    <td className="num">{r.volume ? number(r.volume) : "—"}</td>
                    <td>
                      <RowActions
                        name={`phiên ${r.date}`}
                        actions={[
                          {
                            label: "Sửa phiên giá",
                            icon: Edit3,
                            disabled: !USE_MOCKS,
                            run: () => {
                              setNewGold(false);
                              setGoldEdit(r);
                              setError("");
                            },
                          },
                          {
                            label: "Xóa phiên giá",
                            icon: Trash2,
                            danger: true,
                            disabled: !USE_MOCKS,
                            run: () => {
                              setDeleting(r);
                              setError("");
                            },
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination(gold.length)}
        </section>
      )}
      {section === "models" && (
        <section className="panel">
          <PanelTitle
            title="Mô hình phục vụ"
            description="Chỉ bật phiên bản sau khi kiểm tra artifact và kết quả so sánh trên cùng tập test."
          />
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Mô hình</th>
                  <th>Phiên bản</th>
                  <th className="num">Horizon</th>
                  <th className="num">RMSE minh họa</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {state.models.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <b>{m.id}</b>
                      {m.id === "Ensemble" && (
                        <small className="table-email">LightGBM + LSTM + GRU</small>
                      )}
                    </td>
                    <td>{m.version}</td>
                    <td className="num">{m.horizon} phiên</td>
                    <td className="num">
                      {m.rmse == null ? "Chưa có dữ liệu đánh giá" : number(m.rmse, 2)}
                    </td>
                    <td>
                      <Badge color={m.active ? "green" : "muted"}>
                        {m.active ? "Hoạt động" : "Tạm ngưng"}
                      </Badge>
                    </td>
                    <td>
                      <button
                        className={`toggle ${m.active ? "on" : ""}`}
                        aria-label={`${m.active ? "Tắt" : "Bật"} ${m.id}`}
                        aria-pressed={m.active}
                        disabled={!USE_MOCKS}
                        onClick={() =>
                          mutate(
                            `${m.active ? "Tạm ngưng" : "Kích hoạt"} ${m.id} ${m.version}`,
                            (s) => ({
                              ...s,
                              models: s.models.map((model) =>
                                model.id === m.id ? { ...model, active: !model.active } : model,
                              ),
                            }),
                          )
                        }
                      >
                        <span />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {section === "predictions" && (
        <section className="panel">
          <PanelTitle
            title="Lịch sử dự báo hệ thống"
            description="Lượt lỗi demo không ghi phí hoặc kết quả thành công."
          />
          {filters}
          {predictions.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Mã lượt</th>
                    <th>Người dùng</th>
                    <th>Thời gian</th>
                    <th>Mô hình</th>
                    <th className="num">Token</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.slice((page - 1) * 10, page * 10).map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>
                        {state.accounts.find((a) => a.id === p.userId)?.name || "Tài khoản đã ẩn"}
                      </td>
                      <td>{new Date(p.createdAt).toLocaleString("vi-VN")}</td>
                      <td>{p.modelIds.join(", ")}</td>
                      <td className="num">{p.cost}</td>
                      <td>
                        <Badge color="green">Hoàn thành</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="Chưa có lượt phù hợp" />
          )}
          {pagination(predictions.length)}
        </section>
      )}
      {section === "topups" && (
        <section className="panel">
          <PanelTitle
            title="Đối soát đơn nạp"
            description="Điều chỉnh ví không chuyển đơn sang Đã thanh toán."
          />
          {filters}
          {orders.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Người mua</th>
                    <th>Thời gian</th>
                    <th>Phương thức</th>
                    <th className="num">Số tiền</th>
                    <th className="num">Token</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice((page - 1) * 10, page * 10).map((o) => (
                    <tr key={o.id}>
                      <td>{o.id}</td>
                      <td>
                        {state.accounts.find((a) => a.id === o.userId)?.name || "Tài khoản đã ẩn"}
                      </td>
                      <td>{new Date(o.createdAt).toLocaleString("vi-VN")}</td>
                      <td>{o.method === "bank" ? "Ngân hàng" : "MoMo"}</td>
                      <td className="num">{money(o.amount)}</td>
                      <td className="num">{o.tokens}</td>
                      <td>
                        <OrderBadge status={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="Chưa có đơn phù hợp" />
          )}
          {pagination(orders.length)}
        </section>
      )}
      <section className="panel audit-panel">
        <PanelTitle
          title="Nhật ký quản trị"
          description="Người thực hiện · thời gian · nội dung thay đổi"
        />
        {state.audit.length ? (
          <div className="audit-list">
            {state.audit.slice(0, 12).map((a) => (
              <div key={a.id}>
                <span className="audit-icon">
                  <ShieldCheck size={15} />
                </span>
                <div>
                  <strong>{a.action}</strong>
                  <small>
                    {state.accounts.find((u) => u.id === a.actor)?.name || a.actor} ·{" "}
                    {new Date(a.createdAt).toLocaleString("vi-VN")}
                  </small>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="panel-note">
            {USE_MOCKS ? "Chưa có thao tác demo." : "Chưa có nhật ký từ server."}
          </div>
        )}
      </section>
      {editingUser && (
        <Modal
          title={editingUser.id ? "Sửa người dùng" : "Thêm người dùng"}
          onClose={() => setEditingUser(null)}
        >
          <form onSubmit={saveUser}>
            {!editingUser.id && !USE_MOCKS && <label className="form-label">Mật khẩu ban đầu<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>}
            <label className="form-label">
              Họ và tên
              <input name="name" required defaultValue={editingUser.name} maxLength={80} />
            </label>
            <label className="form-label">
              Email
              <input name="email" required type="email" defaultValue={editingUser.email} />
            </label>
            <label className="form-label">
              Vai trò
              <select name="role" defaultValue={editingUser.role}>
                <option value="user">Người dùng</option>
                <option value="admin">Quản trị viên</option>
              </select>
            </label>
            {error && <Notice tone="error">{error}</Notice>}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={() => setEditingUser(null)}
              >
                Hủy
              </button>
              <button className="button button-gold">
                Lưu người dùng
                <Check size={15} />
              </button>
            </div>
          </form>
        </Modal>
      )}
      {adjusting && (
        <Modal title={`Điều chỉnh ví · ${adjusting.name}`} onClose={() => setAdjusting(null)}>
          <p className="muted">
            Số dư: {adjusting.balance} token. Thao tác không xác nhận đơn nạp.
          </p>
          <form onSubmit={adjust}>
            <label className="form-label">
              Mức thay đổi (+/− token)
              <input name="delta" type="number" step="1" required placeholder="Ví dụ: 4 hoặc -2" />
            </label>
            <label className="form-label">
              Lý do bắt buộc
              <textarea
                name="reason"
                required
                rows={3}
                placeholder="Lý do và tham chiếu…"
                maxLength={250}
              />
            </label>
            {error && <Notice tone="error">{error}</Notice>}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={() => setAdjusting(null)}
              >
                Hủy
              </button>
              <button className="button button-gold">Xác nhận điều chỉnh</button>
            </div>
          </form>
        </Modal>
      )}
      {goldEdit && (
        <Modal
          title={newGold ? "Thêm phiên giá minh họa" : "Sửa phiên giá minh họa"}
          onClose={() => setGoldEdit(null)}
        >
          <form onSubmit={saveGold}>
            <label className="form-label">
              Ngày giao dịch
              <input
                name="date"
                type="date"
                required
                defaultValue={goldEdit.date}
                readOnly={!newGold}
              />
            </label>
            <div className="form-two-columns">
              {(["open", "high", "low", "close"] as const).map((key) => (
                <label className="form-label" key={key}>
                  {key.toUpperCase()} · USD/oz
                  <input
                    name={key}
                    type="number"
                    step=".01"
                    min=".01"
                    required
                    defaultValue={goldEdit[key]}
                  />
                </label>
              ))}
            </div>
            <label className="form-label">
              Khối lượng (không bắt buộc)
              <input name="volume" type="number" min="0" step="1" defaultValue={goldEdit.volume} />
            </label>
            {error && <Notice tone="error">{error}</Notice>}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={() => setGoldEdit(null)}
              >
                Hủy
              </button>
              <button className="button button-gold">Lưu phiên giá</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Xác nhận xóa" onClose={() => setDeleting(null)}>
          {!USE_MOCKS && <p>Tài khoản sẽ mất quyền đăng nhập; mọi phiên bị thu hồi. Lịch sử và sổ token được giữ để đối chiếu.</p>}
          <p className="muted">
            Bạn chắc chắn muốn xóa{" "}
            {"email" in deleting
              ? `người dùng ${deleting.name}`
              : `phiên ${dateLabel(deleting.date)}`}
            ? Lịch sử giao dịch vẫn được giữ lại.
          </p>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="modal-actions">
            <button className="button button-outline" onClick={() => setDeleting(null)}>
              Giữ lại
            </button>
            <button className="button button-danger" onClick={deleteItem}>
              Xóa dữ liệu
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
