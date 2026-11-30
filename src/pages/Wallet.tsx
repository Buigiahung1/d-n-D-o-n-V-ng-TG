import { motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Coins,
  Copy,
  CreditCard,
  LockKeyhole,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useStore } from "../app/store";
import { SegmentedThumb } from "../components/MotionPrimitives";
import {
  Badge,
  Empty,
  Notice,
  OrderBadge,
  PageTitle,
  PanelTitle,
  Spinner,
  TextLink,
} from "../components/ui";
import { money, number, TOKEN_PRICE, USE_MOCKS } from "../services/config";
import type { Order } from "../services/types";
import { api } from "../services/api";

export default function WalletPage() {
  const { user, state, createOrder } = useStore();
  const navigate = useNavigate();
  const walletUid = useId().replace(/:/g, "");
  const [amount, setAmount] = useState(50000);
  const [method, setMethod] = useState<"bank" | "momo">("bank");
  const [txSort, setTxSort] = useState<"latest" | "earliest">("latest");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [search] = useSearchParams();
  const returnTo = search.get("return") === "/du-doan" ? "/du-doan" : undefined;
  const orders = state.orders.filter((o) => o.userId === user?.id);
  const transactions = [...state.transactions]
    .filter((t) => t.userId === user?.id)
    .sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return txSort === "latest" ? -diff : diff;
    });
  const valid = Number.isInteger(amount) && amount >= 20000 && amount % TOKEN_PRICE === 0;
  async function submit() {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const order = await createOrder(amount, method);
      navigate(
        `/token/thanh-toan?order=${encodeURIComponent(order.id)}${returnTo ? "&return=/du-doan" : ""}`,
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        eyebrow="TOKEN"
        title="Ví token"
        description="Quản lý số dư, nạp token và xem giao dịch."
        action={<TextLink to="/huong-dan#token">Token dùng thế nào?</TextLink>}
      />
      <div className="wallet-layout">
        <div>
          <section className="panel topup-panel">
            <PanelTitle title="Nạp token" description="5.000đ = 1 token · Nạp tối thiểu 20.000đ" />
            <div className="field-label">
              <span className="form-step">1</span>Chọn gói phù hợp
            </div>
            <div className="topup-packages">
              {[20000, 50000, 100000, 200000].map((value) => (
                <button
                  key={value}
                  className={`topup-package ${amount === value ? "selected" : ""}`}
                  onClick={() => setAmount(value)}
                >
                  <strong>
                    {value / TOKEN_PRICE}
                    <span> token</span>
                  </strong>
                  <span>{money(value)}</span>
                  {amount === value && (
                    <motion.span
                      className="package-check"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 460, damping: 24 }}
                    >
                      <Check size={13} />
                    </motion.span>
                  )}
                </button>
              ))}
            </div>
            <label className="field-label" htmlFor="custom-amount">
              Hoặc nhập số tiền tùy chọn
            </label>
            <div className="input-suffix">
              <input
                id="custom-amount"
                type="number"
                min={20000}
                step={5000}
                value={Number.isNaN(amount) ? "" : amount}
                onChange={(e) => setAmount(e.target.value === "" ? 0 : Number(e.target.value))}
              />
              <span>VND</span>
            </div>
            <p className="field-hint">
              Từ 20.000đ, theo bội số 5.000đ. Token và số tiền là số nguyên.
            </p>
            {!valid && (
              <p className="error-text small-text">
                Vui lòng nhập tối thiểu 20.000đ, chia hết cho 5.000đ.
              </p>
            )}
            <div className="field-label payment-method-label">
              <span className="form-step">2</span>Phương thức thanh toán
            </div>
            <div className="payment-methods">
              <button
                className={method === "bank" ? "selected" : ""}
                onClick={() => setMethod("bank")}
              >
                <span className="payment-icon">
                  <Building2 size={23} />
                </span>
                <span>
                  <b>Chuyển khoản ngân hàng</b>
                  <small>Quét mã QR hoặc chuyển khoản</small>
                </span>
                <span className="radio-indicator">{method === "bank" && <span />}</span>
              </button>
              <button
                className={method === "momo" ? "selected" : ""}
                onClick={() => setMethod("momo")}
              >
                <span className="momo-icon">MoMo</span>
                <span>
                  <b>Ví MoMo</b>
                  <small>Xác nhận và tiếp tục qua ví điện tử</small>
                </span>
                <span className="radio-indicator">{method === "momo" && <span />}</span>
              </button>
            </div>
            {USE_MOCKS && (
              <Notice>
                Thanh toán giả lập. Không chuyển tiền thật và không nhập OTP, PIN hoặc mật khẩu ngân
                hàng.
              </Notice>
            )}
          </section>
        </div>
        <aside>
          <div className="wallet-balance-card">
            <div>
              <Wallet size={19} />
              <span>SỐ DƯ KHẢ DỤNG</span>
            </div>
            <strong>
              {number(user?.balance || 0)}
              <span>token</span>
            </strong>
            <p>Tương đương {Math.floor((user?.balance || 0) / 2)} lượt dự báo một mô hình</p>
            <div className="balance-decoration">
              <Coins size={82} strokeWidth={0.6} />
            </div>
          </div>
          <section className="panel order-summary">
            <h2>Tóm tắt nạp token</h2>
            <div>
              <span>Số tiền nạp</span>
              <b>{money(amount || 0)}</b>
            </div>
            <div>
              <span>Phương thức</span>
              <span>{method === "bank" ? "Ngân hàng" : "MoMo"}</span>
            </div>
            <div>
              <span>Token nhận được</span>
              <b className="gold-text">{valid ? number(amount / TOKEN_PRICE) : "—"} token</b>
            </div>
            <div className="order-total">
              <span>Số dư dự kiến</span>
              <b>{valid ? number((user?.balance || 0) + amount / TOKEN_PRICE) : "—"} token</b>
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            <button
              className="button button-gold full-width"
              disabled={!valid || busy}
              onClick={submit}
            >
              {busy ? <Spinner /> : <LockKeyhole size={15} />}
              {busy ? "Đang tạo đơn…" : "Xác nhận & thanh toán"}
              {!busy && <ArrowRight size={15} />}
            </button>
            <p className="secure-note">
              <ShieldCheck size={12} />
              Chỉ cộng token sau khi được xác nhận.
            </p>
          </section>
          {returnTo && (
            <Link className="text-link return-forecast" to={returnTo}>
              <ArrowLeft size={14} />
              Về cấu hình dự báo đã lưu
            </Link>
          )}
        </aside>
      </div>
      <section className="panel">
        <PanelTitle
          title="Lịch sử đơn nạp"
          description="Mở lại đơn để theo dõi trạng thái xác nhận."
        />
        {orders.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Thời gian</th>
                  <th>Phương thức</th>
                  <th className="num">Số tiền</th>
                  <th className="num">Token</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="text-strong">{o.id}</td>
                    <td>{new Date(o.createdAt).toLocaleString("vi-VN")}</td>
                    <td>{o.method === "bank" ? "Ngân hàng" : "MoMo"}</td>
                    <td className="num">{money(o.amount)}</td>
                    <td className="gold-text num">+{o.tokens}</td>
                    <td>
                      <OrderBadge status={o.status} />
                    </td>
                    <td>
                      <Link to={`/token/don-nap/${o.id}`} className="text-link">
                        Xem đơn
                        <ChevronRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Hành trình của bạn bắt đầu từ đây"
            description="Các đơn nạp token sẽ được hiển thị tại đây."
          />
        )}
      </section>
      <section className="panel">
        <PanelTitle
          title="Sổ giao dịch token"
          description="Giao dịch cộng/trừ được ghi nhận riêng với trạng thái đơn nạp."
        >
          {transactions.length > 1 && (
            <div className="segmented" role="group" aria-label="Sắp xếp sổ giao dịch">
              <button
                type="button"
                aria-pressed={txSort === "latest"}
                className={txSort === "latest" ? "selected" : ""}
                onClick={() => setTxSort("latest")}
              >
                {txSort === "latest" && <SegmentedThumb layoutId={`wallet-tx-sort-${walletUid}`} />}
                Mới nhất
              </button>
              <button
                type="button"
                aria-pressed={txSort === "earliest"}
                className={txSort === "earliest" ? "selected" : ""}
                onClick={() => setTxSort("earliest")}
              >
                {txSort === "earliest" && (
                  <SegmentedThumb layoutId={`wallet-tx-sort-${walletUid}`} />
                )}
                Cũ nhất
              </button>
            </div>
          )}
        </PanelTitle>
        {transactions.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Nội dung</th>
                  <th className="num">Thay đổi</th>
                  <th>Tham chiếu</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{new Date(t.createdAt).toLocaleString("vi-VN")}</td>
                    <td>{t.reason}</td>
                    <td className={`num ${t.delta > 0 ? "positive" : "muted"}`}>
                      {t.delta > 0 ? "+" : ""}
                      {t.delta} token
                    </td>
                    <td>{t.reference || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Chưa có giao dịch"
            description="Nạp token hoặc chạy dự báo để xem biến động số dư."
          />
        )}
      </section>
    </>
  );
}

export function Checkout() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const orderId = id || search.get("order");
  const { state, user, updateOrder, toast } = useStore();
  const [remote, setRemote] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const order =
    state.orders.find((o) => o.id === orderId && o.userId === user?.id) ||
    (remote?.userId === user?.id ? remote : null);
  const returnTo = search.get("return") === "/du-doan" ? "/du-doan" : "/du-doan";
  useEffect(() => {
    if (!USE_MOCKS && orderId)
      api
        .get<Order>(`/billing/orders/${encodeURIComponent(orderId)}`)
        .then(setRemote)
        .catch((e) => setError(e.message));
  }, [orderId]);
  async function check() {
    if (!order) return;
    setBusy(true);
    setError("");
    try {
      await updateOrder(order.id);
      if (!USE_MOCKS)
        setRemote(await api.get<Order>(`/billing/orders/${encodeURIComponent(order.id)}`));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast("Đã sao chép. Dữ liệu demo không dùng thanh toán thật.");
    } catch {
      toast("Không thể sao chép tự động. Vui lòng chọn và sao chép nội dung.");
    }
  }
  if (!order)
    return (
      <>
        <PageTitle title="Chi tiết thanh toán" description="Kiểm tra và theo dõi đơn nạp token." />
        {error && <Notice tone="error">{error}</Notice>}
        <Empty
          title="Không tìm thấy đơn nạp"
          description="Đơn không tồn tại hoặc không thuộc tài khoản của bạn."
          action={
            <Link to="/token" className="button button-outline">
              Về ví token
            </Link>
          }
        />
      </>
    );
  return (
    <>
      <PageTitle
        eyebrow="THANH TOÁN AN TOÀN"
        title={order.status === "paid" ? "Đơn nạp đã thanh toán" : "Thanh toán đơn nạp"}
        description={`Mã đơn ${order.id} · ${new Date(order.createdAt).toLocaleString("vi-VN")}`}
        action={<TextLink to="/token">Về ví token</TextLink>}
      />
      <div className="checkout-progress">
        <span className="completed">
          <Check size={15} />
          Chọn gói
        </span>
        <i />
        <span className="completed">
          <Check size={15} />
          Xác nhận đơn
        </span>
        <i />
        <span className={order.status === "paid" ? "completed" : "current"}>
          {order.status === "paid" ? <Check size={15} /> : "3"}Thanh toán
        </span>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {order.environment === "local-simulator" && (
        <Notice>
          Đơn thử nghiệm từ bộ mô phỏng nội bộ. Token không có giá trị thanh toán. Không chuyển tiền
          thật.
        </Notice>
      )}
      <div className="checkout-layout">
        <section className="panel checkout-main">
          <PanelTitle
            title={order.method === "bank" ? "Chuyển khoản ngân hàng" : "Thanh toán qua MoMo"}
            description={
              USE_MOCKS || order.environment === "local-simulator"
                ? "Môi trường demo · Không chuyển tiền thật"
                : "Chờ hướng dẫn được xác thực từ backend"
            }
          >
            <OrderBadge status={order.status} />
          </PanelTitle>
          {order.status === "paid" ? (
            <div className="payment-success">
              <div className="success-orbit">
                <CheckCircle2 size={48} strokeWidth={1.3} />
              </div>
              <Badge color="green">
                {USE_MOCKS || order.environment === "local-simulator"
                  ? "THANH TOÁN GIẢ LẬP THÀNH CÔNG"
                  : "ĐÃ XÁC NHẬN"}
              </Badge>
              <h2>Đã cộng {order.tokens} token!</h2>
              <p>
                Ví của bạn đã sẵn sàng cho những góc nhìn mới.
                <br />
                Số dư hiện tại: <b>{user?.balance} token.</b>
              </p>
              <Link to={returnTo} className="button button-gold">
                Khám phá dự báo
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : order.status !== "pending" ? (
            <Empty
              title={
                order.status === "failed"
                  ? "Thanh toán không thành công"
                  : order.status === "cancelled"
                    ? "Đơn nạp đã được hủy"
                    : "Đơn nạp đã hết hạn"
              }
              description="Không có token nào được cộng. Bạn có thể tạo đơn mới."
              action={
                <Link to="/token" className="button button-gold">
                  Tạo đơn nạp mới
                  <ArrowRight size={15} />
                </Link>
              }
            />
          ) : (
            <>
              {USE_MOCKS ? (
                order.method === "bank" ? (
                  <div className="bank-payment">
                    <div className="demo-qr">
                      <DemoQR />
                      <div className="qr-demo-label">DEMO</div>
                      <span>QR MINH HỌA · KHÔNG QUÉT THANH TOÁN</span>
                    </div>
                    <div className="bank-details">
                      {[
                        ["Ngân hàng", "La Bàn Vàng Demo Bank"],
                        ["Chủ tài khoản", "TAI KHOAN MINH HOA"],
                        ["Số tài khoản", "DEMO 0000 0000"],
                        ["Số tiền", money(order.amount)],
                        ["Nội dung chuyển khoản", order.id],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <span>{label}</span>
                          <b>{value}</b>
                          <button
                            className="icon-button"
                            aria-label={`Sao chép ${label}`}
                            onClick={() => copy(value)}
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="momo-payment">
                    <span className="momo-icon momo-large">MoMo</span>
                    <h2>Xác nhận thanh toán qua MoMo</h2>
                    <p>
                      Đây là luồng mô phỏng. Không mở ứng dụng thu tiền,
                      <br />
                      không yêu cầu OTP, PIN hoặc mật khẩu ví.
                    </p>
                    <Badge color="purple">Chọn kết quả giả lập bên dưới</Badge>
                  </div>
                )
              ) : (
                <Notice>
                  Phương thức chưa được cấu hình trong frontend. Chỉ hiển thị QR/liên kết thanh toán
                  được backend cấp và kiểm tra đích; không có thông tin tài khoản thanh toán mẫu
                  trong chế độ thật.
                </Notice>
              )}
              <Notice>
                <Clock3 size={13} /> Đang chờ xác nhận. Nút kiểm tra chỉ truy vấn trạng thái, không
                phải bằng chứng thanh toán.
              </Notice>
              <button className="button button-dark full-width" onClick={check} disabled={busy}>
                {busy ? <Spinner /> : <Clock3 size={15} />}
                {busy ? "Đang kiểm tra…" : "Kiểm tra trạng thái"}
              </button>
            </>
          )}
        </section>
        <aside>
          <section className="panel order-summary">
            <h2>Thông tin đơn nạp</h2>
            <div>
              <span>Trạng thái</span>
              <OrderBadge status={order.status} />
            </div>
            <div>
              <span>Số tiền</span>
              <b>{money(order.amount)}</b>
            </div>
            <div>
              <span>Token</span>
              <b className="gold-text">{order.tokens} token</b>
            </div>
            <div>
              <span>Phương thức</span>
              <span>{order.method === "bank" ? "Ngân hàng" : "MoMo"}</span>
            </div>
            <div>
              <span>Tỷ lệ quy đổi</span>
              <span>5.000đ / token</span>
            </div>
            <p className="secure-note">
              <LockKeyhole size={12} />
              Không xác nhận bằng ảnh biên lai hoặc URL.
            </p>
          </section>
          {USE_MOCKS && order.status === "pending" && (
            <section className="panel simulation-panel">
              <Badge>CHỈ TRONG DEMO</Badge>
              <h3>Giả lập kết quả thanh toán</h3>
              <p>Token chỉ được cộng một lần khi đơn chuyển từ chờ sang thành công.</p>
              <button
                className="button button-gold full-width"
                onClick={() => updateOrder(order.id, "paid")}
              >
                <Check size={15} />
                Thành công · +{order.tokens} token
              </button>
              <div className="simulation-buttons">
                <button onClick={() => updateOrder(order.id, "failed")}>Thất bại</button>
                <button onClick={() => updateOrder(order.id, "cancelled")}>Hủy đơn</button>
                <button onClick={() => updateOrder(order.id, "expired")}>Hết hạn</button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
function DemoQR() {
  return (
    <svg
      viewBox="0 0 120 120"
      width="166"
      height="166"
      aria-label="Hình QR trang trí không thể thanh toán"
    >
      <rect width="120" height="120" fill="white" />
      {Array.from({ length: 225 }, (_, i) => {
        const x = i % 15,
          y = Math.floor(i / 15);
        return (x * 7 + y * 11 + x * y) % 3 !== 0 ? (
          <rect key={i} x={x * 7 + 8} y={y * 7 + 8} width="5" height="5" fill="#292a26" />
        ) : null;
      })}
      {[
        [7, 7],
        [82, 7],
        [7, 82],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="31" height="31" fill="#292a26" />
          <rect x={x + 5} y={y + 5} width="21" height="21" fill="white" />
          <rect x={x + 10} y={y + 10} width="11" height="11" fill="#292a26" />
        </g>
      ))}
    </svg>
  );
}
