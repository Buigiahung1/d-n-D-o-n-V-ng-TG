import { useEffect, useMemo, useState } from "react";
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
import { useMarket } from "../app/market";
import { useStore } from "../app/store";
import { MODEL_COLORS } from "../mocks/data";
import { evaluationStats } from "../mocks/evaluation-runs";
import { api } from "../services/api";
import { API_BASE_URL, dateLabel, FX_RATE, number, toVnd, USE_MOCKS } from "../services/config";
import { marketTimestamp } from "../services/market";
import type { EvaluationRun, ModelId, Prediction } from "../services/types";
import { Badge, TextLink } from "./ui";

let cachedEvalPromise: Promise<Record<number, Partial<Record<ModelId, number>>>> | null = null;
function loadEvaluationRmseByStep(): Promise<Record<number, Partial<Record<ModelId, number>>>> {
  if (!cachedEvalPromise) {
    cachedEvalPromise = api
      .get<EvaluationRun[]>("/models/evaluation")
      .then((runs) => {
        const map: Record<number, Partial<Record<ModelId, number>>> = {};
        for (const run of runs) {
          if (run.instrument !== "XAU/USD") continue;
          const match = /^(\d+)\s+phiên$/.exec(run.horizon);
          if (!match) continue;
          const step = Number(match[1]);
          const perModel: Partial<Record<ModelId, number>> = {};
          for (const id of Object.keys(run.modelVersions) as ModelId[]) {
            const stats = evaluationStats(run, id);
            if (stats && Number.isFinite(stats.rmse)) perModel[id] = stats.rmse;
          }
          map[step] = perModel;
        }
        return map;
      })
      .catch(() => {
        cachedEvalPromise = null;
        return {};
      });
  }
  return cachedEvalPromise;
}

export function PredictionResult({
  prediction,
  sample = false,
}: {
  prediction: Prediction;
  sample?: boolean;
}) {
  const { state } = useStore();
  const { fx: liveFx, fxError, fxStale } = useMarket();
  const [selected, setSelected] = useState<ModelId>(prediction.modelIds[0]);
  const [unit, setUnit] = useState<"usd" | "vnd">("usd");
  const [visible, setVisible] = useState<ModelId[]>(prediction.modelIds);
  const [fallbackRmse, setFallbackRmse] = useState<Record<
    number,
    Partial<Record<ModelId, number>>
  > | null>(null);

  useEffect(() => {
    setVisible(prediction.modelIds);
    setSelected((prev) =>
      prediction.modelIds.includes(prev) ? prev : prediction.modelIds[0],
    );
  }, [prediction.id, prediction.modelIds]);

  useEffect(() => {
    if (prediction.research && !prediction.rmseByDate && API_BASE_URL && !USE_MOCKS) {
      let active = true;
      void loadEvaluationRmseByStep().then((res) => {
        if (active) setFallbackRmse(res);
      });
      return () => {
        active = false;
      };
    }
  }, [prediction.research, prediction.rmseByDate]);

  const activeSelected = prediction.modelIds.includes(selected)
    ? selected
    : prediction.modelIds[0];

  const rate =
    prediction.fx?.rate ||
    (liveFx && !fxError && !fxStale ? liveFx.usdVnd : null) ||
    (!prediction.instrument ? FX_RATE : null);
  const convert = (v: number) => (unit === "vnd" && rate ? toVnd(v, rate) : v);
  const display = (v: number) => number(convert(v), unit === "vnd" ? 0 : 2);
  const signedDisplay = (v: number) => {
    const c = convert(v);
    return `${c >= 0 ? "+" : ""}${number(c, unit === "vnd" ? 0 : 2)}`;
  };

  const actualByDate = useMemo(() => {
    const map = new Map<string, number>();
    if (prediction.anchorKind === "close" || (!prediction.instrument && USE_MOCKS)) {
      for (const row of state.gold) {
        map.set(row.date, row.close);
      }
    }
    return map;
  }, [state.gold, prediction.anchorKind, prediction.instrument]);

  const rmseForPoint = (date: string, index: number, modelId: ModelId): number | null => {
    const direct = prediction.rmseByDate?.[date]?.[modelId];
    if (typeof direct === "number" && Number.isFinite(direct)) return direct;
    if (fallbackRmse) {
      const step = prediction.points.length === 1 ? prediction.horizon : index + 1;
      const fb = fallbackRmse[step]?.[modelId];
      if (typeof fb === "number" && Number.isFinite(fb)) return fb;
    }
    return null;
  };

  const last = prediction.points.at(-1);
  const final = last?.values[activeSelected];
  const finalRmse = last
    ? rmseForPoint(last.date, prediction.points.length - 1, activeSelected)
    : null;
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

  const hasAnyRealized = prediction.points.some((p) => actualByDate.has(p.date));

  return (
    <section className="panel prediction-result" aria-label="Kết quả dự báo">
      <div className="result-heading">
        <h2>Kết quả dự báo</h2>
        <Badge color="muted">
          {prediction.demonstration || USE_MOCKS
            ? "Minh họa"
            : prediction.research
              ? "Model thật · Thử nghiệm"
              : "Kết quả từ API"}
        </Badge>
      </div>
      <div className="result-context">
        {prediction.research && (
          <p>
            {prediction.label}. {prediction.calendarAssumption}. Mốc gốc:{" "}
            {dateLabel(prediction.lastDate)}.
          </p>
        )}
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
            value={activeSelected}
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
        <span>Giá dự báo · {activeSelected}</span>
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
          <span>Dải dự báo ({activeSelected})</span>
          {final != null && finalRmse != null ? (
            <>
              <strong>
                {display(final - finalRmse)} – {display(final + finalRmse)}
              </strong>
              <p>
                ±1×RMSE (±{display(finalRmse)}) · {prediction.bandLabel || "dải tham khảo từ backtest 2026"}
              </p>
            </>
          ) : (
            <strong>Chưa có dải kiểm định</strong>
          )}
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
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const dateStr = String(payload[0]?.payload?.date || label);
                const seen = new Set<string>();
                return (
                  <div className="chart-tooltip">
                    <strong>{dateLabel(dateStr)}</strong>
                    {payload
                      .filter((p) => {
                        const k = String(p.dataKey);
                        if (k === "date" || p.value == null || !Number.isFinite(Number(p.value))) {
                          return false;
                        }
                        if (seen.has(k)) return false;
                        seen.add(k);
                        return true;
                      })
                      .map((p) => (
                        <p key={String(p.dataKey)}>
                          {p.dataKey === "actual" ? "Giá gốc · nguồn" : String(p.dataKey)}:{" "}
                          {number(Number(p.value), unit === "vnd" ? 0 : 2)}
                        </p>
                      ))}
                  </div>
                );
              }}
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
            type="button"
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
              {hasAnyRealized && (
                <>
                  <th className="num">Thực tế</th>
                  <th className="num">Sai số ({activeSelected})</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {prediction.points.map((point) => {
              const realized = actualByDate.get(point.date);
              const selPred = point.values[activeSelected];
              const err =
                realized != null && selPred != null ? selPred - realized : null;
              return (
                <tr key={point.date}>
                  <td>{dateLabel(point.date)}</td>
                  {prediction.modelIds.map((id) => (
                    <td className="num" key={id}>
                      {point.values[id] == null ? "—" : display(point.values[id]!)}
                    </td>
                  ))}
                  {hasAnyRealized && (
                    <>
                      <td className="num">
                        {realized == null ? "Chưa đóng phiên" : display(realized)}
                      </td>
                      <td
                        className={`num ${err == null ? "" : Math.abs(err) < 1e-6 ? "" : err > 0 ? "positive" : "error-text"}`.trim()}
                      >
                        {err == null ? "—" : signedDisplay(err)}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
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
                : liveFx
                  ? `, mốc ${marketTimestamp(liveFx.updatedAt)}`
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
    </section>
  );
}
