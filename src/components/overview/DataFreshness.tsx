import { ShieldCheck } from "lucide-react";
import { useMarket } from "../../app/market";
import { useStore } from "../../app/store";
import { dateLabel, number } from "../../services/config";
import { getSpotStatusMeta, marketTimestamp } from "../../services/market";
import { businessDaysSince } from "../../services/overview";
import { MarketSources } from "../Market";
import { Badge } from "../ui";

export function DataFreshness() {
  const { state } = useStore();
  const { quote, fx, quoteError, fxError, quoteStale, quoteLive, fxStale } = useMarket();
  const latestClose = state.gold.at(-1);
  const elapsedBizDays = latestClose ? businessDaysSince(latestClose.date) : null;
  const csvStale = elapsedBizDays != null && elapsedBizDays > 3;
  const spotMeta = getSpotStatusMeta({
    hasQuote: Boolean(quote),
    hasError: Boolean(quoteError),
    stale: quoteStale,
    live: quoteLive,
  });

  return (
    <section className="panel overview-freshness-panel" aria-label="Độ mới dữ liệu và nguồn giá">
      <div className="panel-heading">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={18} style={{ color: "var(--gold)" }} />
            <h2>Trạng thái nguồn dữ liệu</h2>
          </div>
          <p>Kiểm tra độ trễ của ba luồng dữ liệu độc lập trước khi phân tích hoặc chạy dự báo.</p>
        </div>
      </div>

      <div className="freshness-grid">
        <div className="freshness-item">
          <div className="freshness-top">
            <span className="freshness-name">
              <i className="legend-dot" style={{ background: spotMeta.dotColor }} />
              Báo giá XAU/USD (Gold API)
            </span>
            <Badge color={spotMeta.badgeColor}>{spotMeta.label}</Badge>
          </div>
          <p className="freshness-detail">
            {quote
              ? `${number(quote.price, 2)} USD/oz · Mốc nguồn ${marketTimestamp(quote.updatedAt)}`
              : "Đang chờ phản hồi từ Gold API…"}
          </p>
        </div>

        <div className="freshness-item">
          <div className="freshness-top">
            <span className="freshness-name">
              <i
                className="legend-dot"
                style={{
                  background: !latestClose
                    ? "var(--red)"
                    : csvStale
                      ? "var(--gold)"
                      : "var(--green)",
                }}
              />
              Lịch sử Close CSV (Snapshot)
            </span>
            <Badge color={!latestClose ? "muted" : csvStale ? "gold" : "green"}>
              {!latestClose
                ? "Chưa nạp"
                : elapsedBizDays === 0
                  ? "Phiên mới nhất"
                  : `Cách ${elapsedBizDays} phiên LV`}
            </Badge>
          </div>
          <p className="freshness-detail">
            {latestClose
              ? `Close ${dateLabel(latestClose.date)}: ${number(latestClose.close, 2)} USD/oz (${number(state.gold.length)} phiên)`
              : "Chưa có dữ liệu lịch sử phiên từ backend."}
          </p>
        </div>

        <div className="freshness-item">
          <div className="freshness-top">
            <span className="freshness-name">
              <i
                className="legend-dot"
                style={{
                  background: !fx || fxError || fxStale ? "var(--gold)" : "var(--green)",
                }}
              />
              Tỷ giá USD/VND (ExchangeRate-API)
            </span>
            <Badge color={!fx || fxError || fxStale ? "gold" : "green"}>
              {!fx ? "Chưa có" : fxError ? "Gián đoạn" : fxStale ? "Đã cũ" : "Hợp lệ"}
            </Badge>
          </div>
          <p className="freshness-detail">
            {fx
              ? `${number(fx.usdVnd, 2)} VND/USD · Cập nhật kế tiếp ${marketTimestamp(fx.nextUpdateAt)}`
              : "Đang đọc tỷ giá tham chiếu…"}
          </p>
        </div>
      </div>

      <div className="freshness-sources-wrap">
        <MarketSources />
      </div>
    </section>
  );
}
