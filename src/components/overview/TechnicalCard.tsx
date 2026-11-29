import { useMemo } from "react";
import { Activity } from "lucide-react";
import { useStore } from "../../app/store";
import { dateLabel, number } from "../../services/config";
import { technicalSummary } from "../../services/overview";
import { Badge } from "../ui";

export function TechnicalCard() {
  const { state } = useStore();
  const summary = useMemo(() => technicalSummary(state.gold), [state.gold]);

  const aboveMa20 = summary.vsMa20Pct != null && summary.vsMa20Pct >= 0;
  const aboveMa50 = summary.vsMa50Pct != null && summary.vsMa50Pct >= 0;

  return (
    <article className="panel overview-insight-card" aria-label="Chỉ số kỹ thuật">
      <div className="overview-card-head">
        <div className="overview-card-title">
          <span className="overview-card-icon">
            <Activity size={18} />
          </span>
          <div>
            <h2>Chỉ số kỹ thuật</h2>
            <p>Tính từ chuỗi OHLC phiên ngày</p>
          </div>
        </div>
        {summary.vsMa20Pct != null && (
          <Badge color={aboveMa20 ? "green" : "red"}>
            {aboveMa20 ? "Trên MA20" : "Dưới MA20"}
          </Badge>
        )}
      </div>

      <dl className="overview-metric-list">
        <div>
          <dt>So với MA20 ({summary.ma20 ? number(summary.ma20, 2) : "—"})</dt>
          <dd className={summary.vsMa20Pct != null ? (aboveMa20 ? "positive" : "error-text") : ""}>
            {summary.vsMa20Pct != null
              ? `${summary.vsMa20Pct >= 0 ? "+" : ""}${number(summary.vsMa20Pct, 2)}%`
              : "—"}
          </dd>
        </div>
        <div>
          <dt>So với MA50 ({summary.ma50 ? number(summary.ma50, 2) : "—"})</dt>
          <dd className={summary.vsMa50Pct != null ? (aboveMa50 ? "positive" : "error-text") : ""}>
            {summary.vsMa50Pct != null
              ? `${summary.vsMa50Pct >= 0 ? "+" : ""}${number(summary.vsMa50Pct, 2)}%`
              : "—"}
          </dd>
        </div>
        <div>
          <dt>Biên độ dao động ATR(14)</dt>
          <dd>{summary.atr14 != null ? `${number(summary.atr14, 2)} USD/phiên` : "—"}</dd>
        </div>
        <div>
          <dt>Độ biến động 20 phiên (năm hóa)</dt>
          <dd>
            {summary.annualizedVol20Pct != null ? `${number(summary.annualizedVol20Pct, 2)}%` : "—"}
          </dd>
        </div>
        <div>
          <dt>Tỷ lệ phiên Tăng / Giảm (20 phiên)</dt>
          <dd>
            {summary.totalSessions20 > 0 ? (
              <>
                <span className="positive">{summary.upSessions20} tăng</span> ·{" "}
                <span className="error-text">{summary.downSessions20} giảm</span>
              </>
            ) : (
              "—"
            )}
          </dd>
        </div>
      </dl>

      <div className="overview-card-foot">
        <small>
          {summary.latestDate
            ? `Phiên gốc: ${dateLabel(summary.latestDate)} · Không phải khuyến nghị mua/bán.`
            : "Đang chờ dữ liệu lịch sử."}
        </small>
      </div>
    </article>
  );
}
