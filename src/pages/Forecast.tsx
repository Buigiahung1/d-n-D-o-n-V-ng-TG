import { useEffect, useId, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowRight, ChartNoAxesCombined, ChevronRight, LockKeyhole } from "lucide-react";
import { useStore } from "../app/store";
import { useMarket } from "../app/market";
import { Badge, Empty, Notice, PageTitle, PanelTitle, Skeleton, Spinner, TextLink } from "../components/ui";
import { SegmentedThumb } from "../components/MotionPrimitives";
import { PredictionResult } from "../components/PredictionResult";
import { dateLabel, number, USE_MOCKS } from "../services/config";
import {
  forecastCost,
  forecastPlan,
  HORIZONS,
  modelSupports,
  modelTokenCost,
  vietnamDate,
} from "../services/forecast";
import { marketTimestamp, sourceIsStale } from "../services/market";
import { makeFuturePrediction } from "../mocks/forecast";
import type { ForecastHorizon, Instrument, ModelId, Prediction } from "../services/types";
import { api, friendlyError } from "../services/api";
export { PredictionResult };

function addBusinessDays(isoDate: string, steps: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(d.getTime())) return isoDate;
  for (let i = 0; i < steps; i++) {
    d.setUTCDate(d.getUTCDate() + 1);
    while (d.getUTCDay() === 0 || d.getUTCDay() === 6) {
      d.setUTCDate(d.getUTCDate() + 1);
    }
  }
  return d.toISOString().slice(0, 10);
}

function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem("gold-ai-forecast-draft") || "null");
  } catch {
    return null;
  }
}
export default function Forecast() {
  const { state, user, role, predict } = useStore();
  const { quote, fx, quoteError, quoteStale, fxError, fxStale } = useMarket();
  const forecastUid = useId().replace(/:/g, "");
  const [search] = useSearchParams();
  const [instrument, setInstrument] = useState<Instrument>(
    () => readDraft()?.instrument || "XAU/USD",
  );
  const [requestedHorizon, setRequestedHorizon] = useState<ForecastHorizon>(
    () => readDraft()?.requestedHorizon || "sessions",
  );
  const [sessions, setSessions] = useState(() =>
    Math.min(7, Math.max(1, Number(readDraft()?.sessions || 1))),
  );
  const [count, setCount] = useState(() => (readDraft()?.count === 3 ? 3 : 1));
  const [ids, setIds] = useState<ModelId[]>(() => {
    const query = search.get("model") as ModelId | null;
    return query && state.models.some((m) => m.id === query)
      ? [query]
      : readDraft()?.modelIds || ["LightGBM"];
  });
  const [loading, setLoading] = useState(false),
    [failure, setFailure] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Prediction | null>(null),
    [sample, setSample] = useState(false);
  const admin = role === "admin";
  const effectiveHorizon = user ? requestedHorizon : "sessions";
  const plan = forecastPlan(effectiveHorizon, user ? sessions : 1);
  const availableSessions = USE_MOCKS
    ? Array.from({ length: 7 }, (_, index) => index + 1)
    : Array.from(new Set(state.models.flatMap((model) => model.supportedSessions || []))).sort(
        (a, b) => a - b,
      );
  const eligible = state.models.filter(
    (m) => !modelSupports(m, instrument, plan.steps, effectiveHorizon, USE_MOCKS),
  );
  const cost = forecastCost(role, ids);
  const insufficient = role === "user" && !!user && user.balance < cost;
  const lastComex = [...state.gold].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const research = !USE_MOCKS && state.models.some((m) => m.research);
  const anchor =
    research && instrument === "XAU/USD" && lastComex
      ? { price: lastComex.close, date: lastComex.date, asOf: `${lastComex.date}T21:00:00Z`, kind: "close" as const }
      : instrument === "XAU/USD"
      ? quote
        ? {
            price: quote.price,
            date: vietnamDate(new Date(quote.updatedAt)),
            asOf: quote.updatedAt,
            kind: "quote" as const,
          }
        : undefined
      : lastComex
        ? {
            price: lastComex.close,
            date: lastComex.date,
            asOf: `${lastComex.date}T21:00:00Z`,
            kind: "close" as const,
          }
        : undefined;
  const anchorUnavailable =
    !anchor ||
    (!research && (sourceIsStale(anchor.asOf) ||
    (instrument === "XAU/USD" && (!!quoteError || quoteStale))));
  const selectionValid =
    ids.length > 0 &&
    (admin || ids.length === (user ? count : 1)) &&
    ids.every((id) => eligible.some((m) => m.id === id));
  useEffect(() => {
    if (availableSessions.length && !availableSessions.includes(sessions)) {
      setSessions(availableSessions[0]);
    }
  }, [availableSessions.join(","), sessions]);
  useEffect(() => {
    if (!user) {
      setIds(["LightGBM"]);
      setCount(1);
      setRequestedHorizon("sessions");
      setSessions(1);
    }
    setResult(null);
    setError("");
  }, [user?.id]);
  useEffect(() => {
    try {
      sessionStorage.setItem(
        "gold-ai-forecast-draft",
        JSON.stringify({ instrument, requestedHorizon, sessions, count, modelIds: ids }),
      );
    } catch {}
  }, [instrument, requestedHorizon, sessions, count, ids]);
  function chooseModel(id: ModelId) {
    setIds((previous) =>
      admin || count === 3
        ? previous.includes(id)
          ? previous.filter((v) => v !== id)
          : previous.length < (admin ? state.models.length : 3)
            ? [...previous, id]
            : [...previous.slice(1), id]
        : [id],
    );
  }
  function chooseCount(next: number) {
    setCount(next);
    setIds(eligible.slice(0, next).map((m) => m.id));
  }
  async function run(isSample = false) {
    if (loading || anchorUnavailable || !selectionValid) return;
    setLoading(true);
    setError("");
    setSample(isSample);
    const options = {
      instrument,
      modelIds: ids,
      horizon: plan.steps,
      requestedHorizon: effectiveHorizon,
      sessions: user ? sessions : 1,
      anchor,
      failure,
      fx: fx && !fxError && !fxStale ? { rate: fx.usdVnd, updatedAt: fx.updatedAt } : undefined,
    };
    try {
      setResult(
        isSample
          ? makeFuturePrediction("sample", options, state.models, 0)
          : await predict(options),
      );
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }
  const snapshotTargetDate =
    research && lastComex && effectiveHorizon === "sessions"
      ? addBusinessDays(lastComex.date, plan.steps)
      : null;
  return (
    <>
      <PageTitle
        title="Dự báo tương lai"
        description="Chọn chuỗi giá, mốc dự báo và mô hình."
        action={<TextLink to="/huong-dan#du-bao">Hướng dẫn dự báo</TextLink>}
      />
      <div className="forecast-run-meta">
        <span>
          Ngày chạy <b>{dateLabel(plan.runDate)}</b>
        </span>
        <span>
          {research ? (
            snapshotTargetDate ? (
              <>
                Ngày đích dự kiến <b>{dateLabel(snapshotTargetDate)}</b>{" "}
                <small style={{ color: "var(--muted)" }}>
                  (từ Close {dateLabel(lastComex!.date)})
                </small>
              </>
            ) : (
              "Mốc lịch chưa có lịch giao dịch kiểm định"
            )
          ) : (
            <>
              Ngày đích dự kiến <b>{dateLabel(plan.targetDate)}</b>
            </>
          )}
        </span>
        {USE_MOCKS && <Badge color="muted">Minh họa · Chưa kết nối model thật</Badge>}
        {research && (
          <Badge color="muted">
            Thử nghiệm từ snapshot ·{" "}
            {availableSessions.length > 1
              ? `${availableSessions[0]}–${availableSessions[availableSessions.length - 1]} phiên`
              : `${availableSessions[0] ?? 1} phiên`}{" "}
            · Chưa vượt Naive
          </Badge>
        )}
      </div>
      <div className="forecast-layout">
        <section className="panel forecast-form">
          <PanelTitle title="Thiết lập dự báo" />
          <div className="form-section">
            <label className="field-label" htmlFor="series">
              1. Chuỗi giá
            </label>
            <select
              id="series"
              value={instrument}
              onChange={(e) => {
                setInstrument(e.target.value as Instrument);
                setResult(null);
              }}
            >
              <option value="XAU/USD">Vàng giao ngay · XAU/USD</option>
              <option value="GC=F">Vàng kỳ hạn COMEX · GC=F</option>
            </select>
            <p className="field-hint">
              {anchor
                ? `Giá gốc · ${anchor.kind === "quote" ? "Báo giá" : "Close phiên"} ${marketTimestamp(anchor.asOf)}`
                : "Chưa có giá gốc từ nguồn"}
            </p>
            {anchorUnavailable && (
              <p className="error-text field-hint">
                {instrument === "GC=F"
                  ? "Dữ liệu COMEX lịch sử đã cũ, không dùng chạy dự báo mới."
                  : "Chờ báo giá hợp lệ trước khi chạy."}
              </p>
            )}
          </div>
          <div className="form-section">
            <div className="field-label">2. Mốc dự báo</div>
            <div className="horizon-options">
              {HORIZONS.map((item) => {
                const nextPlan = forecastPlan(item.id, sessions);
                const supported =
                  !!user &&
                  state.models.some(
                    (m) => !modelSupports(m, instrument, nextPlan.steps, item.id, USE_MOCKS),
                  );
                return (
                  <button
                    key={item.id}
                    disabled={!user}
                    aria-pressed={effectiveHorizon === item.id}
                    className={effectiveHorizon === item.id ? "selected" : ""}
                    onClick={() => setRequestedHorizon(item.id)}
                    title={
                      !user
                        ? "Guest chỉ được thử 1 phiên"
                        : !supported
                          ? `Chưa có artifact kiểm định cho ${item.label}`
                          : undefined
                    }
                  >
                    {effectiveHorizon === item.id && (
                      <SegmentedThumb layoutId={`forecast-horizon-${forecastUid}`} />
                    )}
                    {item.label}
                  </button>
                );
              })}
            </div>
            <label className="field-label sessions-label">
              <input
                type="radio"
                checked={effectiveHorizon === "sessions"}
                onChange={() => setRequestedHorizon("sessions")}
              />
              Theo số phiên
            </label>
            <select
              id="horizon"
              aria-label="Số phiên dự báo"
              value={user ? sessions : 1}
              disabled={!user || effectiveHorizon !== "sessions"}
              onChange={(e) => setSessions(Number(e.target.value))}
            >
              {(availableSessions.length ? availableSessions : [1, 5]).map((sessionCount) => (
                <option value={sessionCount} key={sessionCount}>
                  {sessionCount} phiên giao dịch
                </option>
              ))}
            </select>
            <p className="field-hint">
              {!user
                ? "Guest: 1 phiên · 1 lượt thành công/ngày."
                : availableSessions.length
                  ? `Backend đã kiểm định: ${availableSessions.join(" và ")} phiên; các mốc khác chưa sẵn sàng.`
                  : "Đang tải danh mục model từ backend…"}
            </p>
            {user && effectiveHorizon !== "sessions" && (
              <p className="field-hint">
                {state.models.some((m) => !modelSupports(m, instrument, plan.steps, effectiveHorizon, USE_MOCKS))
                  ? "Mốc này đã chọn được nhưng chưa có artifact kiểm định tương ứng nên chưa thể chạy."
                  : "Mốc này đã sẵn sàng."}
              </p>
            )}
          </div>
          <div className="form-section">
            <div className="field-label">
              3. Mô hình{" "}
              {admin && (
                <button className="text-link" onClick={() => setIds(eligible.map((m) => m.id))}>
                  Chọn tất cả
                </button>
              )}
            </div>
            {user && !admin && (
              <div className="segmented">
                <button
                  aria-pressed={count === 1}
                  className={count === 1 ? "selected" : ""}
                  onClick={() => chooseCount(1)}
                >
                  {count === 1 && <SegmentedThumb layoutId={`forecast-count-${forecastUid}`} />}
                  1 mô hình · {count === 1 ? cost : 2} token
                </button>
                <button
                  aria-pressed={count === 3}
                  className={count === 3 ? "selected" : ""}
                  onClick={() => chooseCount(3)}
                >
                  {count === 3 && <SegmentedThumb layoutId={`forecast-count-${forecastUid}`} />}
                  3 mô hình · {count === 3 ? cost : 6} token
                </button>
              </div>
            )}
            <div className="model-choices">
              {state.models.map((model) => {
                const reason =
                  !user && model.id !== "LightGBM"
                    ? "Đăng nhập để sử dụng"
                    : modelSupports(model, instrument, plan.steps, effectiveHorizon, USE_MOCKS);
                return (
                  <label
                    className={`model-choice ${ids.includes(model.id) ? "selected" : ""} ${reason ? "choice-disabled" : ""}`}
                    key={model.id}
                  >
                    <input
                      type={admin || count === 3 ? "checkbox" : "radio"}
                      name="forecast-model"
                      checked={ids.includes(model.id)}
                      disabled={!!reason}
                      onChange={() => chooseModel(model.id)}
                    />
                    <span>
                      <b>{model.id}</b>
                      {reason ? (
                        <small>{reason}</small>
                      ) : user && !admin ? (
                        <small>{modelTokenCost(model.id)} token</small>
                      ) : null}
                    </span>
                    {reason && <LockKeyhole size={14} />}
                  </label>
                );
              })}
            </div>
            {!state.models.length && <p className="field-hint">Chưa có danh mục mô hình từ API.</p>}
          </div>
          <div className="forecast-submit">
            <div className="run-cost">
              <span>Chi phí lượt chạy</span>
              <strong>{cost} token</strong>
            </div>
            {admin ? (
              <p className="field-hint">Admin · Miễn phí, không giới hạn lượt.</p>
            ) : user ? (
              <p className="field-hint">
                Số dư: {user.balance} token
                {insufficient
                  ? ` · Thiếu ${cost - user.balance} token`
                  : ` · Còn lại ${user.balance - cost}`}
              </p>
            ) : (
              <p className="field-hint">Thử LightGBM miễn phí.</p>
            )}
            {error && (
              <Notice tone="error">
                {error}
                {!user && (
                  <Link className="inline-link" to="/dang-nhap?redirect=/du-doan">
                    {" "}
                    Đăng nhập
                  </Link>
                )}
              </Notice>
            )}
            {insufficient ? (
              <Link className="button button-gold full-width" to="/token?return=/du-doan">
                Nạp token
                <ArrowRight size={16} />
              </Link>
            ) : (
              <button
                className="button button-gold full-width"
                onClick={() => run()}
                disabled={loading || anchorUnavailable || !selectionValid}
              >
                {loading && <Spinner />}
                {loading
                  ? "Đang xử lý…"
                  : error.includes("Đang kiểm tra")
                    ? "Kiểm tra lượt trước"
                    : "Chạy dự báo"}
                {!loading && <ArrowRight size={16} />}
              </button>
            )}
            <p className="secure-note">
              {admin
                ? "Không trừ token cho tài khoản Admin."
                : "Chỉ trừ token khi toàn bộ lượt hoàn thành."}
            </p>
            {USE_MOCKS && ids.length > 1 && (
              <details className="demo-options">
                <summary>Tùy chọn kiểm thử demo</summary>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={failure}
                    onChange={(e) => setFailure(e.target.checked)}
                  />
                  Giả lập một mô hình lỗi (không trừ phí)
                </label>
              </details>
            )}
          </div>
        </section>
        <div className="forecast-output">
          {result ? (
            <PredictionResult key={result.id} prediction={result} sample={sample} />
          ) : (
            <section className="panel forecast-placeholder">
              <Empty
                title="Chưa có kết quả dự báo"
                description="Thiết lập bên trái, sau đó chọn Chạy dự báo."
                action={
                  USE_MOCKS ? (
                    <button
                      className="button button-outline"
                      disabled={anchorUnavailable || !selectionValid || loading}
                      onClick={() => run(true)}
                    >
                      Xem kết quả mẫu
                    </button>
                  ) : undefined
                }
              />
              <p className="panel-note">
                Không có dải dự báo đã kiểm định nên chưa thể đưa ra tín hiệu tham khảo.
              </p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export function PredictionHistory() {
  const { state, user } = useStore();
  const historyUid = useId().replace(/:/g, "");
  const [filter, setFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "settled" | "pending">("all");
  const [horizonFilter, setHorizonFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"latest" | "earliest">("latest");
  const [query, setQuery] = useState("");
  const closeByDate = new Map(state.gold.map((r) => [r.date, r.close]));
  const userRecords = state.predictions.filter((p) => p.userId === user?.id);
  const availableHorizons = Array.from(new Set(userRecords.map((p) => p.horizon))).sort(
    (a, b) => a - b,
  );
  const hasActiveFilters =
    filter !== "all" || statusFilter !== "all" || horizonFilter !== "all" || query.trim() !== "";
  const records = [...userRecords]
    .filter((p) => {
      const targetPt = p.points.at(-1);
      const tDate = p.targetDate || targetPt?.date;
      const canCompare = p.anchorKind === "close" || !p.instrument;
      const hasActual = Boolean(tDate && canCompare && closeByDate.has(tDate));
      return (
        (filter === "all" || p.modelIds.includes(filter as ModelId)) &&
        (horizonFilter === "all" || String(p.horizon) === horizonFilter) &&
        (statusFilter === "all" || (statusFilter === "settled" ? hasActual : !hasActual)) &&
        (!query.trim() || p.id.toLowerCase().includes(query.trim().toLowerCase()))
      );
    })
    .sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === "latest" ? -diff : diff;
    });
  return (
    <>
      <PageTitle
        eyebrow="GÓC NHÌN ĐÃ LƯU"
        title="Lịch sử dự báo"
        description="Xem lại từng phân tích và đối chiếu sai số khi phiên đích đã khép lại."
        action={
          <Link className="button button-gold" to="/du-doan">
            <ChartNoAxesCombined size={16} />
            Tạo dự báo mới
          </Link>
        }
      />
      <section className="panel">
        <PanelTitle
          title="Các lượt dự báo"
          description={
            hasActiveFilters
              ? `Hiển thị ${records.length} / ${userRecords.length} lượt dự báo của ${user?.name}`
              : `${records.length} lượt dự báo của ${user?.name}`
          }
        >
          {userRecords.length > 1 && (
            <div className="segmented" role="group" aria-label="Sắp xếp lịch sử dự báo">
              <button
                type="button"
                aria-pressed={sortOrder === "latest"}
                className={sortOrder === "latest" ? "selected" : ""}
                onClick={() => setSortOrder("latest")}
              >
                {sortOrder === "latest" && (
                  <SegmentedThumb layoutId={`history-sort-${historyUid}`} />
                )}
                Mới nhất
              </button>
              <button
                type="button"
                aria-pressed={sortOrder === "earliest"}
                className={sortOrder === "earliest" ? "selected" : ""}
                onClick={() => setSortOrder("earliest")}
              >
                {sortOrder === "earliest" && (
                  <SegmentedThumb layoutId={`history-sort-${historyUid}`} />
                )}
                Cũ nhất
              </button>
            </div>
          )}
        </PanelTitle>
        <div className="table-filters">
          <input
            placeholder="Tìm theo mã dự báo…"
            aria-label="Tìm theo mã dự báo"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Lọc mô hình"
          >
            <option value="all">Tất cả mô hình</option>
            {state.models.map((m) => (
              <option key={m.id}>{m.id}</option>
            ))}
          </select>
          <select
            value={horizonFilter}
            onChange={(e) => setHorizonFilter(e.target.value)}
            aria-label="Lọc số phiên"
          >
            <option value="all">Tất cả số phiên</option>
            {availableHorizons.map((h) => (
              <option key={h} value={String(h)}>
                {h} phiên
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "settled" | "pending")}
            aria-label="Lọc trạng thái đối chiếu"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="settled">Đã có Close</option>
            <option value="pending">Chưa có Close</option>
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                setFilter("all");
                setHorizonFilter("all");
                setStatusFilter("all");
                setQuery("");
              }}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
        {records.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Mã dự báo</th>
                  <th>Thời gian</th>
                  <th>Mô hình</th>
                  <th className="num">Số phiên</th>
                  <th>Ngày đích</th>
                  <th className="num">Dự báo</th>
                  <th className="num">Thực tế</th>
                  <th className="num">Sai số</th>
                  <th className="num">Token</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {records.map((p) => {
                  const targetPt = p.points.at(-1);
                  const tDate = p.targetDate || targetPt?.date;
                  const primary = p.modelIds[0];
                  const predVal = primary ? targetPt?.values[primary] : undefined;
                  const canCompare = p.anchorKind === "close" || !p.instrument;
                  const actualVal =
                    tDate && canCompare ? closeByDate.get(tDate) : undefined;
                  const diff =
                    actualVal != null && predVal != null ? predVal - actualVal : undefined;
                  return (
                    <tr key={p.id}>
                      <td className="text-strong">{p.id}</td>
                      <td>{new Date(p.createdAt).toLocaleString("vi-VN")}</td>
                      <td>{p.modelIds.join(", ")}</td>
                      <td className="num">{p.horizon}</td>
                      <td>{tDate ? dateLabel(tDate) : "—"}</td>
                      <td className="num">
                        {predVal != null ? number(predVal, 2) : "—"}
                      </td>
                      <td className="num">
                        {actualVal != null ? (
                          number(actualVal, 2)
                        ) : (
                          <span style={{ color: "var(--muted)" }}>Chưa có Close</span>
                        )}
                      </td>
                      <td
                        className={`num ${diff == null ? "" : Math.abs(diff) < 1e-6 ? "" : diff > 0 ? "positive" : "error-text"}`.trim()}
                      >
                        {diff != null
                          ? `${diff >= 0 ? "+" : ""}${number(diff, 2)} (${number((Math.abs(diff) / actualVal!) * 100, 2)}%)`
                          : "—"}
                      </td>
                      <td className="num">{p.cost ? `−${p.cost}` : "0"}</td>
                      <td>
                        <Link className="text-link" to={`/lich-su-du-doan/${p.id}`}>
                          Xem lại
                          <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Chưa có dự báo nào"
            description="Kết quả dự báo thành công của bạn sẽ được lưu ở đây."
            action={
              <Link className="button button-outline" to="/du-doan">
                Tạo góc nhìn đầu tiên
                <ArrowRight size={15} />
              </Link>
            }
          />
        )}
      </section>
    </>
  );
}
export function PredictionDetail() {
  const { id } = useParams();
  const { state, user } = useStore();
  const [remote, setRemote] = useState<Prediction | null>(null);
  const [fetching, setFetching] = useState(!USE_MOCKS && !!id);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!USE_MOCKS && id) {
      setFetching(true);
      api
        .get<Prediction>(`/predictions/${encodeURIComponent(id)}`)
        .then(setRemote)
        .catch((e) => setError(friendlyError(e)))
        .finally(() => setFetching(false));
    }
  }, [id]);
  const prediction =
    state.predictions.find((p) => p.id === id && p.userId === user?.id) ||
    (remote?.userId === user?.id ? remote : null);
  return (
    <>
      <PageTitle
        title="Chi tiết dự báo"
        description={`Mã lượt: ${id}`}
        action={<TextLink to="/lich-su-du-doan">Về lịch sử</TextLink>}
      />
      {error && <Notice tone="error">{error}</Notice>}
      {prediction ? (
        <PredictionResult prediction={prediction} />
      ) : fetching ? (
        <section className="panel" style={{ padding: 24 }}>
          <Skeleton className="skeleton-chart" style={{ height: 320 }} />
        </section>
      ) : (
        <Empty
          title="Không tìm thấy dự báo"
          description="Dự báo không tồn tại hoặc không thuộc tài khoản của bạn."
        />
      )}
    </>
  );
}
