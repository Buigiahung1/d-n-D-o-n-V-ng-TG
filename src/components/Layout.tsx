import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Bell,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  Coins,
  History,
  Info,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "../app/store";
import { USE_MOCKS, number } from "../services/config";
import { Badge, Modal } from "./ui";
import type { Role } from "../services/types";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="wordmark" aria-label="La Bàn Vàng – Trang chủ">
      {compact ? "La Bàn" : "La Bàn Vàng"}
    </Link>
  );
}
function VietnamClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <time className="header-clock" dateTime={now.toISOString()}>
      {new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour12: false,
      }).format(now)}{" "}
      (GMT+7)
    </time>
  );
}
const navigation = [
  { to: "/", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/gia-vang", label: "Giá vàng", icon: ChartNoAxesCombined },
  { to: "/du-doan", label: "Dự báo", icon: ChartNoAxesCombined },
  { to: "/mo-hinh", label: "Mô hình", icon: Layers3 },
];
const pageNames: Record<string, string> = {
  "/": "Tổng quan",
  "/gia-vang": "Giá vàng",
  "/du-doan": "Dự báo",
  "/mo-hinh": "Mô hình",
  "/huong-dan": "Hướng dẫn",
  "/gioi-thieu": "Về La Bàn Vàng",
  "/token": "Ví token",
  "/tai-khoan": "Tài khoản",
  "/lich-su-du-doan": "Lịch sử dự báo",
  "/dang-nhap": "Đăng nhập",
  "/dang-ky": "Đăng ký",
};

export default function Layout() {
  const { user, role, theme, setTheme, logout, switchRole, reset, notification, dismiss, error } =
    useStore();
  const [mobile, setMobile] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [notice, setNotice] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const location = useLocation();
  const pageName =
    pageNames[location.pathname] ||
    (location.pathname.startsWith("/admin")
      ? "Quản trị hệ thống"
      : location.pathname.startsWith("/token")
        ? "Thanh toán"
        : "Chi tiết dự báo");
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="sidebar-backdrop"
          aria-label="Đóng điều hướng"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Logo />
          <button
            className="icon-button mobile-only"
            onClick={() => setMobile(false)}
            aria-label="Đóng menu"
          >
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">KHÔNG GIAN PHÂN TÍCH</div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobile(false)}
              className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.7} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-divider" />
        <div className="workspace-label">CÁ NHÂN</div>
        <nav className="main-nav" aria-label="Tài khoản">
          <NavLink
            to="/lich-su-du-doan"
            onClick={() => setMobile(false)}
            className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
          >
            <History size={18} strokeWidth={1.7} />
            <span>Lịch sử dự báo</span>
            {!user && <span className="nav-lock">—</span>}
          </NavLink>
          <NavLink
            to="/token"
            onClick={() => setMobile(false)}
            className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
          >
            <Wallet size={18} strokeWidth={1.7} />
            <span>Ví token</span>
            {user && <span className="nav-badge">{user.balance}</span>}
          </NavLink>
          {role === "admin" && (
            <NavLink
              to="/admin"
              onClick={() => setMobile(false)}
              className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
            >
              <ShieldCheck size={18} />
              <span>Quản trị</span>
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <nav className="main-nav secondary-nav" aria-label="Tài liệu và giới thiệu">
            <NavLink to="/huong-dan" onClick={() => setMobile(false)} className="nav-item">
              <BookOpen size={18} strokeWidth={1.7} />
              <span>Hướng dẫn sử dụng</span>
              <ArrowUpRight size={14} />
            </NavLink>
            <NavLink to="/gioi-thieu" onClick={() => setMobile(false)} className="nav-item">
              <Info size={18} strokeWidth={1.7} />
              <span>Về La Bàn Vàng</span>
            </NavLink>
          </nav>
          {USE_MOCKS && (
            <div className="demo-controls">
              <div>
                <span className="demo-dot" /> Chế độ demo{" "}
                <button
                  className="icon-button"
                  title="Đặt lại dữ liệu demo"
                  aria-label="Đặt lại dữ liệu demo"
                  onClick={() => setResetConfirm(true)}
                >
                  <RotateCcw size={13} />
                </button>
              </div>
              <label className="sr-only" htmlFor="demo-role">
                Vai trò demo
              </label>
              <select
                id="demo-role"
                value={role}
                onChange={(e) => switchRole(e.target.value as Role)}
              >
                <option value="guest">Trải nghiệm với vai trò Khách</option>
                <option value="user">Người dùng demo · 0 token ban đầu</option>
                <option value="admin">Quản trị viên demo</option>
              </select>
            </div>
          )}
          <div className="sidebar-footer">
            <span>© {new Date().getFullYear()} La Bàn Vàng</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-title">
            <button
              className="icon-button mobile-only"
              onClick={() => setMobile(true)}
              aria-label="Mở điều hướng"
            >
              <Menu size={21} />
            </button>
            <span className="header-product">La Bàn Vàng</span>
            <span className="header-separator">/</span>
            <span className="header-section">{pageName}</span>
          </div>
          <div className="header-actions">
            <VietnamClock />
            {USE_MOCKS && (
              <span className="header-demo">
                <span /> Tài khoản demo
              </span>
            )}
            <button
              className="icon-button theme-toggle"
              aria-label={`Chuyển sang chế độ ${theme === "light" ? "tối" : "sáng"}`}
              title={`Giao diện ${theme === "light" ? "tối" : "sáng"}`}
              onClick={setTheme}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="notification-wrap">
              <button
                className="icon-button notification-button"
                aria-label="Thông báo"
                aria-expanded={notice}
                onClick={() => setNotice((v) => !v)}
              >
                <Bell size={18} />
                <i />
              </button>
              {notice && (
                <div className="dropdown notification-dropdown">
                  <strong>Thông báo</strong>
                  <p>
                    {USE_MOCKS
                      ? "Bạn đang xem dữ liệu minh họa. Không có thông báo thị trường trực tiếp."
                      : "Chưa có thông báo mới."}
                  </p>
                  <Link to="/huong-dan" onClick={() => setNotice(false)}>
                    Tìm hiểu cách sử dụng <ArrowUpRight size={14} />
                  </Link>
                </div>
              )}
            </div>
            <span className="header-rule" />
            {user ? (
              <>
                {role === "admin" ? (
                  <Link to="/admin" className="admin-free-label">
                    Admin · Dự báo miễn phí
                  </Link>
                ) : (
                  <>
                    <Link to="/token" className="header-wallet">
                      <Coins size={16} />
                      <b>{number(user.balance)}</b>
                      <span>token</span>
                    </Link>
                    <Link to="/token" className="button button-dark button-small header-topup">
                      <ArrowDownToLine size={14} />
                      Nạp token
                    </Link>
                  </>
                )}
                <div className="user-menu-wrap">
                  <button
                    className="avatar"
                    aria-label="Menu tài khoản"
                    aria-expanded={userMenu}
                    onClick={() => setUserMenu((v) => !v)}
                  >
                    {user.name
                      .split(" ")
                      .map((n) => n[0])
                      .slice(-2)
                      .join("")}
                  </button>
                  {userMenu && (
                    <div className="dropdown user-dropdown">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                      <Link to="/tai-khoan" onClick={() => setUserMenu(false)}>
                        <Settings2 size={15} /> Hồ sơ cá nhân
                      </Link>
                      <Link to="/lich-su-du-doan" onClick={() => setUserMenu(false)}>
                        <History size={15} /> Lịch sử dự báo
                      </Link>
                      {role === "admin" && (
                        <Link to="/admin" onClick={() => setUserMenu(false)}>
                          <ShieldCheck size={15} /> Quản trị
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          logout();
                          setUserMenu(false);
                        }}
                      >
                        <LogOut size={15} />
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/dang-nhap" className="header-login">
                  Đăng nhập
                </Link>
                  <Link to="/dang-nhap-admin" className="header-login">Admin</Link>
                <Link to="/dang-ky" className="button button-dark button-small">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </header>
        <main className="main-content" key={location.pathname}>
          {error && (
            <div className="connection-error">
              <Info size={16} />
              {error}
            </div>
          )}
          <Outlet />
        </main>
        <footer className="main-footer">
          <span>La Bàn Vàng</span>
          <span>
            Không phải lời khuyên đầu tư <span className="footer-dot">·</span>
            <Link to="/gioi-thieu">Giới hạn & lưu ý</Link>
          </span>
        </footer>
      </div>
      {notification && (
        <div className="toast" role="status">
          <span className="toast-check">
            <Check size={16} />
          </span>
          {notification}
          <button onClick={dismiss} aria-label="Đóng thông báo">
            <X size={16} />
          </button>
        </div>
      )}
      {resetConfirm && (
        <Modal title="Đặt lại trải nghiệm demo?" onClose={() => setResetConfirm(false)}>
          <p className="muted">
            Xóa tài khoản đã tạo, đơn nạp và dự báo demo trên trình duyệt này. Các tài khoản mẫu sẽ
            trở về 0 token.
          </p>
          <div className="modal-actions">
            <button className="button button-outline" onClick={() => setResetConfirm(false)}>
              Giữ dữ liệu
            </button>
            <button
              className="button button-dark"
              onClick={() => {
                reset();
                setResetConfirm(false);
              }}
            >
              Đặt lại demo
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
