import { AnimatePresence, motion } from "motion/react";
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
      <span className="brand-emblem" aria-hidden="true">
        ◆
      </span>
      <span>{compact ? "La Bàn" : "La Bàn Vàng"}</span>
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
      <AnimatePresence>
        {mobile && (
          <motion.button
            className="sidebar-backdrop"
            aria-label="Đóng điều hướng"
            onClick={() => setMobile(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
        )}
      </AnimatePresence>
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
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="nav-active-pill"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon size={18} strokeWidth={1.7} />
                  <span>{label}</span>
                </>
              )}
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
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="nav-active-pill"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <History size={18} strokeWidth={1.7} />
                <span>Lịch sử dự báo</span>
                {!user && <span className="nav-lock">—</span>}
              </>
            )}
          </NavLink>
          <NavLink
            to="/token"
            onClick={() => setMobile(false)}
            className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="nav-active-pill"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Wallet size={18} strokeWidth={1.7} />
                <span>Ví token</span>
                {user && <span className="nav-badge">{user.balance}</span>}
              </>
            )}
          </NavLink>
          {role === "admin" && (
            <NavLink
              to="/admin"
              onClick={() => setMobile(false)}
              className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="nav-active-pill"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <ShieldCheck size={18} />
                  <span>Quản trị</span>
                </>
              )}
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <nav className="main-nav secondary-nav" aria-label="Tài liệu và giới thiệu">
            <NavLink
              to="/huong-dan"
              onClick={() => setMobile(false)}
              className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="nav-active-pill"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <BookOpen size={18} strokeWidth={1.7} />
                  <span>Hướng dẫn sử dụng</span>
                  <ArrowUpRight size={14} />
                </>
              )}
            </NavLink>
            <NavLink
              to="/gioi-thieu"
              onClick={() => setMobile(false)}
              className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="nav-active-pill"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Info size={18} strokeWidth={1.7} />
                  <span>Về La Bàn Vàng</span>
                </>
              )}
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
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  style={{ display: "inline-flex" }}
                  initial={{ rotate: -25, opacity: 0, scale: 0.85 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 25, opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.16 }}
                >
                  {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
                </motion.span>
              </AnimatePresence>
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
              <AnimatePresence>
                {notice && (
                  <motion.div
                    className="dropdown notification-dropdown"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <strong>Thông báo</strong>
                    <p>
                      {USE_MOCKS
                        ? "Bạn đang xem dữ liệu minh họa. Không có thông báo thị trường trực tiếp."
                        : "Chưa có thông báo mới."}
                    </p>
                    <Link to="/huong-dan" onClick={() => setNotice(false)}>
                      Tìm hiểu cách sử dụng <ArrowUpRight size={14} />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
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
                  <AnimatePresence>
                    {userMenu && (
                      <motion.div
                        className="dropdown user-dropdown"
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      >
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
                      </motion.div>
                    )}
                  </AnimatePresence>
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
        <main className="main-content">
          {error && (
            <div className="connection-error">
              <Info size={16} />
              {error}
            </div>
          )}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
        <footer className="main-footer">
          <span>La Bàn Vàng</span>
          <span>
            Không phải lời khuyên đầu tư <span className="footer-dot">·</span>
            <Link to="/gioi-thieu">Giới hạn & lưu ý</Link>
          </span>
        </footer>
      </div>
      <AnimatePresence>
        {notification && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 14, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 10, x: "-50%" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="toast-check">
              <Check size={16} />
            </span>
            {notification}
            <button onClick={dismiss} aria-label="Đóng thông báo">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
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
