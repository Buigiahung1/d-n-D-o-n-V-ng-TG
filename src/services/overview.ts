import { FX_RATE, toVnd } from "./config";
import type { GoldRecord, ModelId, Prediction } from "./types";

export interface UserForecastStats {
  totalRuns: number;
  totalTokensSpent: number;
  singleModelRuns: number;
  multiModelRuns: number;
  avgHorizon: number;
  latestPrediction: Prediction | null;
  latestTargetDate: string | null;
  latestPredictedPrice: number | null;
  latestRealizedPrice: number | null;
  mostUsedHorizon: { horizon: number; count: number } | null;
  modelUsage: { id: ModelId; runs: number; sharePct: number }[];
  horizonDistribution: { horizon: number; count: number }[];
  realizedEvaluated: { count: number; meanAbsError: number } | null;
}

export interface SessionKpiSummary {
  latest: GoldRecord;
  previous: GoldRecord | null;
  dayLow: number;
  dayHigh: number;
  dayPositionPct: number;
  high52w: { price: number; date: string; fromCurrentPct: number };
  low52w: { price: number; date: string; fromCurrentPct: number };
}

export interface PeriodPerformanceItem {
  id: "1W" | "1M" | "3M" | "YTD" | "1Y";
  label: string;
  startDate: string;
  endDate: string;
  startPrice: number;
  endPrice: number;
  changeUsd: number;
  changePct: number;
  points: number[];
}

export interface TechnicalSummary {
  latestDate: string | null;
  ma20: number | null;
  ma50: number | null;
  vsMa20Pct: number | null;
  vsMa50Pct: number | null;
  atr14: number | null;
  annualizedVol20Pct: number | null;
  upSessions20: number;
  downSessions20: number;
  totalSessions20: number;
}

export interface MonthlyReturnCell {
  year: number;
  month: number; // 1..12
  startClose: number;
  endClose: number;
  returnPct: number;
  sessions: number;
}

export interface MonthlyReturnsGrid {
  years: number[];
  cells: Record<string, MonthlyReturnCell>; // key: `${year}-${month}`
  monthAverages: (number | null)[]; // index 0..11 for month 1..12
}

export type GoldUnit = "luong" | "chi" | "oz" | "gram";

const TROY_OUNCE_GRAMS = 31.1034768;
const LUONG_GRAMS = 37.5;
const GRAMS_PER_UNIT: Record<GoldUnit, number> = {
  luong: LUONG_GRAMS,
  chi: 3.75,
  oz: TROY_OUNCE_GRAMS,
  gram: 1,
};

const ROLLING_PERIODS: { id: Exclude<PeriodPerformanceItem["id"], "YTD">; label: string; sessions: number }[] = [
  { id: "1W", label: "1 tuần", sessions: 6 },
  { id: "1M", label: "1 tháng", sessions: 23 },
  { id: "3M", label: "3 tháng", sessions: 67 },
  { id: "1Y", label: "1 năm", sessions: 253 },
];

function sortedValidGold(records: GoldRecord[]): GoldRecord[] {
  const byDate = new Map<string, GoldRecord>();
  for (const r of records) {
    if (
      r &&
      typeof r.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
      Number.isFinite(r.open) &&
      Number.isFinite(r.high) &&
      Number.isFinite(r.low) &&
      Number.isFinite(r.close) &&
      r.close > 0 &&
      r.high >= r.low
    ) {
      byDate.set(r.date, r);
    }
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function movingAverageSorted(rows: GoldRecord[], period: number): number | null {
  if (!Number.isInteger(period) || period < 1 || rows.length < period) return null;
  let sum = 0;
  for (let i = rows.length - period; i < rows.length; i++) sum += rows[i].close;
  return sum / period;
}

function atrSorted(rows: GoldRecord[], period: number): number | null {
  if (!Number.isInteger(period) || period < 1 || rows.length < period + 1) return null;
  let sumTr = 0;
  for (let i = rows.length - period; i < rows.length; i++) {
    const cur = rows[i];
    const prevClose = rows[i - 1].close;
    sumTr += Math.max(cur.high - cur.low, Math.abs(cur.high - prevClose), Math.abs(cur.low - prevClose));
  }
  return sumTr / period;
}

function annualizedVolSorted(rows: GoldRecord[], period: number): number | null {
  if (!Number.isInteger(period) || period < 2 || rows.length < period + 1) return null;
  const returns: number[] = [];
  for (let i = rows.length - period; i < rows.length; i++) {
    const prevClose = rows[i - 1].close;
    if (prevClose <= 0) return null;
    returns.push(rows[i].close / prevClose - 1);
  }
  const mean = returns.reduce((acc, r) => acc + r, 0) / returns.length;
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / Math.max(returns.length - 1, 1);
  return Math.sqrt(variance) * Math.sqrt(252) * 100;
}

function pctFromBase(current: number, base: number | null): number | null {
  return base != null && base > 0 ? ((current - base) / base) * 100 : null;
}

/** Simple moving average of Close over the trailing `period` valid sessions. */
export function movingAverage(records: GoldRecord[], period: number): number | null {
  return movingAverageSorted(sortedValidGold(records), period);
}

/** Average True Range (ATR) over the trailing `period` valid sessions. */
export function atr(records: GoldRecord[], period = 14): number | null {
  return atrSorted(sortedValidGold(records), period);
}

/** Sample standard deviation of daily returns annualized (sqrt(252)) in percent. */
export function annualizedVolatility(records: GoldRecord[], period = 20): number | null {
  return annualizedVolSorted(sortedValidGold(records), period);
}

/** Latest session range and 52-week (252-session) high/low bounds vs reference price. */
export function fiftyTwoWeek(
  records: GoldRecord[],
  referencePrice?: number,
): SessionKpiSummary | null {
  const rows = sortedValidGold(records);
  if (!rows.length) return null;
  const latest = rows.at(-1)!;
  const previous = rows.length >= 2 ? rows.at(-2)! : null;
  const current =
    typeof referencePrice === "number" && Number.isFinite(referencePrice) && referencePrice > 0
      ? referencePrice
      : latest.close;

  const span = Math.max(latest.high - latest.low, 0);
  const rawPos = span > 0 ? ((latest.close - latest.low) / span) * 100 : 50;
  const dayPositionPct = Math.min(100, Math.max(0, rawPos));

  const window52w = rows.slice(-252);
  let highRow = window52w[0];
  let lowRow = window52w[0];
  for (const r of window52w) {
    if (r.high > highRow.high) highRow = r;
    if (r.low < lowRow.low) lowRow = r;
  }

  return {
    latest,
    previous,
    dayLow: latest.low,
    dayHigh: latest.high,
    dayPositionPct,
    high52w: {
      price: highRow.high,
      date: highRow.date,
      fromCurrentPct: pctFromBase(current, highRow.high) ?? 0,
    },
    low52w: {
      price: lowRow.low,
      date: lowRow.date,
      fromCurrentPct: pctFromBase(current, lowRow.low) ?? 0,
    },
  };
}

/** Horizon price changes and downsampled sparkline points for 1W, 1M, 3M, YTD, and 1Y. */
export function periodReturns(records: GoldRecord[]): PeriodPerformanceItem[] {
  const rows = sortedValidGold(records);
  if (rows.length < 2) return [];
  const latestYear = rows.at(-1)!.date.slice(0, 4);

  const prevYearLast = [...rows].reverse().find((r) => r.date.slice(0, 4) < latestYear);
  const ytdRows = rows.filter((r) => r.date.slice(0, 4) === latestYear);
  const ytdSlice = prevYearLast ? [prevYearLast, ...ytdRows] : ytdRows;

  const slices: { id: PeriodPerformanceItem["id"]; label: string; slice: GoldRecord[] }[] = [
    ...ROLLING_PERIODS.slice(0, 3).map((s) => ({ id: s.id, label: s.label, slice: rows.slice(-s.sessions) })),
    { id: "YTD", label: `YTD ${latestYear}`, slice: ytdSlice },
    { id: "1Y", label: ROLLING_PERIODS[3].label, slice: rows.slice(-ROLLING_PERIODS[3].sessions) },
  ];

  const items: PeriodPerformanceItem[] = [];
  for (const { id, label, slice } of slices) {
    if (slice.length < 2) continue;
    const first = slice[0];
    const end = slice.at(-1)!;
    if (first.close <= 0) continue;
    const changeUsd = end.close - first.close;
    const step = Math.max(1, Math.floor(slice.length / 24));
    const points = slice
      .filter((_, idx) => idx % step === 0 || idx === slice.length - 1)
      .map((r) => r.close);

    items.push({
      id,
      label,
      startDate: first.date,
      endDate: end.date,
      startPrice: first.close,
      endPrice: end.close,
      changeUsd,
      changePct: (changeUsd / first.close) * 100,
      points,
    });
  }
  return items;
}

/** Technical indicators computed in a single validated pass over the OHLC history. */
export function technicalSummary(records: GoldRecord[]): TechnicalSummary {
  const rows = sortedValidGold(records);
  const latest = rows.at(-1);
  const ma20 = movingAverageSorted(rows, 20);
  const ma50 = movingAverageSorted(rows, 50);
  const atr14 = atrSorted(rows, 14);
  const annualizedVol20Pct = annualizedVolSorted(rows, 20);

  let upSessions20 = 0;
  let downSessions20 = 0;
  let totalSessions20 = 0;
  if (rows.length >= 2) {
    const startIdx = Math.max(1, rows.length - 20);
    for (let i = startIdx; i < rows.length; i++) {
      totalSessions20++;
      if (rows[i].close > rows[i - 1].close) upSessions20++;
      else if (rows[i].close < rows[i - 1].close) downSessions20++;
    }
  }

  return {
    latestDate: latest?.date ?? null,
    ma20,
    ma50,
    vsMa20Pct: latest ? pctFromBase(latest.close, ma20) : null,
    vsMa50Pct: latest ? pctFromBase(latest.close, ma50) : null,
    atr14,
    annualizedVol20Pct,
    upSessions20,
    downSessions20,
    totalSessions20,
  };
}

/** Year-by-month return matrix and multi-year seasonal averages from end-of-month Closes. */
export function monthlyReturnsGrid(records: GoldRecord[]): MonthlyReturnsGrid {
  const rows = sortedValidGold(records);
  if (!rows.length) return { years: [], cells: {}, monthAverages: Array(12).fill(null) };

  const byYearMonth = new Map<string, GoldRecord[]>();
  const yearsSet = new Set<number>();

  for (const r of rows) {
    const year = Number(r.date.slice(0, 4));
    const month = Number(r.date.slice(5, 7));
    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) continue;
    yearsSet.add(year);
    const key = `${year}-${month}`;
    const list = byYearMonth.get(key);
    if (list) list.push(r);
    else byYearMonth.set(key, [r]);
  }

  const years = [...yearsSet].sort((a, b) => a - b);
  const cells: Record<string, MonthlyReturnCell> = {};
  const monthBuckets: number[][] = Array.from({ length: 12 }, () => []);

  let prevMonthClose: number | null = null;
  for (const year of years) {
    for (let month = 1; month <= 12; month++) {
      const key = `${year}-${month}`;
      const mRows = byYearMonth.get(key);
      if (!mRows?.length) continue;
      const fallbackStart = mRows[0].open > 0 ? mRows[0].open : mRows[0].close;
      const startClose = prevMonthClose ?? fallbackStart;
      const endClose = mRows.at(-1)!.close;
      prevMonthClose = endClose;
      if (startClose <= 0) continue;
      const returnPct = ((endClose - startClose) / startClose) * 100;
      cells[key] = {
        year,
        month,
        startClose,
        endClose,
        returnPct,
        sessions: mRows.length,
      };
      monthBuckets[month - 1].push(returnPct);
    }
  }

  const monthAverages = monthBuckets.map((bucket) =>
    bucket.length ? bucket.reduce((acc, v) => acc + v, 0) / bucket.length : null,
  );

  return { years, cells, monthAverages };
}

/** Convert a gold quantity between luong, chi, troy oz, and gram into USD and VND. */
export function convertGold(
  amount: number,
  unit: GoldUnit,
  spotUsdPerOz: number,
  usdVnd = FX_RATE,
): { ounces: number; grams: number; luong: number; usdTotal: number; vndTotal: number } | null {
  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    !Number.isFinite(spotUsdPerOz) ||
    spotUsdPerOz <= 0 ||
    !Number.isFinite(usdVnd) ||
    usdVnd <= 0
  ) {
    return null;
  }
  const grams = amount * GRAMS_PER_UNIT[unit];
  const ounces = grams / TROY_OUNCE_GRAMS;
  const luong = grams / LUONG_GRAMS;
  return {
    ounces,
    grams,
    luong,
    usdTotal: ounces * spotUsdPerOz,
    vndTotal: luong * toVnd(spotUsdPerOz, usdVnd),
  };
}

/** Count weekday (Mon-Fri) business days elapsed between an ISO date and `now`. */
export function businessDaysSince(isoDate: string, now = new Date()): number {
  const start = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(start.getTime())) return 0;
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (end <= start) return 0;
  let count = 0;
  const cur = new Date(start);
  while (cur < end) {
    cur.setUTCDate(cur.getUTCDate() + 1);
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

const ALL_MODELS: ModelId[] = ["LightGBM", "LSTM", "GRU", "Ensemble"];

/** Aggregate personal forecast history, token spend, model usage, and realized accuracy. */
export function summarizeUserForecasts(
  predictions: Prediction[],
  gold: GoldRecord[],
): UserForecastStats {
  const sorted = [...predictions].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const totalRuns = sorted.length;
  const closeByDate = new Map<string, number>();
  for (const row of gold) {
    if (Number.isFinite(row.close) && row.close > 0) closeByDate.set(row.date, row.close);
  }

  let totalTokensSpent = 0;
  let singleModelRuns = 0;
  let multiModelRuns = 0;
  let horizonSum = 0;
  const modelCounts: Record<ModelId, number> = {
    LightGBM: 0,
    LSTM: 0,
    GRU: 0,
    Ensemble: 0,
  };
  const horizonMap = new Map<number, number>();
  let realizedCount = 0;
  let realizedAbsErrSum = 0;

  for (const p of sorted) {
    totalTokensSpent += p.cost || 0;
    if (p.modelIds.length <= 1) singleModelRuns++;
    else multiModelRuns++;
    horizonSum += p.horizon || 0;
    horizonMap.set(p.horizon, (horizonMap.get(p.horizon) ?? 0) + 1);

    for (const id of p.modelIds) {
      if (id in modelCounts) modelCounts[id]++;
    }

    const targetPt = p.points.at(-1);
    const tDate = p.targetDate || targetPt?.date;
    const primary = p.modelIds[0];
    const predVal = primary ? targetPt?.values[primary] : undefined;
    const canCompare = p.anchorKind === "close" || !p.instrument;
    const actual = tDate && canCompare ? closeByDate.get(tDate) : undefined;
    if (actual != null && predVal != null && Number.isFinite(predVal)) {
      realizedCount++;
      realizedAbsErrSum += Math.abs(predVal - actual);
    }
  }

  const horizonDistribution = [...horizonMap.entries()]
    .map(([horizon, count]) => ({ horizon, count }))
    .sort((a, b) => a.horizon - b.horizon);

  const mostUsedHorizon = horizonDistribution.length
    ? [...horizonDistribution].sort((a, b) => b.count - a.count || a.horizon - b.horizon)[0]
    : null;

  const modelUsage = ALL_MODELS.map((id) => ({
    id,
    runs: modelCounts[id],
    sharePct: totalRuns > 0 ? (modelCounts[id] / totalRuns) * 100 : 0,
  })).sort((a, b) => b.runs - a.runs);

  const latestPrediction = sorted[0] ?? null;
  const latestTargetPt = latestPrediction?.points.at(-1);
  const latestTargetDate = latestPrediction
    ? latestPrediction.targetDate || latestTargetPt?.date || null
    : null;
  const latestPrimary = latestPrediction?.modelIds[0];
  const latestPredictedPrice =
    latestPrimary && latestTargetPt ? (latestTargetPt.values[latestPrimary] ?? null) : null;
  const latestRealizedPrice =
    latestTargetDate &&
    latestPrediction &&
    (latestPrediction.anchorKind === "close" || !latestPrediction.instrument)
      ? (closeByDate.get(latestTargetDate) ?? null)
      : null;

  return {
    totalRuns,
    totalTokensSpent,
    singleModelRuns,
    multiModelRuns,
    avgHorizon: totalRuns > 0 ? horizonSum / totalRuns : 0,
    latestPrediction,
    latestTargetDate,
    latestPredictedPrice,
    latestRealizedPrice,
    mostUsedHorizon,
    modelUsage,
    horizonDistribution,
    realizedEvaluated:
      realizedCount > 0
        ? { count: realizedCount, meanAbsError: realizedAbsErrSum / realizedCount }
        : null,
  };
}
