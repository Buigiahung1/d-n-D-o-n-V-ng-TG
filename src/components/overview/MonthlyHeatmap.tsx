import { useMemo } from "react";
import { CalendarRange } from "lucide-react";
import { useStore } from "../../app/store";
import { number } from "../../services/config";
import { monthlyReturnsGrid } from "../../services/overview";

const MONTH_LABELS = [
  "T1",
  "T2",
  "T3",
  "T4",
  "T5",
  "T6",
  "T7",
  "T8",
  "T9",
  "T10",
  "T11",
  "T12",
];

function cellStyle(pct: number | null): React.CSSProperties {
  if (pct == null || !Number.isFinite(pct)) return {};
  const intensity = Math.min(Math.abs(pct) / 8, 1);
  const alpha = Math.round(10 + intensity * 26);
  if (pct > 0.05) {
    return {
      background: `color-mix(in srgb, var(--green) ${alpha}%, var(--surface))`,
      color: "var(--green)",
      fontWeight: 600,
    };
  }
  if (pct < -0.05) {
    return {
      background: `color-mix(in srgb, var(--red) ${alpha}%, var(--surface))`,
      color: "var(--red)",
      fontWeight: 600,
    };
  }
  return { color: "var(--muted)" };
}

export function MonthlyHeatmap() {
  const { state } = useStore();
  const grid = useMemo(() => monthlyReturnsGrid(state.gold), [state.gold]);

  if (!grid.years.length) return null;

  return (
    <section
      className="panel overview-heatmap-panel"
      aria-label="Bản đồ nhiệt lợi suất theo tháng"
    >
      <div className="panel-heading">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <CalendarRange size={18} style={{ color: "var(--gold)" }} />
            <h2>Bản đồ nhiệt lợi suất theo tháng (%)</h2>
          </div>
          <p>
            Biến động Close cuối tháng so với cuối tháng liền trước ({grid.years[0]}–
            {grid.years.at(-1)}) · Dòng cuối là trung bình mùa vụ từng tháng.
          </p>
        </div>
      </div>

      <div className="table-scroll heatmap-scroll">
        <table className="heatmap-table">
          <thead>
            <tr>
              <th>Năm</th>
              {MONTH_LABELS.map((label) => (
                <th key={label} className="num">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.years.map((year) => (
              <tr key={year}>
                <td className="text-strong">{year}</td>
                {MONTH_LABELS.map((_, idx) => {
                  const month = idx + 1;
                  const cell = grid.cells[`${year}-${month}`];
                  if (!cell) {
                    return (
                      <td key={month} className="num heatmap-empty">
                        —
                      </td>
                    );
                  }
                  return (
                    <td
                      key={month}
                      className="num heatmap-cell"
                      style={cellStyle(cell.returnPct)}
                      title={`Tháng ${month}/${year}: ${number(cell.startClose, 2)} → ${number(cell.endClose, 2)} USD (${cell.sessions} phiên)`}
                    >
                      {cell.returnPct >= 0 ? "+" : ""}
                      {number(cell.returnPct, 1)}%
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="heatmap-avg-row">
              <td className="text-strong">TB tháng</td>
              {grid.monthAverages.map((avg, idx) => (
                <td key={idx} className="num heatmap-cell" style={cellStyle(avg)}>
                  {avg == null ? "—" : `${avg >= 0 ? "+" : ""}${number(avg, 1)}%`}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
