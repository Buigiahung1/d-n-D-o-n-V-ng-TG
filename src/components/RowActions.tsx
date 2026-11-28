import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, type LucideIcon } from "lucide-react";

export function RowActions({
  name,
  actions,
}: {
  name: string;
  actions: {
    label: string;
    icon: LucideIcon;
    run: () => void;
    danger?: boolean;
    disabled?: boolean;
  }[];
}) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!position) return;
    menu.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    const outside = (event: PointerEvent) => {
      if (
        !menu.current?.contains(event.target as Node) &&
        !button.current?.contains(event.target as Node)
      )
        setPosition(null);
    };
    const close = () => setPosition(null);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", close);
    };
  }, [position]);
  return (
    <>
      <button
        ref={button}
        className="icon-button"
        aria-label={`Thao tác ${name}`}
        aria-haspopup="menu"
        aria-expanded={!!position}
        onClick={() => {
          const rect = button.current!.getBoundingClientRect();
          setPosition(
            position
              ? null
              : {
                  left: Math.max(8, Math.min(rect.right - 216, innerWidth - 224)),
                  top: Math.min(rect.bottom + 8, innerHeight - actions.length * 44 - 24),
                },
          );
        }}
      >
        <MoreHorizontal size={20} />
      </button>
      {position &&
        createPortal(
          <div
            ref={menu}
            className="row-menu"
            role="menu"
            aria-label={`Thao tác ${name}`}
            style={position}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setPosition(null);
                button.current?.focus();
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const items = Array.from(
                  menu.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
                );
                const index = items.indexOf(document.activeElement as HTMLButtonElement);
                items[
                  (index + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length
                ]?.focus();
              }
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setPosition(null);
            }}
          >
            {actions.map(({ label, icon: Icon, run, danger, disabled }) => (
              <button
                key={label}
                role="menuitem"
                disabled={disabled}
                className={danger ? "destructive" : ""}
                onClick={() => {
                  setPosition(null);
                  run();
                }}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
