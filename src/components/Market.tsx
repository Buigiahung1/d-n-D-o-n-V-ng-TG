import { type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, RefreshCw } from "lucide-react";

import { useMarket } from "../app/market";
import { useStore } from "../app/store";
import { SnapshotMarket } from "./SnapshotMarket";
import { LatestClose } from "./LatestClose";
import { number } from "../services/config";
import { convertSpot, marketTimestamp } from "../services/market";
import { Badge, Notice } from "./ui";
import { SpotGoldChart } from "./SpotGoldChart";

export function MarketStatus() {
  const { quote, loading, quoteError, quoteStale, refresh } = useMarket();
  const label = !quote
    ? "Chưa có báo giá"
    : quoteError
      ? "Mất kết nối"
      : quoteStale
        ? "Dữ liệu cũ"
        : "Có độ trễ";
  return (
    <div className="market-status">
      <Badge color={!quote || quoteError || quoteStale ? "gold" : "muted"}>{label}</Badge>
      <button className="button button-outline button-small" onClick={refresh} disabled={loading}>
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
  const { quote, fx, quoteError, fxError, quoteStale, fxStale } = useMarket();
  const converted = quote && fx ? convertSpot(quote.price, fx.usdVnd) : null;
  const Heading = primary ? "h1" : "h2";
  return (
    <section className="panel quote-board" aria-label="Giá vàng hiện tại">
      <div className="quote-board-header">
        <div>
          <Heading>
            Vàng giao ngay <span>· XAU/USD</span>
          </Heading>
          <p>
            Gold API ·{" "}
            {quote
              ? `Giá lúc ${marketTimestamp(quote.updatedAt)}`
              : "Chưa nhận được thời điểm từ nguồn"}
          </p>
        </div>
        {action}
      </div>
      <div className="quote-prices">
        <div className="quote-primary">
          <strong>{quote ? number(quote.price, 2) : "—"}</strong>
          <span>USD/troy oz</span>
          <p className="quote-change">
            Biến động phiên: <b>—</b>
            <span>Chưa có giá phiên trước</span>
          </p>
        </div>
        <div className="quote-converted">
          <span>Quy đổi tham khảo</span>
          <div>
            <strong>{converted ? number(converted.vndPerLuong / 1_000_000, 2) : "—"}</strong>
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
export function MarketChart() {
  const { state } = useStore();
  return state.models.some((m) => m.research) ? <SnapshotMarket /> : <SpotGoldChart />;
}
