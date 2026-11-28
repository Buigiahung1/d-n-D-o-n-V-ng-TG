import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MODEL_COLORS } from "../mocks/data";
import { dateLabel, FX_RATE, number, toVnd, USE_MOCKS } from "../services/config";
import { marketTimestamp } from "../services/market";
import type { ModelId, Prediction } from "../services/types";
import { Badge, TextLink } from "./ui";

export function PredictionResult({
  prediction,
  sample = false,
}: {
  prediction: Prediction;
  sample?: boolean;
}) {
  const [selected, setSelected] = useState<ModelId>(prediction.modelIds[0]);
  const [unit, setUnit] = useState<"usd" | "vnd">("usd");
  const [visible, setVisible] = useState<ModelId[]>(prediction.modelIds);
  const rate = prediction.fx?.rate || (!prediction.instrument ? FX_RATE : null);
  const convert = (v: number) => (unit === "vnd" && rate ? toVnd(v, rate) : v);
  const display = (v: number) => number(convert(v), unit === "vnd" ? 0 : 2);
  const last = prediction.points.at(-1);
  const final = last?.values[selected];
  const targetDate = prediction.targetDate || last?.date;
  const change = final == null ? null : (final / prediction.lastClose - 1) * 100;
  const data = [
    {
      date: prediction.lastDate,
      actual: prediction.lastClose,
      ...(prediction.pointOnly
        ? {}
        : Object.fromEntries(prediction.modelIds.map((id) => [id, prediction.lastClose]))),
    },
    ...prediction.points.map((point) => ({ date: point.date, ...point.values })),
  ].map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [
        key,
        key === "date" ? value : convert(Number(value)),
      ]),
    ),
  );
  return (
    <section className="panel prediction-result" aria-label="Kết quả dự báo">
      <div className="result-heading">
        <h2>Kết quả dự báo</h2>
        <Badge color="muted">
          {prediction.demonstration || USE_MOCKS ? "Minh họa" : prediction.research ? "Model thật · Thử nghiệm" : "Kết quả từ API"}
        </Badge>
      </div>
      <div className="result-context">
        {prediction.research && <p>{prediction.label}. {prediction.calendarAssumption}. Mốc gốc: {dateLabel(prediction.lastDate)}.</p>}
        <span>
          Ngày chạy <b>{dateLabel(prediction.runDate || prediction.createdAt)}</b>
        </span>
        <span>
          Ngày đích <b>{targetDate ? dateLabel(targetDate) : "—"}</b>
        </span>
      </div>
      <div className="result-controls">
        <label>
          Mô hình hiển thị
          <select
            aria-label="Mô hình kết quả"
            value={selected}
            onChange={(e) => setSelected(e.target.value as ModelId)}
          >
            {prediction.modelIds.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <div className="chart-unit">
          <button
            aria-pressed={unit === "usd"}
            className={unit === "usd" ? "selected" : ""}
            onClick={() => setUnit("usd")}
          >
            USD/oz
          </button>
          <button
            aria-pressed={unit === "vnd"}
            className={unit === "vnd" ? "selected" : ""}
            disabled={!rate}
            title={!rate ? "Không có tỷ giá cho lượt dự báo này" : undefined}
            onClick={() => setUnit("vnd")}
          >
            VND/lượng
          </button>
        </div>
      </div>
      <div className="forecast-headline">
        <span>Giá dự báo · {selected}</span>
        <div>
          <strong>{final == null ? "—" : display(final)}</strong>
          <span>{unit === "usd" ? "USD/troy oz" : "VND/lượng"}</span>
        </div>
        {change != null && (
          <p className={change >= 0 ? "positive" : "error-text"}>
            {change >= 0 ? "+" : ""}
            {number(change, 2)}% so với giá gốc
          </p>
        )}
      </div>
      <div className="forecast-secondary">
        <div>
          <span>Dải dự báo</span>
          <strong>Chưa có dải kiểm định</strong>
        </div>
        <div>
          <span>Tín hiệu tham khảo</span>
          <strong>Chưa đủ cơ sở</strong>
          <p>Thiếu dải ngoài mẫu và giả định chi phí.</p>
        </div>
      </div>
      <p className="anchor-label">
        Giá gốc · {prediction.anchorKind === "quote" ? "Báo giá" : "Close phiên"}{" "}
        {dateLabel(prediction.lastDate)}:{" "}
        <b>
          {display(prediction.lastClose)} {unit === "usd" ? "USD/oz" : "VND/lượng"}
        </b>
      </p>
      <div className="forecast-result-chart">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 16, right: 12, left: 0, bottom: 8 }}
            accessibilityLayer
          >
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
            <XAxis
              dataKey="date"
              tickFormatter={(v) => `${String(v).slice(8)}/${String(v).slice(5, 7)}`}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={36}
            />
            <YAxis
              domain={["auto", "auto"]}
              orientation="right"
              width={unit === "vnd" ? 92 : 70}
              tickFormatter={(v) => number(v)}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="chart-tooltip">
                    <strong>{dateLabel(String(payload[0]?.payload?.date || label))}</strong>
                    {payload
                      .filter((p) => p.value != null)
                      .map((p) => (
                        <p key={String(p.dataKey)}>
                          {p.dataKey === "actual" ? "Giá gốc · nguồn" : String(p.dataKey)}:{" "}
                          {number(Number(p.value), unit === "vnd" ? 0 : 2)}
                        </p>
                      ))}
                  </div>
                ) : null
              }
            />
            <Scatter dataKey="actual" fill="var(--muted)" isAnimationActive={false} />
            {visible.map((id) =>
              prediction.pointOnly ? (
                <Scatter key={id} dataKey={id} fill={MODEL_COLORS[id]} isAnimationActive={false} />
              ) : (
                <Line
                  key={id}
                  type="linear"
                  dataKey={id}
                  stroke={MODEL_COLORS[id]}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              ),
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="prediction-legend">
        <span>
          <i style={{ background: "var(--muted)" }} />
          Giá gốc
        </span>
        {prediction.modelIds.map((id) => (
          <button
            key={id}
            aria-pressed={visible.includes(id)}
            className={!visible.includes(id) ? "legend-disabled" : ""}
            onClick={() =>
              setVisible((prev) =>
                prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
              )
            }
          >
            <i style={{ background: MODEL_COLORS[id] }} />
            {id}
          </button>
        ))}
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Ngày đích</th>
              {prediction.modelIds.map((id) => (
                <th className="num" key={id}>
                  {id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {prediction.points.map((point) => (
              <tr key={point.date}>
                <td>{dateLabel(point.date)}</td>
                {prediction.modelIds.map((id) => (
                  <td className="num" key={id}>
                    {point.values[id] == null ? "—" : display(point.values[id]!)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="result-details">
        <summary>
          Xem chi tiết
          <ChevronDown size={16} />
        </summary>
        <div className="details-content">
          <p>
            Chuỗi: {prediction.instrument || "GC=F"} ·{" "}
            {prediction.modelIds.map((id) => `${id} ${prediction.versions[id] || "—"}`).join(" / ")}
          </p>
          <p>
            Giá gốc lúc:{" "}
            {prediction.anchorAsOf
              ? marketTimestamp(prediction.anchorAsOf)
              : dateLabel(prediction.lastDate)}
            . Giá gốc và ngày đích là hai mốc khác nhau.
          </p>
          {prediction.calendarTargetDate && (
            <p>
              Đích theo lịch: {dateLabel(prediction.calendarTargetDate)} · Đích phiên demo:{" "}
              {targetDate ? dateLabel(targetDate) : "—"}.
            </p>
          )}
          <p>
            {prediction.pointOnly
              ? "Chỉ có giá tại ngày đích, không nội suy thành đường dự báo hằng ngày."
              : "Nét đứt là dự báo, điểm neo giá gốc không tính là phiên dự báo."}
          </p>
          {USE_MOCKS && (
            <p>
              Phép tính minh họa, không phải đầu ra model đã huấn luyện. Lịch demo chỉ bỏ qua cuối
              tuần, không thay lịch giao dịch chuẩn.
            </p>
          )}
          {rate && (
            <p>
              Quy đổi giữ cố định {number(rate, 2)} VND/USD
              {prediction.fx
                ? `, mốc ${marketTimestamp(prediction.fx.updatedAt)}`
                : " của bộ demo cũ"}
              .
            </p>
          )}
        </div>
      </details>
      <div className="result-footer">
        <span>
          {sample ? "Kết quả mẫu · Không lưu lịch sử" : `Đã dùng ${prediction.cost} token`}
        </span>
        {!sample && prediction.userId !== "guest" && (
          <TextLink to="/lich-su-du-doan">Xem lịch sử</TextLink>
        )}
      </div>
      <p className="panel-note">Tham khảo xu hướng, không phải khuyến nghị đầu tư cá nhân.</p>
    </section>
  );
}
