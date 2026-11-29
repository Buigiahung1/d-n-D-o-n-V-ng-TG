import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useStore } from "../app/store";
import { Spinner } from "../components/ui";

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
