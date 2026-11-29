import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Coins,
  Eye,
  EyeOff,
  LockKeyhole,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useStore } from "../app/store";
import { Logo } from "../components/Layout";
import { AccountForecastStats } from "../components/AccountForecastStats";
import { Badge, Notice, PageTitle, PanelTitle, Spinner } from "../components/ui";
import { USE_MOCKS } from "../services/config";
import { api } from "../services/api";

export function Protected({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading } = useStore();
  const location = useLocation();
  if (loading)
    return (
      <div className="empty">
        <Spinner />
        <p>Đang kiểm tra phiên đăng nhập…</p>
      </div>
    );
  if (!user)
    return (
      <Navigate
        to={`/dang-nhap?redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  if (admin && user.role !== "admin")
    return (
      <div className="panel forbidden">
        <span>403</span>
        <ShieldCheck size={40} strokeWidth={1.2} />
        <h1>Không gian dành cho quản trị viên</h1>
        <p>Tài khoản của bạn không có quyền truy cập khu vực này.</p>
        <Link className="button button-gold" to="/">
          Về trang tổng quan
          <ArrowRight size={15} />
        </Link>
      </div>
    );
  return children;
}
function safeRedirect(value: string | null) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f]/.test(value) ||
    value.startsWith("/dang-")
  )
    return "/";
  return value;
}
export function Auth({ register = false, adminMode = false }: { register?: boolean; adminMode?: boolean }) {
  const { login, user, switchRole } = useStore();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const redirect = adminMode ? "/admin" : safeRedirect(search.get("redirect"));
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 12) {
      setError("Mật khẩu cần ít nhất 12 ký tự.");
      return;
    }
    setBusy(true);
    try {
      if (adminMode && !USE_MOCKS) {
        await api.post("/auth/admin-login", { email: email.trim(), password });
        window.location.assign("/admin");
        return;
      }
      await login(email.trim(), password, register ? name.trim() : undefined);
      navigate(redirect, { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (user) return <Navigate to={redirect} replace />;
  return (
    <div className="auth-layout">
      <section className="auth-story">
        <div className="eyebrow">GÓC NHÌN THÔNG MINH HƠN</div>
        <h1>
          Thị trường luôn
          <br />
          chuyển động.
          <br />
          <span>Bạn cũng vậy.</span>
        </h1>
        <p>
          Biến dữ liệu thành hiểu biết.
          <br />
          Bắt đầu hành trình phân tích vàng cùng La Bàn Vàng.
        </p>
        <div className="auth-story-art">
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
        </div>
        <div className="auth-story-note">
          <ShieldCheck size={17} />
          Dữ liệu rõ ràng. Góc nhìn đa chiều.
        </div>
      </section>
      <section className="panel auth-panel">
        <Logo />
        <h2>{adminMode ? "Đăng nhập Admin" : register ? "Mở ra góc nhìn mới" : "Chào mừng bạn trở lại"}</h2>
        {adminMode && <Notice>Tài khoản quản trị được cấp quyền trên server. Dự báo miễn phí 0 token, không giới hạn lượt với các model khả dụng.</Notice>}
        <p>
          {register
            ? "Tạo tài khoản để bắt đầu khám phá La Bàn Vàng."
            : "Tiếp tục hành trình phân tích của bạn."}
        </p>
        {USE_MOCKS && (
          <Notice>
            Đăng nhập mô phỏng. Không dùng mật khẩu thật. Mật khẩu nhập tại đây không được lưu.
          </Notice>
        )}
        <form onSubmit={submit}>
          {register && (
            <label className="form-label">
              Họ và tên
              <input
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Minh Anh"
                maxLength={80}
              />
            </label>
          )}
          <label className="form-label">
            Địa chỉ email
            <div className="input-with-icon">
              <Mail size={17} />
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
              />
            </div>
          </label>
          <label className="form-label">
            Mật khẩu
            <div className="input-with-icon">
              <LockKeyhole size={17} />
              <input
                type={show ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={12}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 12 ký tự"
              />
              <button
                type="button"
                className="icon-button"
                aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {register && (
            <p className="field-hint">
              Tài khoản mới bắt đầu ở 0 token. Bạn có thể xem kết quả mẫu trước khi nạp.
            </p>
          )}
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" className="button button-gold full-width" disabled={busy}>
            {busy && <Spinner />}
            {adminMode ? "Đăng nhập Admin" : register ? "Tạo tài khoản" : "Đăng nhập"}
            <ArrowRight size={16} />
          </button>
        </form>
        {!adminMode && <p className="auth-switch"><Link to="/dang-nhap-admin">Đăng nhập dành cho Admin</Link></p>}
        <p className="auth-switch">
          {register ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
          <Link
            to={`${register ? "/dang-nhap" : "/dang-ky"}?redirect=${encodeURIComponent(redirect)}`}
          >
            {register ? "Đăng nhập" : "Đăng ký ngay"}
            <ArrowUpRight size={13} />
          </Link>
        </p>
        {USE_MOCKS && (
          <div className="quick-demo">
            <span>HOẶC TRẢI NGHIỆM NHANH</span>
            <div>
              <button
                className="button button-outline"
                onClick={() => {
                  switchRole("user");
                  navigate(redirect);
                }}
              >
                <UserRound size={15} />
                Người dùng demo
              </button>
              <button
                className="button button-outline"
                onClick={() => {
                  switchRole("admin");
                  navigate("/admin");
                }}
              >
                <ShieldCheck size={15} />
                Admin demo
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
export default function Account() {
  const { user, state, saveProfile, logout, toast } = useStore();
  const [name, setName] = useState(user?.name || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await saveProfile(name);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 12 || password !== confirmation) {
      setError("Mật khẩu cần ít nhất 12 ký tự và xác nhận trùng khớp.");
      return;
    }
    try {
      if (!USE_MOCKS) {
        await api.post("/auth/change-password", { currentPassword, password });
        await logout();
        navigate("/dang-nhap");
      }
      toast(
        USE_MOCKS
          ? "Đã kiểm tra form demo. Không lưu hoặc thay đổi mật khẩu thật."
          : "Đã đổi mật khẩu.",
      );
      setPassword("");
      setCurrentPassword("");
      setConfirmation("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <PageTitle
        eyebrow="KHÔNG GIAN CỦA BẠN"
        title="Hồ sơ cá nhân"
        description="Quản lý thông tin và tiếp nối hành trình khám phá thị trường."
        action={
          <Badge color={user?.role === "admin" ? "purple" : "gold"}>
            {user?.role === "admin" ? "Quản trị viên" : "Thành viên"}
          </Badge>
        }
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="account-layout">
        <aside className="panel profile-card">
          <div className="profile-avatar">
            {user?.name
              .split(" ")
              .map((n) => n[0])
              .slice(-2)
              .join("")}
          </div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          <div className="profile-metrics">
            <div>
              <strong>{user?.balance}</strong>
              <span>Token khả dụng</span>
            </div>
            <div>
              <strong>{state.predictions.filter((p) => p.userId === user?.id).length}</strong>
              <span>Lượt dự báo</span>
            </div>
          </div>
          <Link to="/token" className="button button-gold full-width">
            <Coins size={15} />
            Nạp token
            <ArrowUpRight size={15} />
          </Link>
          <Link className="button button-outline full-width" to="/lich-su-du-doan">
            Xem lịch sử dự báo
          </Link>
          <button
            className="profile-logout"
            onClick={async () => {
              await logout();
              navigate("/");
            }}
          >
            <LogOut size={15} />
            Đăng xuất
          </button>
        </aside>
        <div>
          <section className="panel account-form">
            <PanelTitle
              title="Thông tin cơ bản"
              description="Thông tin này được hiển thị trong không gian cá nhân."
            />
            <form onSubmit={save}>
              <label className="form-label">
                Họ và tên
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                />
              </label>
              <label className="form-label">
                Địa chỉ email
                <input value={user?.email || ""} disabled />
              </label>
              <p className="field-hint">Liên hệ quản trị viên nếu cần thay đổi email.</p>
              <button className="button button-gold" disabled={busy}>
                {busy ? <Spinner /> : <Check size={15} />}Lưu thay đổi
              </button>
            </form>
          </section>
          <section className="panel account-form">
            <PanelTitle
              title="Đổi mật khẩu"
              description={
                USE_MOCKS
                  ? "Form minh họa, không lưu thông tin xác thực."
                  : "Sử dụng mật khẩu mạnh và không dùng lại ở nơi khác."
              }
            />
            <form onSubmit={changePassword}>
              <label className="form-label">
                Mật khẩu hiện tại
                <input
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </label>
              <div className="form-two-columns">
                <label className="form-label">
                  Mật khẩu mới
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={12}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                <label className="form-label">
                  Xác nhận mật khẩu
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={12}
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                  />
                </label>
              </div>
              <label className="checkbox-label">
                <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
                Hiện mật khẩu
              </label>
              <button className="button button-outline" type="submit">
                <LockKeyhole size={15} />
                Cập nhật mật khẩu
              </button>
            </form>
          </section>
        </div>
      </div>
      <AccountForecastStats />
    </>
  );
}
