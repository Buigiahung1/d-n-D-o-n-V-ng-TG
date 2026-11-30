import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useId } from "react";
import { usePrefersReducedMotion } from "../hooks/useMotionReady";
import { dateLabel, number, toVnd } from "../services/config";
import { MODEL_COLORS } from "../mocks/data";
import type { GoldRecord, ModelId, Prediction } from "../services/types";
import { Empty } from "./ui";

export function GoldChart({
  records,
  unit = "vnd",
  prediction,
  visible,
  compact = false,
}: {
  records: GoldRecord[];
  unit?: "vnd" | "usd";
  prediction?: Prediction;
  visible?: ModelId[];
  compact?: boolean;
}) {
  const gradientId = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  if (!records.length)
    return (
      <Empty
        title="Chưa có dữ liệu biểu đồ"
        description="Kết nối nguồn dữ liệu để xem lịch sử giá vàng."
      />
    );
  const normalized = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const convert = (value: number) => (unit === "vnd" ? toVnd(value) / 1000000 : value);
  const data: Record<string, string | number | undefined>[] = normalized.map((r) => ({
    date: r.date,
    close: convert(r.close),
  }));
  if (prediction) {
    const connection = data.find((d) => d.date === prediction.lastDate);
    if (connection)
      prediction.modelIds.forEach((id) => {
        connection[id] = convert(prediction.lastClose);
      });
    prediction.points.forEach((point) =>
      data.push({
        date: point.date,
        ...Object.fromEntries(
          Object.entries(point.values).map(([key, value]) => [key, convert(value!)]),
        ),
      }),
    );
  }
  return (
    <div className={`gold-chart ${compact ? "compact-chart" : ""}`}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 18, right: 12, left: 0, bottom: 0 }}
          accessibilityLayer
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c5a15b" stopOpacity={0.21} />
              <stop offset="100%" stopColor="#c5a15b" stopOpacity={0.005} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 5" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => `${v.slice(8, 10)}/${v.slice(5, 7)}`}
            minTickGap={38}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted)", fontSize: 10 }}
            dy={12}
          />
          <YAxis
            orientation="right"
            domain={["auto", "auto"]}
            tickFormatter={(v) => number(v, unit === "vnd" ? 1 : 0)}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted)", fontSize: 10 }}
            width={unit === "vnd" ? 47 : 59}
            tickCount={5}
          />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="chart-tooltip">
                  <strong>{dateLabel(String(label))}</strong>
                  {payload
                    .filter((p) => p.value != null)
                    .map((p) => (
                      <div key={String(p.dataKey)} style={{ color: p.color }}>
                        <span>{p.dataKey === "close" ? "Giá đóng cửa" : String(p.dataKey)}</span>
                        <b>
                          {number(Number(p.value), 2)} {unit === "vnd" ? "triệu đ" : "USD"}
                        </b>
                      </div>
                    ))}
                </div>
              ) : null
            }
          />
          <Area
            type="linear"
            dataKey="close"
            stroke="#b48c42"
            strokeWidth={2.3}
            fill={`url(#${gradientId})`}
            connectNulls={false}
            isAnimationActive={!reducedMotion}
            animationDuration={420}
            animationEasing="ease-out"
          />
          {prediction?.modelIds
            .filter((id) => !visible || visible.includes(id))
            .map((id) => (
              <Line
                key={id}
                type="linear"
                dataKey={id}
                stroke={MODEL_COLORS[id]}
                strokeWidth={2.2}
                strokeDasharray="6 4"
                dot={{ r: 3, fill: "var(--surface)" }}
                connectNulls={false}
                isAnimationActive={!reducedMotion}
                animationDuration={420}
                animationEasing="ease-out"
              />
            ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Sparkline({ positive = true, seed = 0 }: { positive?: boolean; seed?: number }) {
  const values = Array.from(
    { length: 24 },
    (_, i) => 28 - i * 0.7 + Math.sin(i * 1.9 + seed) * 5 + Math.cos(i * 0.8) * 4,
  );
  return (
    <svg className="sparkline" viewBox="0 0 112 40" fill="none" aria-hidden="true">
      <path
        d={values.map((y, i) => `${i ? "L" : "M"}${i * 4.8},${positive ? y : 38 - y}`).join(" ")}
        stroke={positive ? "#3c9575" : "#bc9145"}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
