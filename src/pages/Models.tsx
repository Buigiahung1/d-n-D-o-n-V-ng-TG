import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronDown, RefreshCw } from "lucide-react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "../app/store";
import { Badge, Empty, Notice, PageTitle, PanelTitle } from "../components/ui";
import { API_BASE_URL, dateLabel, number, USE_MOCKS } from "../services/config";
import { api } from "../services/api";
import { DatasetPanel } from "../components/DatasetPanel";
import { demoEvaluationRuns, evaluationStats } from "../mocks/evaluation-runs";
import { MODEL_COLORS } from "../mocks/data";
import type { EvaluationRun, Instrument, ModelId } from "../services/types";

export default function Models() {
  const { state, role } = useStore();
  const [instrument, setInstrument] = useState<Instrument>("XAU/USD");
  const [horizon, setHorizon] = useState("1 phiên");
  const [runId, setRunId] = useState("");
  const [remote, setRemote] = useState<EvaluationRun[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const [visible, setVisible] = useState<ModelId[]>(["LightGBM"]);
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
      setError((e as Error).message);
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
  const chartData = scored.map((p) => ({ date: p.date, actual: p.actual, ...p.values }));
  const metadata = run
    ? `${run.demonstration ? "Minh họa · " : ""}${run.instrument} · ${run.unit} · Dự báo ${run.horizon} · Test: ${dateLabel(run.testStart)}–${dateLabel(run.testEnd)}`
    : `${instrument} · USD/troy oz · Dự báo ${horizon}`;
  const rowIds: (ModelId | "Naive")[] = [
    ...ids,
    ...(run && scored.some((p) => p.values.Naive != null) ? ["Naive" as const] : []),
  ];
  function chooseInstrument(value: Instrument) {
    setInstrument(value);
    setRunId("");
  }
  return (
    <>
      <PageTitle
        title="So sánh mô hình"
        description="Kiểm tra mô hình trên dữ liệu quá khứ."
        action={
          <Link to="/du-doan" className="button button-gold">
            Tạo dự báo
            <ArrowRight size={16} />
          </Link>
        }
      />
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
            {["1 phiên", "5 phiên", "1 tuần", "1 tháng", "3 tháng", "1 năm"].map((value) => (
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
      <DatasetPanel />
      {run?.research && <Notice>{run.label} · 2026 đã được sử dụng trong thử nghiệm trước; cần giai đoạn mới để đánh giá độc lập.</Notice>}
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
                    return (
                      <tr key={id}>
                        <td>
                          <b>{id}</b>
                          <small className="table-version">
                            {id === "Naive" ? "Giữ nguyên Close gần nhất" : run.modelVersions[id]}
                          </small>
                        </td>
                        <td className="num">{metrics ? number(metrics.mae, 2) : "—"}</td>
                        <td className="num text-strong">
                          {metrics ? number(metrics.rmse, 2) : "—"}
                        </td>
                        {more && (
                          <>
                            <td className="num">{metrics ? number(metrics.mse, 2) : "—"}</td>
                            <td className="num">{metrics ? `${number(metrics.mape, 2)}%` : "—"}</td>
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
        />
        {run && scored.length ? (
          <>
            <div className="prediction-legend">
              <span>
                <i style={{ background: "var(--text)" }} />
                Giá thực tế{run.demonstration ? " minh họa" : ""}
              </span>
              {ids.map((id) => (
                <button
                  key={id}
                  aria-pressed={visible.includes(id)}
                  className={visible.includes(id) ? "" : "legend-disabled"}
                  onClick={() =>
                    setVisible((previous) =>
                      previous.includes(id) ? previous.filter((v) => v !== id) : [...previous, id],
                    )
                  }
                >
                  <i style={{ background: MODEL_COLORS[id] }} />
                  {id}
                </button>
              ))}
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
                    content={({ active, payload, label }) =>
                      active && payload?.length ? (
                        <div className="chart-tooltip">
                          <strong>{dateLabel(String(label))}</strong>
                          {payload
                            .filter((p) => p.value != null)
                            .map((p) => (
                              <p key={String(p.dataKey)}>
                                <span style={{ color: p.color }}>
                                  {p.dataKey === "actual" ? "Thực tế" : String(p.dataKey)}
                                </span>
                                : {number(Number(p.value), 2)} USD
                                {p.dataKey !== "actual" && (
                                  <small>
                                    {" "}
                                    · Sai số {number(Number(p.value) - Number(p.payload.actual), 2)}
                                  </small>
                                )}
                              </p>
                            ))}
                        </div>
                      ) : null
                    }
                  />
                  <Line
                    dataKey="actual"
                    type="linear"
                    stroke="var(--text)"
                    strokeWidth={1.8}
                    dot={false}
                    isAnimationActive={false}
                  />
                  {ids
                    .filter((id) => visible.includes(id))
                    .map((id) => (
                      <Line
                        key={id}
                        dataKey={id}
                        type="linear"
                        stroke={MODEL_COLORS[id]}
                        strokeWidth={1.8}
                        strokeDasharray="6 4"
                        dot={false}
                        connectNulls={false}
                        isAnimationActive={false}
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
                        <td>{dateLabel(p.date)}</td>
                        <td className="num">{number(p.actual, 2)}</td>
                        {ids
                          .filter((id) => visible.includes(id))
                          .map((id) => (
                            <td className="num" key={id}>
                              {p.values[id] == null
                                ? "—"
                                : `${number(p.values[id]!, 2)} / ${number(p.values[id]! - p.actual, 2)}`}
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
                  {run.points.length - scored.length} phiên thiếu bị loại khỏi tập chấm chung. Naive
                  là mốc giữ nguyên giá đóng cửa gần nhất.
                </p>
              </div>
            </details>
          </>
        ) : (
          <Empty
            title="Chưa có dữ liệu biểu đồ đánh giá"
            description="Biểu đồ chỉ hiển thị khi cùng lần đánh giá có cả giá thực tế và dự báo."
          />
        )}
      </section>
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
                  <td className="num">{role === "admin" ? "0 token" : "2 token"}</td>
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
