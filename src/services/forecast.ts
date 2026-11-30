import type { ForecastHorizon, GoldModel, Instrument, ModelId, Role } from "./types";

export const HORIZONS: { id: ForecastHorizon; label: string }[] = [
  { id: "week", label: "1 tuần" },
  { id: "month", label: "1 tháng" },
  { id: "quarter", label: "3 tháng" },
  { id: "year", label: "1 năm" },
];
export function vietnamDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
const utcDate = (day: string) => new Date(`${day}T12:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);
function addMonths(day: string, months: number) {
  const date = utcDate(day),
    original = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(original, end));
  return iso(date);
}
export function isDemoSession(day: string) {
  return ![0, 6].includes(utcDate(day).getUTCDay());
}
export function nextDemoSession(day: string) {
  const date = utcDate(day);
  do {
    date.setUTCDate(date.getUTCDate() + 1);
  } while (!isDemoSession(iso(date)));
  return iso(date);
}
// Weekdays only for the explicitly labeled demo, never a production trading calendar.
export function forecastPlan(horizon: ForecastHorizon, sessions: number, now = new Date()) {
  const runDate = vietnamDate(now);
  let calendarTargetDate = runDate;
  if (horizon === "sessions") {
    for (let i = 0; i < sessions; i++) calendarTargetDate = nextDemoSession(calendarTargetDate);
  } else if (horizon === "week") {
    const date = utcDate(runDate);
    date.setUTCDate(date.getUTCDate() + 7);
    calendarTargetDate = iso(date);
  } else
    calendarTargetDate = addMonths(
      runDate,
      horizon === "month" ? 1 : horizon === "quarter" ? 3 : 12,
    );
  let targetDate = calendarTargetDate;
  while (!isDemoSession(targetDate)) targetDate = nextDemoSession(targetDate);
  let day = runDate;
  const dates: string[] = [];
  while (day < targetDate) {
    day = nextDemoSession(day);
    dates.push(day);
  }
  return { runDate, calendarTargetDate, targetDate, steps: dates.length, dates };
}
export const MODEL_TOKEN_COST: Record<ModelId, number> = {
  LightGBM: 2,
  LSTM: 2,
  GRU: 2,
  Ensemble: 5,
};
export function modelTokenCost(modelId: ModelId) {
  return MODEL_TOKEN_COST[modelId] ?? 2;
}
export function forecastCost(role: Role, selection: number | ModelId[]) {
  if (role !== "user") return 0;
  if (Array.isArray(selection)) {
    return selection.reduce((total, id) => total + modelTokenCost(id), 0);
  }
  return selection * 2;
}
export function modelSupports(
  model: GoldModel,
  instrument: Instrument,
  steps: number,
  horizon: ForecastHorizon,
  mock: boolean,
) {
  const instruments = model.instruments || (mock ? ["XAU/USD", "GC=F"] : ["GC=F"]);
  if (!instruments.includes(instrument)) return `Chưa có phiên bản cho ${instrument}`;
  if (!model.active) return model.description || "Mô hình đang tạm ngưng";
  if (horizon === "sessions" && model.supportedSessions && !model.supportedSessions.includes(steps))
    return `Chỉ có artifact cho ${model.supportedSessions.join(" / ")} phiên`;
  if (
    steps > model.horizon ||
    (horizon !== "sessions" &&
      model.supportedHorizons &&
      !model.supportedHorizons.includes(horizon))
  )
    return `Chỉ hỗ trợ tối đa ${model.horizon} phiên`;
  return "";
}
