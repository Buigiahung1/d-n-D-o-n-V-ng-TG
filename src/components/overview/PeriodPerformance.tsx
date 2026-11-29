import { useMemo } from "react";
import { useStore } from "../../app/store";
import { dateLabel, number } from "../../services/config";
import { periodReturns } from "../../services/overview";
import { TrendBadge } from "../ui";

function MiniSparkline({ points, positive }: { points: number[]; positive: boolean }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(max - min, 0.01);
  const w = 88;
  const h = 28;
  const coords = points
    .map((p, idx) => {
      const x = (idx / (points.length - 1)) * w;
      const y = h - 3 - ((p - min) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const stroke = positive ? "var(--green)" : "var(--red)";

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="period-sparkline"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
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
        {items.map((item) => (
          <div key={item.id} className="period-perf-card">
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
          </div>
        ))}
      </div>
    </section>
  );
}
