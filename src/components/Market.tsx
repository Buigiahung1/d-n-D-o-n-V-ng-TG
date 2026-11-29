import { type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown, Minus, RefreshCw } from "lucide-react";

import { useMarket } from "../app/market";
import { useStore } from "../app/store";
import { SnapshotMarket } from "./SnapshotMarket";
import { LatestClose } from "./LatestClose";
import { dateLabel, number } from "../services/config";
import { convertSpot, marketTimestamp } from "../services/market";
import { Badge, Notice, Skeleton } from "./ui";
import { SpotGoldChart } from "./SpotGoldChart";

export function MarketStatus() {
  const { refreshGold } = useStore();
  const { quote, loading, quoteError, quoteStale, quoteLive, refresh } = useMarket();
  const handleRefresh = () => {
    refresh();
    void refreshGold().catch(() => {});
    window.dispatchEvent(new Event("lbv:refresh-close"));
  };
  const label = !quote
    ? "Chưa có báo giá"
    : quoteError
      ? "Mất kết nối"
      : quoteStale
        ? "Dữ liệu cũ"
        : quoteLive
          ? "Trực tiếp"
          : "Có độ trễ";
  const badgeColor = !quote
    ? "gold"
    : quoteError
      ? "red"
      : quoteStale
        ? "gold"
        : quoteLive
          ? "green"
          : "muted";
  return (
    <div className="market-status">
      <Badge color={badgeColor}>{label}</Badge>
      <button className="button button-outline button-small" onClick={handleRefresh} disabled={loading}>
        <RefreshCw size={15} className={loading ? "spin" : ""} />
        {loading ? "Đang cập nhật…" : "Làm mới"}
      </button>
    </div>
  );
}
export function MarketSummary({
  action,
  primary = false,
}: {
  action?: ReactNode;
  primary?: boolean;
}) {
  const { state } = useStore();
  const { quote, fx, observations, loading, quoteError, fxError, quoteStale, fxStale } = useMarket();
  const converted = quote && fx ? convertSpot(quote.price, fx.usdVnd) : null;
  const Heading = primary ? "h1" : "h2";
  const research = state.models.some((m) => m.research);
  const lastRow = research && state.gold.length >= 1 ? state.gold.at(-1) : undefined;
  const prevRow = research && state.gold.length >= 2 ? state.gold.at(-2) : undefined;
  const changeInfo =
    quote && lastRow && lastRow.close > 0
      ? {
          diff: quote.price - lastRow.close,
          pct: ((quote.price - lastRow.close) / lastRow.close) * 100,
          note: `so với Close ${dateLabel(lastRow.date)}`,
        }
      : lastRow && prevRow && prevRow.close > 0
        ? {
            diff: lastRow.close - prevRow.close,
            pct: ((lastRow.close - prevRow.close) / prevRow.close) * 100,
            note: `Close ${dateLabel(lastRow.date)} so với ${dateLabel(prevRow.date)}`,
          }
        : quote && observations.length >= 2 && observations[0].price > 0
          ? {
              diff: quote.price - observations[0].price,
              pct: ((quote.price - observations[0].price) / observations[0].price) * 100,
              note: "so với báo giá đầu phiên mở trang",
            }
          : null;
  return (
    <section className="panel quote-board" aria-label="Giá vàng hiện tại">
      <div className="quote-board-header">
        <div>
          <Heading>
            Vàng giao ngay <span>· XAU/USD</span>
          </Heading>
          <p>
            Gold API ·{" "}
            {quote ? (
              `Giá lúc ${marketTimestamp(quote.updatedAt)}`
            ) : loading ? (
              <Skeleton style={{ width: 180, height: 14, verticalAlign: "middle" }} />
            ) : (
              "Chưa nhận được thời điểm từ nguồn"
            )}
          </p>
        </div>
        {action}
      </div>
      <div className="quote-prices">
        <div className="quote-primary">
          <strong>
            {quote ? (
              number(quote.price, 2)
            ) : loading ? (
              <Skeleton style={{ width: 180, height: 42, verticalAlign: "middle" }} />
            ) : (
              "—"
            )}
          </strong>
          <span>USD/troy oz</span>
          <p className="quote-change">
            Biến động phiên:{" "}
            {changeInfo ? (
              <>
                <b
                  className={`quote-change-badge ${
                    changeInfo.diff > 0
                      ? "is-up"
                      : changeInfo.diff < 0
                        ? "is-down"
                        : "is-flat"
                  }`}
                >
                  {changeInfo.diff > 0 ? (
                    <ArrowUp size={14} strokeWidth={2.5} aria-hidden="true" />
                  ) : changeInfo.diff < 0 ? (
                    <ArrowDown size={14} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <Minus size={14} strokeWidth={2.5} aria-hidden="true" />
                  )}
                  {changeInfo.diff > 0 ? "+" : ""}
                  {number(changeInfo.diff, 2)} USD ({changeInfo.diff > 0 ? "+" : ""}
                  {number(changeInfo.pct, 2)}%)
                </b>
                <span>{changeInfo.note}</span>
              </>
            ) : (
              <>
                <b>—</b>
                <span>Chưa có giá phiên trước</span>
              </>
            )}
          </p>
        </div>
        <div className="quote-converted">
          <span>Quy đổi tham khảo</span>
          <div>
            <strong>
              {converted ? (
                number(converted.vndPerLuong / 1_000_000, 2)
              ) : loading ? (
                <Skeleton style={{ width: 130, height: 34, verticalAlign: "middle" }} />
              ) : (
                "—"
              )}
            </strong>
            <span>triệu VND/lượng</span>
          </div>
          <p>{fx ? `USD/VND ${number(fx.usdVnd, 2)}` : "Chưa có tỷ giá"} · Chưa gồm thuế và phí</p>
        </div>
      </div>
      <div className="quote-board-footer">
        <LatestClose />
        <MarketStatus />
      </div>
      {(quoteError || fxError || quoteStale || fxStale) && (
        <Notice tone={quoteError || fxError ? "error" : "info"}>
          {quoteError ||
            fxError ||
            "Dữ liệu nguồn đã cũ hoặc lệch đồng hồ. Kiểm tra mốc nguồn trước khi sử dụng."}
        </Notice>
      )}
    </section>
  );
}
export function MarketSources() {
  const { quote, fx } = useMarket();
  return (
    <details className="source-details">
      <summary>
        Nguồn giá & quy đổi
        <ChevronDown size={16} />
      </summary>
      <div className="details-content">
        <p>
          Giá giao ngay XAU/USD:{" "}
          <a href="https://gold-api.com/" target="_blank" rel="noopener noreferrer">
            Gold API <ArrowUpRight size={13} />
          </a>
          {quote && ` · ${marketTimestamp(quote.updatedAt)}`}. Polling 60 giây khi trang đang mở,
          không xác nhận trạng thái đóng/mở của thị trường.
        </p>
        <p>
          Tỷ giá tham chiếu:{" "}
          <a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener noreferrer">
            ExchangeRate-API <ArrowUpRight size={13} />
          </a>
          {fx && ` · ${number(fx.usdVnd, 2)} VND/USD · ${marketTimestamp(fx.updatedAt)}`}. Không
          phải tỷ giá bán ra của ngân hàng.
        </p>
        <p>
          VND/lượng = USD/troy oz × USD/VND × 37,5 ÷ 31,1034768. Biểu đồ lịch sử giữ USD/troy oz;
          giá quy đổi VND chỉ áp dụng cho báo giá hiện tại, không áp tỷ giá hôm nay cho các tháng
          trong quá khứ.
        </p>
        <p>
          Đối chiếu:{" "}
          <a
            href="https://www.investing.com/currencies/xau-usd"
            target="_blank"
            rel="noopener noreferrer"
          >
            XAU/USD trên Investing.com <ArrowUpRight size={13} />
          </a>{" "}
          ·{" "}
          <a href="https://sjc.com.vn/" target="_blank" rel="noopener noreferrer">
            Giá bán lẻ SJC <ArrowUpRight size={13} />
          </a>
          . Đây là các loại giá khác nhau.
        </p>
      </div>
    </details>
  );
}
export function MarketChart({ showIntraday = false }: { showIntraday?: boolean }) {
  const { state } = useStore();
  return state.models.some((m) => m.research) ? (
    <SnapshotMarket showIntraday={showIntraday} />
  ) : (
    <SpotGoldChart />
  );
}
