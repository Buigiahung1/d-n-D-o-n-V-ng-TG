import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleAlert,
  Info,
  LoaderCircle,
  Minus,
  X,
} from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";

export function Badge({
  children,
  color = "gold",
}: {
  children: ReactNode;
  color?: "gold" | "green" | "muted" | "red" | "purple";
}) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}
export function PageTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-title">
      <div>
        <span className="page-title-accent" aria-hidden="true" />
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function PanelTitle({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="panel-heading">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function Empty({
  title = "Chưa có dữ liệu",
  description = "Dữ liệu sẽ xuất hiện ở đây khi có hoạt động mới.",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Info size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function Notice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "error" | "success";
}) {
  const Icon = tone === "error" ? CircleAlert : tone === "success" ? Check : Info;
  return (
    <div className={`notice notice-${tone}`} role={tone === "error" ? "alert" : undefined}>
      <Icon size={17} />
      <div>{children}</div>
    </div>
  );
}
export function Spinner() {
  return <LoaderCircle size={18} className="spin" />;
}
export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return <span aria-hidden="true" className={`skeleton ${className}`.trim()} style={style} />;
}
export function TrendBadge({
  direction,
  children,
  iconSize = 13,
}: {
  direction: number;
  children: ReactNode;
  iconSize?: number;
}) {
  const tone = direction > 0 ? "is-up" : direction < 0 ? "is-down" : "is-flat";
  const Icon = direction > 0 ? ArrowUp : direction < 0 ? ArrowDown : Minus;
  return (
    <b className={`quote-change-badge ${tone}`}>
      <Icon size={iconSize} strokeWidth={2.5} aria-hidden="true" />
      {children}
    </b>
  );
}
export function TextLink({
  to,
  children,
  external = false,
}: {
  to: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <Link className="text-link" to={to}>
      {children}
      {external ? <ArrowUpRight size={15} /> : <ArrowRight size={15} />}
    </Link>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-header">
        <h2>{title}</h2>
        <button className="icon-button" aria-label="Đóng" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Breadcrumb({ children }: { children: ReactNode }) {
  return (
    <div className="breadcrumb">
      <Link to="/">Trang chủ</Link>
      <ChevronRight size={13} />
      {children}
    </div>
  );
}
export const statusLabels = {
  pending: "Chờ thanh toán",
  paid: "Đã thanh toán",
  failed: "Thất bại",
  cancelled: "Đã hủy",
  expired: "Hết hạn",
};
export function OrderBadge({ status }: { status: keyof typeof statusLabels }) {
  return (
    <Badge
      color={
        status === "paid"
          ? "green"
          : status === "pending"
            ? "gold"
            : status === "failed"
              ? "red"
              : "muted"
      }
    >
      {statusLabels[status]}
    </Badge>
  );
}
