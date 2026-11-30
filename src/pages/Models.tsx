import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronDown, RefreshCw } from "lucide-react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "../app/store";
import { usePrefersReducedMotion } from "../hooks/useMotionReady";
import { SegmentedThumb } from "../components/MotionPrimitives";
import { Badge, Empty, Notice, PageTitle, PanelTitle, Skeleton } from "../components/ui";
import { API_BASE_URL, dateLabel, number, USE_MOCKS } from "../services/config";
import { modelTokenCost } from "../services/forecast";
import { api, friendlyError } from "../services/api";
import { DatasetPanel } from "../components/DatasetPanel";
import { ModelIntroSection } from "../components/ModelIntroSection";
import { demoEvaluationRuns, evaluationStats } from "../mocks/evaluation-runs";
import { MODEL_COLORS } from "../mocks/data";
import type { EvaluationRun, Instrument, ModelId } from "../services/types";

export default function Models() {
  const { state, role } = useStore();
  const reducedMotion = usePrefersReducedMotion();
  const modelsUid = useId().replace(/:/g, "");
  const [instrument, setInstrument] = useState<Instrument>("XAU/USD");
  const [horizon, setHorizon] = useState("1 phiên");
  const [runId, setRunId] = useState("");
  const [remote, setRemote] = useState<EvaluationRun[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const [visible, setVisible] = useState<ModelId[]>(["LightGBM"]);
  const [showNaiveHistory, setShowNaiveHistory] = useState(false);
  const [evalRange, setEvalRange] = useState<"1M" | "3M" | "6M" | "ALL">("ALL");
  const [evalView, setEvalView] = useState<"price" | "error">("price");
  const demo = useMemo(
    () => (USE_MOCKS ? demoEvaluationRuns(state.gold, state.models) : []),
    [state.gold, state.models],
  );
  const refresh = useCallback(async () => {
    if (USE_MOCKS) return;
    if (!API_BASE_URL) {
      setError("Chưa kết nối API đánh giá mô hình.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const records = await api.get<EvaluationRun[]>("/models/evaluation");
      if (
        !Array.isArray(records) ||
        records.some(
          (r) =>
            !r.id ||
            !r.datasetVersion ||
            !r.testStart ||
            !r.testEnd ||
            !r.modelVersions ||
            !Array.isArray(r.points) ||
            r.unit !== "USD/troy oz" ||
            !["XAU/USD", "GC=F"].includes(r.instrument),
        )
      )
        throw new Error("Dữ liệu lần đánh giá chưa đầy đủ. Không hiển thị chỉ số thay thế.");
      setRemote(records);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const runs = USE_MOCKS ? demo : remote;
  const choices = runs
    .filter((r) => r.instrument === instrument && r.horizon === horizon)
    .sort((a, b) => b.testEnd.localeCompare(a.testEnd));
  const run = choices.find((r) => r.id === runId) || choices[0];
  const ids = run ? (Object.keys(run.modelVersions) as ModelId[]) : [];
  const scored =
    run?.points.filter(
      (p) =>
        Number.isFinite(p.actual) &&
        p.actual > 0 &&
        ids.every((id) => Number.isFinite(p.values[id])),
    ) || [];
  const chartData = useMemo(() => {
    const countMap = { "1M": 22, "3M": 66, "6M": 132, ALL: 0 } as const;
    const n = countMap[evalRange];
    const sliced = n > 0 ? scored.slice(-n) : scored;
    return sliced.map((p) => {
      if (evalView === "error") {
        const errValues: Record<string, number> = {};
        for (const [k, v] of Object.entries(p.values)) {
          if (typeof v === "number" && Number.isFinite(v)) {
            errValues[k] = v - p.actual;
          }
        }
        return {
          date: p.date,
          anchorDate: p.anchorDate,
          actualPrice: p.actual,
          ...errValues,
        };
      }
      return {
        date: p.date,
        anchorDate: p.anchorDate,
        actual: p.actual,
        ...p.values,
      };
    });
  }, [scored, evalRange, evalView]);
  const hasNaiveInScored = Boolean(run && scored.some((p) => p.values.Naive != null));
  const naiveStats = run && hasNaiveInScored ? evaluationStats(run, "Naive") : null;
  const bestRmse = useMemo(() => {
    if (!run || !scored.length) return null;
    const candidates = [...ids, ...(hasNaiveInScored ? (["Naive"] as const) : [])]
      .map((id) => evaluationStats(run, id)?.rmse)
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    return candidates.length ? Math.min(...candidates) : null;
  }, [run, scored, ids, hasNaiveInScored]);
  const metadata = run
    ? `${run.demonstration ? "Minh họa · " : ""}${run.instrument} · ${run.unit} · Dự báo ${run.horizon} · Test: ${dateLabel(run.testStart)}–${dateLabel(run.testEnd)}`
    : `${instrument} · USD/troy oz · Dự báo ${horizon}`;
  const rowIds: (ModelId | "Naive")[] = [
    ...ids,
    ...(run && scored.some((p) => p.values.Naive != null) ? ["Naive" as const] : []),
  ];
  const horizonRmseData = useMemo(() => {
    const byStep = new Map<number, EvaluationRun>();
    for (const r of runs) {
      if (r.instrument !== instrument) continue;
      const m = /^(\d+)\s+phiên$/.exec(r.horizon);
      if (!m) continue;
      const step = Number(m[1]);
      const prev = byStep.get(step);
      if (!prev || r.testEnd.localeCompare(prev.testEnd) > 0) {
        byStep.set(step, r);
      }
    }
    return [...byStep.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([step, r]) => {
        const entry: Record<string, unknown> = {
          step,
          horizonLabel: `${step} phiên`,
        };
        const rIds: (ModelId | "Naive")[] = [
          ...(Object.keys(r.modelVersions) as ModelId[]),
          ...(r.points.some((p) => p.values.Naive != null) ? (["Naive"] as const) : []),
        ];
        for (const id of rIds) {
          const stats = evaluationStats(r, id);
          if (stats && Number.isFinite(stats.rmse)) entry[id] = stats.rmse;
        }
        return entry;
      });
  }, [runs, instrument]);
  const horizonModelIds: ModelId[] = useMemo(() => {
    const set = new Set<ModelId>();
    for (const row of horizonRmseData) {
      for (const k of ["LightGBM", "LSTM", "GRU", "Ensemble"] as const) {
        if (typeof row[k] === "number") set.add(k);
      }
    }
    return [...set];
  }, [horizonRmseData]);
  const hasNaiveCurve = horizonRmseData.some((row) => typeof row.Naive === "number");
  function chooseInstrument(value: Instrument) {
    setInstrument(value);
    setRunId("");
  }
  function scrollToCompare() {
    document
      .getElementById("so-sanh-mo-hinh")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return (
    <>
      <PageTitle
        eyebrow="KHÔNG GIAN MÔ HÌNH"
        title="Giới thiệu & So sánh mô hình"
        description="Tìm hiểu kiến trúc 4 mô hình dự báo, sau đó kéo xuống để đối chiếu sai số thực nghiệm."
        action={
          <Link to="/du-doan" className="button button-gold">
            Tạo dự báo
            <ArrowRight size={16} />
          </Link>
        }
      />
      <ModelIntroSection
        models={state.models}
        activeRun={run}
        role={role}
        onScrollToCompare={scrollToCompare}
      />
      <div id="so-sanh-mo-hinh" className="compare-section-header">
        <div>
          <span className="eyebrow">ĐỐI CHIẾU THỰC NGHIỆM</span>
          <h2>So sánh mô hình</h2>
          <p>Kiểm tra hiệu suất các mô hình trên cùng tập dữ liệu quá khứ.</p>
        </div>
      </div>
      <section className="panel evaluation-filters" aria-label="Bộ lọc đánh giá chung">
        <label>
          Chuỗi giá
          <select
            id="evaluation-instrument"
            value={instrument}
            onChange={(e) => chooseInstrument(e.target.value as Instrument)}
          >
            <option value="XAU/USD">Giao ngay · XAU/USD</option>
            <option value="GC=F">COMEX · GC=F{USE_MOCKS ? " · Minh họa" : ""}</option>
          </select>
        </label>
        <label>
          Mốc dự báo
          <select
            aria-label="Mốc đánh giá"
            value={horizon}
            onChange={(e) => {
              setHorizon(e.target.value);
              setRunId("");
            }}
          >
            {[
              "1 phiên",
              "2 phiên",
              "3 phiên",
              "4 phiên",
              "5 phiên",
              "6 phiên",
              "7 phiên",
              "1 tuần",
              "1 tháng",
              "3 tháng",
              "1 năm",
            ].map((value) => (
              <option
                key={value}
                value={value}
                disabled={
                  value !== "1 phiên" &&
                  !runs.some((r) => r.instrument === instrument && r.horizon === value)
                }
              >
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Kỳ kiểm tra
          <select
            id="evaluation-period"
            value={run?.id || ""}
            disabled={!choices.length}
            onChange={(e) => setRunId(e.target.value)}
          >
            {!choices.length && <option value="">Chưa có lần đánh giá</option>}
            {choices.map((r) => (
              <option key={r.id} value={r.id}>
                {dateLabel(r.testStart)} – {dateLabel(r.testEnd)}
              </option>
            ))}
          </select>
        </label>
        <button className="button button-outline" disabled={busy || USE_MOCKS} onClick={refresh}>
          <RefreshCw size={16} className={busy ? "spin" : ""} />
          {busy ? "Đang tải…" : "Làm mới"}
        </button>
      </section>
      {error && <Notice tone="error">{error}</Notice>}
      {run?.research && (
        <Notice>
          {run.label} · 2026 đã được sử dụng trong thử nghiệm trước; cần giai đoạn mới để đánh giá
          độc lập.
        </Notice>
      )}
      <div className="evaluation-pair">
        <section className="panel evaluation-table" data-evaluation-run={run?.id || "none"}>
          <PanelTitle title="Hiệu suất trên cùng tập kiểm tra" description={metadata}>
            <button className="text-link" aria-expanded={more} onClick={() => setMore((v) => !v)}>
              {more ? "Thu gọn chỉ số" : "Xem thêm chỉ số"}
              <ChevronDown size={15} />
            </button>
          </PanelTitle>
          {run && scored.length ? (
            <>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Mô hình</th>
                      <th className="num">MAE ↓</th>
                      <th className="num">RMSE ↓</th>
                      {naiveStats && <th className="num">ΔRMSE vs Naive</th>}
                      {more && (
                        <>
                          <th className="num">MSE ↓</th>
                          <th className="num">MAPE ↓</th>
                          <th className="num">R² ↑</th>
                        </>
                      )}
                      <th className="num">Số phiên</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rowIds.map((id) => {
                      const metrics = evaluationStats(run, id);
                      const isBest =
                        metrics != null && bestRmse != null && Math.abs(metrics.rmse - bestRmse) < 1e-6;
                      const deltaNaive =
                        metrics && naiveStats && id !== "Naive"
                          ? metrics.rmse - naiveStats.rmse
                          : null;
                      return (
                        <tr key={id} className={isBest ? "is-best-row" : undefined}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <i
                                className="table-model-dot"
                                style={{
                                  background: id === "Naive" ? "#94a3b8" : MODEL_COLORS[id],
                                }}
                              />
                              <b>{id}</b>
                              {isBest && <Badge color="green">RMSE thấp nhất</Badge>}
                            </div>
                            <small className="table-version">
                              {id === "Naive" ? "Giữ nguyên Close gần nhất" : run.modelVersions[id]}
                            </small>
                          </td>
                          <td className="num">{metrics ? number(metrics.mae, 2) : "—"}</td>
                          <td className="num text-strong">
                            {metrics ? number(metrics.rmse, 2) : "—"}
                          </td>
                          {naiveStats && (
                            <td
                              className={`num ${
                                deltaNaive == null
                                  ? ""
                                  : deltaNaive <= 0
                                    ? "positive"
                                    : "error-text"
                              }`.trim()}
                            >
                              {id === "Naive"
                                ? "Chuẩn cơ sở"
                                : deltaNaive != null
                                  ? `${deltaNaive >= 0 ? "+" : ""}${number(deltaNaive, 2)}`
                                  : "—"}
                            </td>
                          )}
                          {more && (
                            <>
                              <td className="num">{metrics ? number(metrics.mse, 2) : "—"}</td>
                              <td className="num">
                                {metrics ? `${number(metrics.mape, 2)}%` : "—"}
                              </td>
                              <td className="num">{metrics ? number(metrics.r2, 3) : "—"}</td>
                            </>
                          )}
                          <td className="num">{metrics?.n || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="panel-note">
                {run.demonstration && "Minh họa, không phải kết quả ML thật. "}MAE/RMSE thấp hơn tốt
                hơn trong cùng điều kiện; không bảo đảm kết quả tương lai.
              </p>
            </>
          ) : busy && !runs.length ? (
            <div style={{ padding: "0 24px 24px" }}>
              <Skeleton className="skeleton-chart" style={{ height: 180 }} />
            </div>
          ) : (
            <Empty
              title="Chưa có kết quả đánh giá"
              description={`Chưa có lần đánh giá ${instrument} cho mốc ${horizon}. Không dùng dữ liệu chuỗi khác để thay thế.`}
            />
          )}
        </section>

        <section className="panel evaluation-history" data-evaluation-run={run?.id || "none"}>
          <PanelTitle
            title="Thực tế & dự báo lịch sử"
            description={
              run
                ? `${dateLabel(run.testStart)}–${dateLabel(run.testEnd)} · ${run.unit} · ${scored.length} phiên được chấm${run.demonstration ? " · Minh họa" : ""}`
                : "Cùng lần đánh giá với bảng phía trên"
            }
          >
            {run && scored.length > 0 && (
              <div className="chart-controls">
                <div className="chart-unit" role="group" aria-label="Chế độ xem đối chiếu">
                  <button
                    type="button"
                    aria-pressed={evalView === "price"}
                    className={evalView === "price" ? "selected" : ""}
                    onClick={() => setEvalView("price")}
                  >
                    {evalView === "price" && <SegmentedThumb layoutId={`eval-view-${modelsUid}`} />}
                    Mức giá
                  </button>
                  <button
                    type="button"
                    aria-pressed={evalView === "error"}
                    className={evalView === "error" ? "selected" : ""}
                    onClick={() => setEvalView("error")}
                  >
                    {evalView === "error" && <SegmentedThumb layoutId={`eval-view-${modelsUid}`} />}
                    Sai số (USD)
                  </button>
                </div>
                <div className="range-tabs" role="group" aria-label="Phạm vi hiển thị">
                  {(
                    [
                      ["1M", "1T"],
                      ["3M", "3T"],
                      ["6M", "6T"],
                      ["ALL", "Toàn kỳ"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={evalRange === key}
                      className={evalRange === key ? "selected" : ""}
                      onClick={() => setEvalRange(key)}
                    >
                      {evalRange === key && <SegmentedThumb layoutId={`eval-range-${modelsUid}`} />}
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </PanelTitle>
          {run && scored.length ? (
            <>
              <div className="prediction-legend">
                {evalView === "price" ? (
                  <span>
                    <i style={{ background: "var(--text)" }} />
                    Giá thực tế{run.demonstration ? " minh họa" : ""}
                  </span>
                ) : (
                  <span>
                    <i style={{ background: "var(--muted)" }} />
                    Đường 0 USD = Trùng khớp thực tế
                  </span>
                )}
                {ids.map((id) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={visible.includes(id)}
                    className={visible.includes(id) ? "" : "legend-disabled"}
                    onClick={() =>
                      setVisible((previous) =>
                        previous.includes(id)
                          ? previous.filter((v) => v !== id)
                          : [...previous, id],
                      )
                    }
                  >
                    <i style={{ background: MODEL_COLORS[id] }} />
                    {id}
                  </button>
                ))}
                {hasNaiveInScored && (
                  <button
                    type="button"
                    aria-pressed={showNaiveHistory}
                    className={showNaiveHistory ? "" : "legend-disabled"}
                    onClick={() => setShowNaiveHistory((v) => !v)}
                  >
                    <i style={{ background: "#94a3b8" }} />
                    Naive
                  </button>
                )}
              </div>
              <div className="evaluation-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={chartData}
                    margin={{ top: 16, right: 12, left: 0, bottom: 8 }}
                    accessibilityLayer
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--chart-grid)"
                      strokeDasharray="3 5"
                    />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(v) => `${String(v).slice(8)}/${String(v).slice(5, 7)}`}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={40}
                      tick={{ fill: "var(--muted)", fontSize: 12 }}
                    />
                    <YAxis
                      orientation="right"
                      domain={["auto", "auto"]}
                      width={72}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--muted)", fontSize: 12 }}
                      tickFormatter={(v) => number(v)}
                    />
                    <Tooltip
                      cursor={{ stroke: "var(--muted)", strokeWidth: 1, strokeDasharray: "4 4" }}
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null;
                        const rowObj = payload[0]?.payload as Record<string, unknown> | undefined;
                        const anchorDate =
                          typeof rowObj?.anchorDate === "string" ? rowObj.anchorDate : null;
                        const actualVal =
                          typeof rowObj?.actual === "number"
                            ? rowObj.actual
                            : typeof rowObj?.actualPrice === "number"
                              ? rowObj.actualPrice
                              : null;
                        return (
                          <div className="chart-tooltip">
                            <strong>Ngày đích {dateLabel(String(label))}</strong>
                            {anchorDate && (
                              <p style={{ fontSize: 12, color: "var(--muted)" }}>
                                Phát hành từ Close phiên {dateLabel(anchorDate)}
                              </p>
                            )}
                            {evalView === "error" && actualVal != null && (
                              <p>Thực tế: {number(actualVal, 2)} USD</p>
                            )}
                            {payload
                              .filter((p) => p.value != null)
                              .map((p) => {
                                const val = Number(p.value);
                                return (
                                  <p key={String(p.dataKey)}>
                                    <span style={{ color: p.color }}>
                                      {p.dataKey === "actual" ? "Thực tế" : String(p.dataKey)}
                                    </span>
                                    :{" "}
                                    {evalView === "error"
                                      ? `${val >= 0 ? "+" : ""}${number(val, 2)} USD`
                                      : `${number(val, 2)} USD`}
                                    {evalView === "price" &&
                                      p.dataKey !== "actual" &&
                                      actualVal != null && (
                                        <small>
                                          {" "}
                                          · Sai số {val - actualVal >= 0 ? "+" : ""}
                                          {number(val - actualVal, 2)}
                                        </small>
                                      )}
                                  </p>
                                );
                              })}
                          </div>
                        );
                      }}
                    />
                    {evalView === "price" ? (
                      <Line
                        dataKey="actual"
                        type="linear"
                        stroke="var(--text)"
                        strokeWidth={1.9}
                        dot={chartData.length <= 30 ? { r: 2.5 } : false}
                        isAnimationActive={!reducedMotion}
                        animationDuration={420}
                        animationEasing="ease-out"
                      />
                    ) : (
                      <ReferenceLine
                        y={0}
                        stroke="var(--text)"
                        strokeWidth={1.4}
                        strokeDasharray="4 4"
                      />
                    )}
                    {showNaiveHistory && hasNaiveInScored && (
                      <Line
                        dataKey="Naive"
                        type="linear"
                        stroke="#94a3b8"
                        strokeWidth={1.6}
                        strokeDasharray="3 3"
                        dot={false}
                        connectNulls={false}
                        isAnimationActive={!reducedMotion}
                        animationDuration={420}
                        animationEasing="ease-out"
                      />
                    )}
                    {ids
                      .filter((id) => visible.includes(id))
                      .map((id) => (
                        <Line
                          key={id}
                          dataKey={id}
                          type="linear"
                          stroke={MODEL_COLORS[id]}
                          strokeWidth={1.9}
                          strokeDasharray={evalView === "price" ? "6 4" : undefined}
                          dot={chartData.length <= 30 ? { r: 2.5 } : false}
                          connectNulls={false}
                          isAnimationActive={!reducedMotion}
                          animationDuration={420}
                          animationEasing="ease-out"
                        />
                      ))}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <details className="chart-data">
                <summary>
                  Xem ngày, giá và sai số
                  <ChevronDown size={16} />
                </summary>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {scored.some((p) => p.anchorDate) && <th>Phiên gốc</th>}
                        <th>Ngày đích</th>
                        <th className="num">Giá thực tế</th>
                        {ids
                          .filter((id) => visible.includes(id))
                          .map((id) => (
                            <th className="num" key={id}>
                              {id} / Sai số
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {scored.map((p) => (
                        <tr key={p.date}>
                          {scored.some((item) => item.anchorDate) && (
                            <td>{p.anchorDate ? dateLabel(p.anchorDate) : "—"}</td>
                          )}
                          <td>{dateLabel(p.date)}</td>
                          <td className="num">{number(p.actual, 2)}</td>
                          {ids
                            .filter((id) => visible.includes(id))
                            .map((id) => (
                              <td className="num" key={id}>
                                {p.values[id] == null
                                  ? "—"
                                  : `${number(p.values[id]!, 2)} / ${
                                      p.values[id]! - p.actual >= 0 ? "+" : ""
                                    }${number(p.values[id]! - p.actual, 2)}`}
                              </td>
                            ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
              <details className="result-details">
                <summary>
                  Chi tiết lần đánh giá
                  <ChevronDown size={16} />
                </summary>
                <div className="details-content">
                  <p>Mã lần đánh giá: {run.id}</p>
                  <p>
                    Snapshot: {run.datasetVersion} · Cùng {scored.length} ngày đích cho các mô hình.
                  </p>
                  <p>
                    {run.points.length - scored.length} phiên thiếu bị loại khỏi tập chấm chung.
                    Naive là mốc giữ nguyên giá đóng cửa gần nhất (Close phiên gốc).
                  </p>
                </div>
              </details>
            </>
          ) : busy && !runs.length ? (
            <div className="evaluation-chart">
              <Skeleton className="skeleton-chart" />
            </div>
          ) : (
            <Empty
              title="Chưa có dữ liệu biểu đồ đánh giá"
              description="Biểu đồ chỉ hiển thị khi cùng lần đánh giá có cả giá thực tế và dự báo."
            />
          )}
        </section>
      </div>
      {horizonRmseData.length >= 2 && (
        <section className="panel rmse-horizon-panel" aria-label="RMSE theo mốc phiên">
          <PanelTitle
            title="RMSE theo mốc phiên"
            description={`${instrument} · USD/troy oz · So sánh độ tăng sai số qua ${horizonRmseData.length} mốc phiên (Naive làm chuẩn cơ sở)`}
          />
          <div className="prediction-legend">
            {hasNaiveCurve && (
              <span>
                <i style={{ background: "#94a3b8" }} />
                Naive (chuẩn cơ sở)
              </span>
            )}
            {horizonModelIds.map((id) => (
              <span key={id}>
                <i style={{ background: MODEL_COLORS[id] }} />
                {id}
              </span>
            ))}
          </div>
          <div className="evaluation-chart">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={horizonRmseData}
                margin={{ top: 16, right: 16, left: 0, bottom: 8 }}
                accessibilityLayer
              >
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
                <XAxis
                  dataKey="horizonLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <YAxis
                  orientation="right"
                  domain={["auto", "auto"]}
                  width={72}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  tickFormatter={(v) => number(v)}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const rowObj = payload[0]?.payload as Record<string, unknown> | undefined;
                    const naiveVal =
                      typeof rowObj?.Naive === "number" ? (rowObj.Naive as number) : null;
                    return (
                      <div className="chart-tooltip">
                        <strong>Mốc {String(label)}</strong>
                        {payload
                          .filter((p) => p.value != null)
                          .map((p) => {
                            const key = String(p.dataKey);
                            const val = Number(p.value);
                            const delta =
                              naiveVal != null && key !== "Naive" ? val - naiveVal : null;
                            return (
                              <p key={key}>
                                <span style={{ color: p.color }}>{key}</span>:{" "}
                                {number(val, 2)} USD
                                {delta != null && (
                                  <small>
                                    {" "}
                                    ({delta >= 0 ? "+" : ""}
                                    {number(delta, 2)} so với Naive)
                                  </small>
                                )}
                              </p>
                            );
                          })}
                      </div>
                    );
                  }}
                />
                {hasNaiveCurve && (
                  <Line
                    type="linear"
                    dataKey="Naive"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3.5 }}
                    isAnimationActive={!reducedMotion}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                )}
                {horizonModelIds.map((id) => (
                  <Line
                    key={id}
                    type="linear"
                    dataKey={id}
                    stroke={MODEL_COLORS[id]}
                    strokeWidth={2}
                    dot={{ r: 3.5 }}
                    isAnimationActive={!reducedMotion}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                ))}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="panel-note">
            Đường nằm dưới Naive có RMSE tốt hơn giữ nguyên giá đóng cửa gần nhất; khi số phiên tăng,
            sai số dự báo tự nhiên mở rộng theo độ biến động tích lũy.
          </p>
        </section>
      )}
      <DatasetPanel />
      <details className="panel model-catalog">
        <summary>
          Danh mục mô hình{USE_MOCKS && <Badge color="muted">Minh họa</Badge>}
          <ChevronDown size={16} />
        </summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Mô hình</th>
                <th>Phiên bản</th>
                <th>Khả năng</th>
                <th>Trạng thái</th>
                <th className="num">Phí / lượt</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.models.map((m) => (
                <tr id={m.id} key={m.id}>
                  <td>
                    <b>{m.id}</b>
                  </td>
                  <td>{m.version}</td>
                  <td>Tối đa {m.horizon} phiên</td>
                  <td>
                    <Badge color={m.active ? "green" : "muted"}>
                      {m.active ? "Khả dụng" : "Tạm ngưng"}
                    </Badge>
                  </td>
                  <td className="num">{role === "admin" ? "0 token" : `${modelTokenCost(m.id)} token`}</td>
                  <td>
                    <Link className="text-link" to={`/du-doan?model=${m.id}`}>
                      Chọn
                      <ArrowRight size={15} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!state.models.length && <p className="panel-note">Chưa có danh mục từ backend.</p>}
        <p className="panel-note">
          Ensemble kết hợp LightGBM, LSTM và GRU. Phiên bản, khả năng và trạng thái do backend quyết
          định khi tích hợp thật.
        </p>
      </details>
    </>
  );
}
