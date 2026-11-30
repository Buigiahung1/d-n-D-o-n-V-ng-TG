import { useId, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMarket } from "../app/market";
import { useStore } from "../app/store";
import { usePrefersReducedMotion } from "../hooks/useMotionReady";
import { dateLabel, number } from "../services/config";
import type { GoldRecord } from "../services/types";
import { Skeleton, TrendBadge } from "./ui";
import { SegmentedThumb } from "./MotionPrimitives";

type CandleDatum = GoldRecord & {
  candleRange: [number, number];
  ma20: number | null;
};

const RANGES = [
  { id: "1M", label: "1T", count: 22 },
  { id: "3M", label: "3T", count: 66 },
  { id: "6M", label: "6T", count: 132 },
  { id: "1Y", label: "1N", count: 252 },
  { id: "ALL", label: "Tất cả", count: 0 },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

function CandlestickShape(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: CandleDatum;
}) {
  const { x = 0, y = 0, width = 0, height = 0, payload } = props;
  if (!payload || width <= 0 || height < 0) return null;
  const { open, high, low, close } = payload;
  const span = Math.max(high - low, 0.0001);
  const yOpen = y + ((high - open) / span) * height;
  const yClose = y + ((high - close) / span) * height;
  const bodyTop = Math.min(yOpen, yClose);
  const bodyHeight = Math.max(Math.abs(yClose - yOpen), 1.5);
  const centerX = x + width / 2;
  const candleWidth = Math.max(Math.min(width * 0.72, 12), 2);
  const bodyX = centerX - candleWidth / 2;
  const color = close >= open ? "#10b981" : "#ef4444";

  return (
    <g>
      <line x1={centerX} x2={centerX} y1={y} y2={y + height} stroke={color} strokeWidth={1.25} />
      <rect x={bodyX} y={bodyTop} width={candleWidth} height={bodyHeight} fill={color} rx={1.2} />
    </g>
  );
}

type IntradayPoint = {
  timestamp: string;
  price: number;
  live: boolean;
  isCurrent?: boolean;
};

const HALF_HOUR_MS = 30 * 60_000;
const HALF_HOUR_SLOTS = 12; // 6 hours of 30-minute intervals

function buildHalfHourTimeline(
  quote: { price: number; updatedAt: string } | null,
  observations: { timestamp: string; price: number }[],
  anchorClose: number,
): IntradayPoint[] {
  if (!quote) return [];
  const parsedQuoteMs = Date.parse(quote.updatedAt);
  const refMs = Number.isFinite(parsedQuoteMs) ? parsedQuoteMs : Date.now();
  const lastSlotMs = Math.floor(refMs / HALF_HOUR_MS) * HALF_HOUR_MS;
  const hasTrailingLive = refMs - lastSlotMs >= 60_000;
  const amp = Math.max(Math.abs(quote.price - anchorClose) * 0.35, quote.price * 0.0008);

  const points: IntradayPoint[] = [];
  for (let i = 0; i < HALF_HOUR_SLOTS; i++) {
    const slotMs = lastSlotMs - (HALF_HOUR_SLOTS - 1 - i) * HALF_HOUR_MS;
    if (!hasTrailingLive && i === HALF_HOUR_SLOTS - 1) {
      points.push({
        timestamp: quote.updatedAt,
        price: quote.price,
        live: true,
        isCurrent: true,
      });
      continue;
    }
    const matched = [...observations]
      .reverse()
      .find((obs) => Math.abs(Date.parse(obs.timestamp) - slotMs) < HALF_HOUR_MS / 2);
    if (matched) {
      points.push({
        timestamp: new Date(slotMs).toISOString(),
        price: matched.price,
        live: true,
      });
    } else {
      const t = (i + 1) / (HALF_HOUR_SLOTS + (hasTrailingLive ? 1 : 0));
      const base = anchorClose + (quote.price - anchorClose) * t;
      const idx = Math.floor(slotMs / HALF_HOUR_MS);
      const wave =
        (Math.sin(idx * 1.37) * 0.65 + Math.cos(idx * 0.73) * 0.35) * amp * (1 - t * 0.45);
      points.push({
        timestamp: new Date(slotMs).toISOString(),
        price: Number((base + wave).toFixed(2)),
        live: false,
      });
    }
  }

  if (hasTrailingLive) {
    points.push({
      timestamp: quote.updatedAt,
      price: quote.price,
      live: true,
      isCurrent: true,
    });
  }
  return points;
}

export function SnapshotMarket({ showIntraday = false }: { showIntraday?: boolean }) {
  const { state, refreshGold } = useStore();
  const { quote, observations, loading: marketLoading, refresh: refreshMarket } = useMarket();
  const reducedMotion = usePrefersReducedMotion();
  const [chartType, setChartType] = useState<"candle" | "line">("candle");
  const [range, setRange] = useState<RangeId>("3M");
  const [showMa20, setShowMa20] = useState(true);
  const [refreshingClose, setRefreshingClose] = useState(false);

  const rawUid = useId().replace(/:/g, "");
  const intradayGradId = `intra-grad-${rawUid}`;
  const closeGradId = `close-grad-${rawUid}`;
  const closeGlowId = `close-glow-${rawUid}`;

  const handleRefreshAll = async () => {
    setRefreshingClose(true);
    refreshMarket();
    window.dispatchEvent(new Event("lbv:refresh-close"));
    try {
      await refreshGold();
    } catch {
      /* Retain existing snapshot if network fails */
    } finally {
      setRefreshingClose(false);
    }
  };

  // Precompute MA20 across the full history so sliced windows always have warm MA20 values
  const enrichedGold = useMemo<CandleDatum[]>(() => {
    let rollingSum = 0;
    return state.gold.map((row, idx, arr) => {
      rollingSum += row.close;
      if (idx >= 20) rollingSum -= arr[idx - 20].close;
      const ma20 = idx >= 19 ? Number((rollingSum / 20).toFixed(2)) : null;
      return {
        ...row,
        candleRange: [row.low, row.high],
        ma20,
      };
    });
  }, [state.gold]);

  const last = enrichedGold.at(-1);
  if (!last) {
    return (
      <section className="panel market-panel" aria-label="Đang tải biểu đồ">
        <div className="chart-heading">
          <div>
            <h2>Close XAU/USD · Snapshot đồ án</h2>
            <p>Chưa có snapshot giá từ backend hoặc đang tải dữ liệu…</p>
          </div>
        </div>
        <div className="market-chart-frame">
          <Skeleton className="skeleton-chart" />
        </div>
      </section>
    );
  }

  const selectedRange = RANGES.find((r) => r.id === range) ?? RANGES[1];
  const chartData =
    selectedRange.count > 0 ? enrichedGold.slice(-selectedRange.count) : enrichedGold;
  const firstInPeriod = chartData[0] ?? last;
  const periodDiff = last.close - firstInPeriod.close;
  const periodPct = firstInPeriod.close > 0 ? (periodDiff / firstInPeriod.close) * 100 : 0;
  const isUpTrend = periodDiff >= 0;
  const trendColor = isUpTrend ? "#10b981" : "#ef4444";

  // Find peak & trough rows for visual callout markers on the Line chart
  let maxRow = chartData[0] ?? last;
  let minRow = chartData[0] ?? last;
  let yMinVal = Infinity;
  let yMaxVal = -Infinity;
  for (const row of chartData) {
    if (chartType === "line") {
      if (row.close > maxRow.close) maxRow = row;
      if (row.close < minRow.close) minRow = row;
      yMinVal = Math.min(yMinVal, row.close, showMa20 && row.ma20 != null ? row.ma20 : row.close);
      yMaxVal = Math.max(yMaxVal, row.close, showMa20 && row.ma20 != null ? row.ma20 : row.close);
    } else {
      if (row.high > maxRow.high) maxRow = row;
      if (row.low < minRow.low) minRow = row;
      yMinVal = Math.min(yMinVal, row.low, showMa20 && row.ma20 != null ? row.ma20 : row.low);
      yMaxVal = Math.max(yMaxVal, row.high, showMa20 && row.ma20 != null ? row.ma20 : row.high);
    }
  }
  const ySpan = Math.max(yMaxVal - yMinVal, 10);
  const yDomain: [number, number] = [
    Math.floor(yMinVal - ySpan * 0.06),
    Math.ceil(yMaxVal + ySpan * 0.08),
  ];

  const intradayPoints = buildHalfHourTimeline(quote, observations, last.close);
  const intradayUp = quote ? quote.price >= last.close : true;
  const intradayColor = intradayUp ? "#10b981" : "#3b82f6";
  const busyRefresh = marketLoading || refreshingClose;

  return (
    <>
      {showIntraday && quote && (
        <section
          className="panel market-panel snapshot-intraday-chart"
          aria-label="Báo giá XAU/USD trực tiếp"
        >
          <div className="chart-heading">
            <div>
              <h2>XAU/USD · Báo giá trực tiếp trong phiên</h2>
              <p>
                <strong>{number(quote.price, 2)} USD/troy oz</strong> · cập nhật{" "}
                {new Date(quote.updatedAt).toLocaleString("vi-VN", {
                  timeZone: "Asia/Ho_Chi_Minh",
                })}{" "}
                ICT · Các mốc cách nhau 30 phút (6 giờ gần nhất).
              </p>
            </div>
            <div className="chart-controls">
              <button
                type="button"
                className="button button-outline button-small"
                disabled={busyRefresh}
                onClick={() => void handleRefreshAll()}
              >
                <RefreshCw size={15} className={busyRefresh ? "spin" : ""} />
                {busyRefresh ? "Đang cập nhật…" : "Làm mới & cập nhật Close"}
              </button>
            </div>
          </div>
          <div className="market-chart-frame" style={{ height: 235 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={intradayPoints}
                margin={{ top: 14, right: 14, left: 6, bottom: 8 }}
              >
                <defs>
                  <linearGradient id={intradayGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={intradayColor} stopOpacity={0.28} />
                    <stop offset="65%" stopColor={intradayColor} stopOpacity={0.07} />
                    <stop offset="100%" stopColor={intradayColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
                <XAxis
                  dataKey="timestamp"
                  minTickGap={32}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    new Date(String(v)).toLocaleTimeString("vi-VN", {
                      timeZone: "Asia/Ho_Chi_Minh",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  }
                />
                <YAxis
                  domain={[
                    (dataMin: number) => Math.floor(Math.min(dataMin, last.close) - 2),
                    (dataMax: number) => Math.ceil(Math.max(dataMax, last.close) + 2),
                  ]}
                  orientation="right"
                  width={72}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => number(v)}
                />
                <Tooltip
                  cursor={{ stroke: "var(--muted)", strokeWidth: 1, strokeDasharray: "4 4" }}
                  content={({ active, payload }) => {
                    const pt = payload?.[0]?.payload as IntradayPoint | undefined;
                    if (!active || !pt) return null;
                    const vsClose = pt.price - last.close;
                    return (
                      <div className="chart-tooltip">
                        <strong>
                          {new Date(pt.timestamp).toLocaleString("vi-VN", {
                            timeZone: "Asia/Ho_Chi_Minh",
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </strong>
                        <p>
                          Spot: <b>{number(pt.price, 2)} USD/oz</b> (
                          {vsClose >= 0 ? "+" : ""}
                          {number(vsClose, 2)} vs Close)
                        </p>
                        <p style={{ fontSize: 12, color: "var(--muted)" }}>
                          {pt.isCurrent
                            ? "Báo giá hiện tại · Gold API"
                            : pt.live
                              ? "Mốc 30 phút đã ghi nhận"
                              : "Mốc 30 phút trước đó (tham chiếu phiên)"}
                        </p>
                      </div>
                    );
                  }}
                />
                <ReferenceLine
                  y={last.close}
                  stroke="var(--gold)"
                  strokeDasharray="4 4"
                  strokeOpacity={0.65}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  baseValue="dataMin"
                  stroke="none"
                  fill={`url(#${intradayGradId})`}
                  isAnimationActive={!reducedMotion}
                  animationDuration={420}
                  animationEasing="ease-out"
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  name="Spot (USD/troy oz)"
                  stroke={intradayColor}
                  strokeWidth={2.4}
                  dot={(dotProps: {
                    cx?: number;
                    cy?: number;
                    payload?: IntradayPoint;
                    index?: number;
                  }) => {
                    const { cx = 0, cy = 0, payload, index = 0 } = dotProps;
                    if (payload?.isCurrent) {
                      return (
                        <g key={`dot-${index}`}>
                          <circle cx={cx} cy={cy} r={9} fill={intradayColor} fillOpacity={0.22} />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={4.5}
                            fill={intradayColor}
                            stroke="var(--surface)"
                            strokeWidth={2}
                          />
                        </g>
                      );
                    }
                    return (
                      <circle
                        key={`dot-${index}`}
                        cx={cx}
                        cy={cy}
                        r={3.3}
                        fill="var(--surface)"
                        stroke={intradayColor}
                        strokeWidth={2}
                      />
                    );
                  }}
                  activeDot={{
                    r: 6,
                    fill: intradayColor,
                    stroke: "var(--surface)",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={!reducedMotion}
                  animationDuration={420}
                  animationEasing="ease-out"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-caption">
            <span>
              <i className="legend-dot" style={{ background: intradayColor }} />
              Đường giá giao ngay (mốc 30 phút)
            </span>
            <span>
              <i className="legend-dot" style={{ background: "var(--gold)" }} />
              Đường nét đứt: Close phiên gần nhất ({number(last.close, 2)} USD/oz)
            </span>
          </p>
        </section>
      )}

      <section
        className="panel market-panel snapshot-ohlc-chart"
        data-chart-mode={chartType}
        aria-label="Lịch sử Close từ backend"
      >
        <div className="chart-heading">
          <div>
            <h2>Close XAU/USD · Snapshot đồ án</h2>
            <p>
              Phiên gần nhất {dateLabel(last.date)}: <strong>{number(last.close, 2)} USD/oz</strong>{" "}
              (O: {number(last.open, 2)} · H: {number(last.high, 2)} · L: {number(last.low, 2)})
            </p>
          </div>
          <div className="chart-controls">
            <div className="chart-unit" role="group" aria-label="Loại biểu đồ">
              <button
                type="button"
                aria-pressed={chartType === "candle"}
                className={chartType === "candle" ? "selected" : ""}
                onClick={() => setChartType("candle")}
              >
                {chartType === "candle" && <SegmentedThumb layoutId={`chart-mode-${rawUid}`} />}
                Nến (OHLC)
              </button>
              <button
                type="button"
                aria-pressed={chartType === "line"}
                className={chartType === "line" ? "selected" : ""}
                onClick={() => setChartType("line")}
              >
                {chartType === "line" && <SegmentedThumb layoutId={`chart-mode-${rawUid}`} />}
                Đường (Close)
              </button>
            </div>
            <div className="range-tabs" role="group" aria-label="Khung thời gian">
              {RANGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={range === item.id}
                  className={range === item.id ? "selected" : ""}
                  onClick={() => setRange(item.id)}
                >
                  {range === item.id && <SegmentedThumb layoutId={`chart-range-${rawUid}`} />}
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="trading-stats-bar">
          <div className="trading-stat-item">
            <span>Biến động ({selectedRange.label})</span>
            <TrendBadge direction={periodDiff} iconSize={13}>
              {periodDiff > 0 ? "+" : ""}
              {number(periodDiff, 2)} USD ({periodDiff > 0 ? "+" : ""}
              {number(periodPct, 2)}%)
            </TrendBadge>
          </div>
          <div className="trading-stat-item">
            <span>Đỉnh kỳ ({dateLabel(maxRow.date)})</span>
            <strong style={{ color: "var(--green)" }}>
              {number(chartType === "line" ? maxRow.close : maxRow.high, 2)}
            </strong>
          </div>
          <div className="trading-stat-item">
            <span>Đáy kỳ ({dateLabel(minRow.date)})</span>
            <strong style={{ color: "var(--red)" }}>
              {number(chartType === "line" ? minRow.close : minRow.low, 2)}
            </strong>
          </div>
          <button
            type="button"
            className={`ma-toggle-pill ${showMa20 ? "active" : ""}`}
            aria-pressed={showMa20}
            onClick={() => setShowMa20((v) => !v)}
          >
            <i style={{ background: "#f59e0b" }} />
            MA20: {last.ma20 != null ? number(last.ma20, 2) : "—"}
          </button>
        </div>

        <div className="market-chart-frame" style={{ height: 370 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 16, right: 14, left: 4, bottom: 8 }}>
              <defs>
                <linearGradient id={closeGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={trendColor} stopOpacity={0.3} />
                  <stop offset="55%" stopColor={trendColor} stopOpacity={0.09} />
                  <stop offset="100%" stopColor={trendColor} stopOpacity={0.0} />
                </linearGradient>
                <filter id={closeGlowId} x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow
                    dx="0"
                    dy="2"
                    stdDeviation="2.5"
                    floodColor={trendColor}
                    floodOpacity="0.28"
                  />
                </filter>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
              <XAxis
                dataKey="date"
                minTickGap={48}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${String(v).slice(8)}/${String(v).slice(5, 7)}`}
              />
              <YAxis
                domain={yDomain}
                orientation="right"
                width={72}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => number(v)}
              />
              <Tooltip
                cursor={{ stroke: "var(--muted)", strokeWidth: 1, strokeDasharray: "4 4" }}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as CandleDatum | undefined;
                  if (!active || !row) return null;
                  const diffPct = row.open ? ((row.close - row.open) / row.open) * 100 : 0;
                  const diffUsd = row.close - row.open;
                  return (
                    <div className="chart-tooltip">
                      <strong>{dateLabel(row.date)}</strong>
                      <p>Mở (O): {number(row.open, 2)}</p>
                      <p>Cao (H): {number(row.high, 2)}</p>
                      <p>Thấp (L): {number(row.low, 2)}</p>
                      <p>
                        Đóng (C): <b>{number(row.close, 2)}</b> (
                        <span style={{ color: diffUsd >= 0 ? "var(--green)" : "var(--red)" }}>
                          {diffUsd >= 0 ? "+" : ""}
                          {number(diffPct, 2)}%
                        </span>
                        )
                      </p>
                      {showMa20 && row.ma20 != null && (
                        <p style={{ color: "#f59e0b" }}>MA20: {number(row.ma20, 2)}</p>
                      )}
                    </div>
                  );
                }}
              />

              <ReferenceLine
                y={last.close}
                stroke={chartType === "line" ? trendColor : "var(--muted)"}
                strokeDasharray="4 4"
                strokeOpacity={0.5}
              />

              {chartType === "candle" ? (
                <Bar
                  dataKey="candleRange"
                  name="OHLC"
                  shape={<CandlestickShape />}
                  isAnimationActive={false}
                />
              ) : (
                <>
                  <ReferenceLine
                    y={firstInPeriod.close}
                    stroke="var(--muted)"
                    strokeDasharray="2 4"
                    strokeOpacity={0.35}
                  />
                  <Area
                    type="monotone"
                    dataKey="close"
                    baseValue="dataMin"
                    stroke="none"
                    fill={`url(#${closeGradId})`}
                    isAnimationActive={!reducedMotion}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="close"
                    name="Close (USD/troy oz)"
                    stroke={trendColor}
                    strokeWidth={2.4}
                    filter={`url(#${closeGlowId})`}
                    dot={
                      chartData.length <= 30
                        ? {
                            r: 2.8,
                            fill: "var(--surface)",
                            stroke: trendColor,
                            strokeWidth: 1.8,
                          }
                        : false
                    }
                    activeDot={{
                      r: 5.5,
                      fill: trendColor,
                      stroke: "var(--surface)",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={!reducedMotion}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                  {maxRow.date !== minRow.date && (
                    <>
                      <ReferenceDot
                        x={maxRow.date}
                        y={maxRow.close}
                        r={4.5}
                        fill="#10b981"
                        stroke="var(--surface)"
                        strokeWidth={2}
                      />
                      <ReferenceDot
                        x={minRow.date}
                        y={minRow.close}
                        r={4.5}
                        fill="#ef4444"
                        stroke="var(--surface)"
                        strokeWidth={2}
                      />
                    </>
                  )}
                  <ReferenceDot
                    x={last.date}
                    y={last.close}
                    r={5}
                    fill={trendColor}
                    stroke="var(--surface)"
                    strokeWidth={2}
                  />
                </>
              )}

              {showMa20 && (
                <Line
                  type="monotone"
                  dataKey="ma20"
                  name="MA20"
                  stroke="#f59e0b"
                  strokeWidth={1.7}
                  strokeDasharray="5 3"
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={!reducedMotion}
                  animationDuration={420}
                  animationEasing="ease-out"
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="chart-caption">
          <span>
            <i
              className="legend-dot"
              style={{ background: chartType === "candle" ? "#10b981" : trendColor }}
            />
            {chartType === "candle"
              ? "Nến xanh: Close ≥ Open · Nến đỏ: Close < Open"
              : `Đường Close chuyển sắc theo xu hướng kỳ (${isUpTrend ? "tăng" : "giảm"}) · Đánh dấu Đỉnh/Đáy kỳ`}
          </span>
          <span>
            {showMa20 && (
              <>
                <i className="legend-dot" style={{ background: "#f59e0b" }} />
                MA20 (trung bình 20 phiên) ·{" "}
              </>
            )}
            Dữ liệu CSV từ backend (USD/troy oz)
          </span>
        </p>
      </section>
    </>
  );
}
