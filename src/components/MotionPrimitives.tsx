import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Skeleton } from "./ui";

/** Scroll-triggered entrance wrapper respecting global MotionConfig reducedMotion. */
export function RevealSection({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.34, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Shared-layout spring pill for segmented buttons and range tabs. */
export function SegmentedThumb({ layoutId }: { layoutId: string }) {
  return (
    <motion.span
      layoutId={layoutId}
      className="segmented-thumb"
      aria-hidden="true"
      transition={{ type: "spring", stiffness: 460, damping: 34 }}
    />
  );
}

/** Route-level layout skeleton used inside Suspense fallbacks. */
export function PageSkeleton() {
  return (
    <div className="page-skeleton" aria-busy="true" aria-label="Đang tải trang">
      <div className="page-skeleton-head">
        <Skeleton style={{ width: 120, height: 12 }} />
        <Skeleton style={{ width: "min(340px, 72%)", height: 32 }} />
        <Skeleton style={{ width: "min(460px, 90%)", height: 15 }} />
      </div>
      <div className="page-skeleton-grid">
        <div className="panel" style={{ padding: 24 }}>
          <Skeleton style={{ width: "45%", height: 16, marginBottom: 14 }} />
          <Skeleton style={{ width: "75%", height: 36, marginBottom: 10 }} />
          <Skeleton style={{ width: "55%", height: 14 }} />
        </div>
        <div className="panel" style={{ padding: 24 }}>
          <Skeleton style={{ width: "45%", height: 16, marginBottom: 14 }} />
          <Skeleton style={{ width: "75%", height: 36, marginBottom: 10 }} />
          <Skeleton style={{ width: "55%", height: 14 }} />
        </div>
      </div>
      <div className="panel" style={{ padding: 24 }}>
        <Skeleton className="skeleton-chart" />
      </div>
    </div>
  );
}
