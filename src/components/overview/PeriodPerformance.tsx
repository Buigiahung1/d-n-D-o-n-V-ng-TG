import { motion } from "motion/react";
import { useId, useMemo } from "react";
import { useStore } from "../../app/store";
import { dateLabel, number } from "../../services/config";
import { periodReturns } from "../../services/overview";
import { TrendBadge } from "../ui";

function MiniSparkline({ points, positive }: { points: number[]; positive: boolean }) {
  const gradId = `spark-${useId().replace(/:/g, "")}`;
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(max - min, 0.01);
  const w = 88;
  const h = 28;
  const coordsList = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * w;
    const y = h - 3 - ((p - min) / span) * (h - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const coords = coordsList.join(" ");
  const areaCoords = `0,${h} ${coords} ${w},${h}`;
  const stroke = positive ? "var(--green)" : "var(--red)";

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="period-sparkline"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
          <stop offset="100%" stopColor={stroke} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={areaCoords} fill={`url(#${gradId})`} />
      <motion.polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
      />
    </svg>
  );
}

export function PeriodPerformance() {
  const { state } = useStore();
  const items = useMemo(() => periodReturns(state.gold), [state.gold]);

  if (!items.length) return null;

  return (
    <section className="panel period-perf-section" aria-label="Hiệu suất giá vàng theo kỳ">
      <div className="period-perf-grid">
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            className={`period-perf-card ${item.changePct >= 0 ? "is-up" : "is-down"}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3 }}
          >
            <div className="period-perf-top">
              <span className="period-perf-label">{item.label}</span>
              <TrendBadge direction={item.changePct} iconSize={12}>
                {item.changePct > 0 ? "+" : ""}
                {number(item.changePct, 2)}%
              </TrendBadge>
            </div>

              <div className="period-perf-mid">
                <div>
                  <strong className="period-perf-usd">
                    {item.changeUsd >= 0 ? "+" : ""}
                    {number(item.changeUsd, 2)} <small>USD</small>
                  </strong>
                  <small className="period-perf-dates">
                    Từ {dateLabel(item.startDate)} ({number(item.startPrice, 0)})
                  </small>
                </div>
                <MiniSparkline points={item.points} positive={item.changePct >= 0} />
              </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
