import { useMemo } from "react";
import { useMarket } from "../../app/market";
import { useStore } from "../../app/store";
import { dateLabel, number } from "../../services/config";
import { fiftyTwoWeek } from "../../services/overview";

export function SessionKpiStrip() {
  const { state } = useStore();
  const { quote } = useMarket();
  const kpi = useMemo(() => fiftyTwoWeek(state.gold, quote?.price), [state.gold, quote?.price]);

  if (!kpi) return null;

  return (
    <section className="panel session-kpi-strip" aria-label="Thông số phiên và biên độ 52 tuần">
      <div className="session-kpi-item">
        <div className="session-kpi-head">
          <span>Biên độ phiên ({dateLabel(kpi.latest.date)})</span>
          <strong>
            {number(kpi.dayLow, 2)} – {number(kpi.dayHigh, 2)} <small>USD</small>
          </strong>
        </div>
        <div className="session-range-bar" aria-hidden="true">
          <div
            className="session-range-fill"
            style={{ width: `${Math.max(6, kpi.dayPositionPct)}%` }}
          />
          <span className="session-range-dot" style={{ left: `${kpi.dayPositionPct}%` }} />
        </div>
        <small className="session-kpi-sub">
          Mở cửa: <b>{number(kpi.latest.open, 2)}</b> · Đóng cửa: <b>{number(kpi.latest.close, 2)}</b>
        </small>
      </div>

      <div className="session-kpi-item">
        <span className="session-kpi-label">Đỉnh 52 tuần ({dateLabel(kpi.high52w.date)})</span>
        <strong className="session-kpi-val" style={{ color: "var(--green)" }}>
          {number(kpi.high52w.price, 2)} <small>USD/oz</small>
        </strong>
        <small className="session-kpi-sub">
          Cách giá hiện tại:{" "}
          <b>
            {kpi.high52w.fromCurrentPct >= 0 ? "+" : ""}
            {number(kpi.high52w.fromCurrentPct, 2)}%
          </b>
        </small>
      </div>

      <div className="session-kpi-item">
        <span className="session-kpi-label">Đáy 52 tuần ({dateLabel(kpi.low52w.date)})</span>
        <strong className="session-kpi-val" style={{ color: "var(--red)" }}>
          {number(kpi.low52w.price, 2)} <small>USD/oz</small>
        </strong>
        <small className="session-kpi-sub">
          Cách giá hiện tại:{" "}
          <b>
            {kpi.low52w.fromCurrentPct >= 0 ? "+" : ""}
            {number(kpi.low52w.fromCurrentPct, 2)}%
          </b>
        </small>
      </div>

      <div className="session-kpi-item">
        <span className="session-kpi-label">
          Close phiên trước ({kpi.previous ? dateLabel(kpi.previous.date) : "—"})
        </span>
        <strong className="session-kpi-val">
          {kpi.previous ? number(kpi.previous.close, 2) : "—"} <small>USD/oz</small>
        </strong>
        <small className="session-kpi-sub">
          Tổng dữ liệu snapshot: <b>{number(state.gold.length)} phiên</b>
        </small>
      </div>
    </section>
  );
}
