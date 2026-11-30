import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, RefreshCw } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMarket } from "../app/market";
import { number } from "../services/config";
import { marketTimestamp } from "../services/market";
import {
  fetchGoldHistory,
  GOLD_HISTORY_ORIGINAL_SOURCE,
  GOLD_HISTORY_SOURCE_URL,
  HISTORY_REFRESH_MS,
  makeGoldChartData,
  monthLabel,
  type HistoricalGoldPoint,
} from "../services/gold-history";
import { Empty, Notice, Skeleton } from "./ui";
import { SegmentedThumb } from "./MotionPrimitives";

export function SpotGoldChart() {
  const { quote } = useMarket();
  const spotUid = useId().replace(/:/g, "");
  const [history, setHistory] = useState<HistoricalGoldPoint[]>([]);
  const [months, setMonths] = useState(12);
  const [style, setStyle] = useState<"area" | "line">("area");
  const [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refreshRef = useRef<(() => void) | null>(null);
  const gradient = useId().replace(/:/g, "");
  useEffect(() => {
    let active = true,
      running = false,
      lastFetch = 0;
    let controller: AbortController | null = null;
    async function refresh() {
      if (!active || running) return;
      running = true;
      controller = new AbortController();
      setLoading(true);
      try {
        const points = await fetchGoldHistory(controller.signal);
        if (active) {
          setHistory(points);
          setError("");
          lastFetch = Date.now();
        }
      } catch {
        if (active)
          setError(
            "Chưa tải lại được lịch sử giá. Không thay bằng dữ liệu mô phỏng; nếu có dữ liệu đã nhận, kỳ nguồn được giữ nguyên.",
          );
      } finally {
        running = false;
        if (active) setLoading(false);
      }
    }
    refreshRef.current = () => {
      void refresh();
    };
    void refresh();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, HISTORY_REFRESH_MS);
    const resume = () => {
      if (document.visibilityState === "visible" && Date.now() - lastFetch >= HISTORY_REFRESH_MS)
        void refresh();
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      active = false;
      controller?.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", resume);
      refreshRef.current = null;
    };
  }, []);
  const data = makeGoldChartData(history, months, quote);
  const averages = data.filter((point) => point.average !== null);
  const prices = averages.map((point) => point.average!);
  const latest = history.at(-1);
  return (
    <section
      className="panel market-panel spot-gold-chart"
      aria-label="Biểu đồ vàng thế giới"
      data-history-ready={history.length > 1}
      data-range={months}
      data-chart-style={style}
    >
      <div className="chart-heading">
        <div>
          <h2>Diễn biến giá vàng thế giới</h2>
          <p className="history-description">
            Lịch sử bình quân tháng · World Bank / DataHub · USD/troy oz
          </p>
        </div>
        <div className="chart-controls">
          <label className="sr-only" htmlFor="spot-chart-range">
            Khoảng thời gian biểu đồ
          </label>
          <select
            id="spot-chart-range"
            value={months}
            onChange={(event) => setMonths(Number(event.target.value))}
          >
            {[
              [3, "3 tháng"],
              [6, "6 tháng"],
              [12, "1 năm"],
              [36, "3 năm"],
              [60, "5 năm"],
            ].map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
          <div className="chart-unit" aria-label="Kiểu biểu đồ">
            <button
              aria-pressed={style === "area"}
              className={style === "area" ? "selected" : ""}
              onClick={() => setStyle("area")}
            >
              {style === "area" && <SegmentedThumb layoutId={`spot-style-${spotUid}`} />}
              Vùng giá
            </button>
            <button
              aria-pressed={style === "line"}
              className={style === "line" ? "selected" : ""}
              onClick={() => setStyle("line")}
            >
              {style === "line" && <SegmentedThumb layoutId={`spot-style-${spotUid}`} />}
              Đường giá
            </button>
          </div>
          <button
            className="icon-button"
            aria-label="Cập nhật lịch sử giá vàng"
            title="Cập nhật lịch sử"
            disabled={loading}
            onClick={() => refreshRef.current?.()}
          >
            <RefreshCw size={17} className={loading ? "spin" : ""} />
          </button>
        </div>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="history-summary">
        <span>
          Kỳ nguồn gần nhất <b>{latest ? monthLabel(latest.month) : "—"}</b>
        </span>
        <span>
          Thấp nhất kỳ chọn <b>{prices.length ? number(Math.min(...prices), 2) : "—"}</b>
        </span>
        <span>
          Cao nhất kỳ chọn <b>{prices.length ? number(Math.max(...prices), 2) : "—"}</b>
        </span>
      </div>
      <div className="spot-history-frame">
        {history.length < 2 ? (
          loading ? (
            <Skeleton className="skeleton-chart" />
          ) : (
            <Empty
              title="Chưa có lịch sử giá hợp lệ"
              description="Chỉ vẽ khi nhận được dữ liệu từ nguồn. Không tạo đường giá hoặc nến giả."
            />
          )
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 22, right: 12, left: 6, bottom: 12 }}
              accessibilityLayer
            >
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="var(--gold)" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
              <XAxis
                dataKey="month"
                tickFormatter={(v) => `${String(v).slice(5)}/${String(v).slice(2, 4)}`}
                minTickGap={32}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                orientation="right"
                domain={["auto", "auto"]}
                width={80}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                tickFormatter={(v) => number(v)}
              />
              <Tooltip
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <div className="chart-tooltip">
                      <strong>{monthLabel(String(label))}</strong>
                      {payload
                        .filter((p) => p.value != null)
                        .map((p) => (
                          <p key={String(p.dataKey)}>
                            <span>
                              {p.dataKey === "average"
                                ? "Bình quân tháng"
                                : "Báo giá giao ngay gần nhất"}
                            </span>
                            <br />
                            <b>{number(Number(p.value), 2)} USD/troy oz</b>
                            {p.dataKey === "spot" && quote && (
                              <small className="chart-tooltip-source">
                                Gold API · {marketTimestamp(quote.updatedAt)}
                              </small>
                            )}
                          </p>
                        ))}
                    </div>
                  ) : null
                }
              />
              {style === "area" ? (
                <Area
                  type="linear"
                  dataKey="average"
                  stroke="var(--gold)"
                  strokeWidth={2.3}
                  fill={`url(#${gradient})`}
                  dot={
                    prices.length <= 12 ? { r: 3, fill: "var(--surface)", strokeWidth: 2 } : false
                  }
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ) : (
                <Line
                  type="linear"
                  dataKey="average"
                  stroke="var(--gold)"
                  strokeWidth={2.3}
                  dot={prices.length <= 12 ? { r: 3 } : false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              )}
              <Scatter dataKey="spot" fill="var(--green)" isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="chart-caption">
        <span>
          <i className="legend-dot" />
          Bình quân tháng · {averages.length} kỳ có dữ liệu
        </span>
        <span>
          <i className="legend-dot spot-legend-dot" />
          Báo giá Gold API gần nhất (điểm riêng)
        </span>
      </div>
      <div className="chart-source-line">
        <a
          href={GOLD_HISTORY_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link"
        >
          Nguồn lịch sử DataHub
          <ArrowUpRight size={14} />
        </a>
        <a
          href="https://www.investing.com/currencies/xau-usd"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link"
        >
          Đối chiếu XAU/USD
          <ArrowUpRight size={14} />
        </a>
      </div>
      <p className="chart-source-note">
        Lịch sử là giá bình quân tháng từ{" "}
        <a href={GOLD_HISTORY_ORIGINAL_SOURCE} target="_blank" rel="noopener noreferrer">
          World Bank
        </a>
        , không phải nến ngày/giờ hoặc giá đóng cửa. Điểm xanh là báo giá giao ngay Gold API, cập
        nhật cùng khối giá mỗi 60 giây; không nối điểm này thành bình quân tháng. Không áp tỷ giá
        hiện tại cho toàn bộ lịch sử.
      </p>
      <details className="chart-data">
        <summary>
          Xem dữ liệu giá và nguồn
          <ChevronDown size={16} />
        </summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Kỳ</th>
                <th className="num">Bình quân tháng · USD/oz</th>
                <th className="num">Gold API · USD/oz</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((point) => (
                <tr key={point.month}>
                  <td>{monthLabel(point.month)}</td>
                  <td className="num">{point.average == null ? "—" : number(point.average, 2)}</td>
                  <td className="num">{point.spot == null ? "—" : number(point.spot, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
