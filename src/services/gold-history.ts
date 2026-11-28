export const GOLD_HISTORY_URL =
  "https://raw.githubusercontent.com/datasets/gold-prices/main/data/monthly.csv";
export const GOLD_HISTORY_SOURCE_URL = "https://datahub.io/core/gold-prices";
export const GOLD_HISTORY_ORIGINAL_SOURCE =
  "https://www.worldbank.org/en/research/commodity-markets";
export const HISTORY_REFRESH_MS = 60 * 60 * 1000;
export interface HistoricalGoldPoint {
  month: string;
  price: number | null;
}
export interface GoldChartPoint {
  month: string;
  average: number | null;
  spot: number | null;
}

export function parseGoldHistory(csv: string): HistoricalGoldPoint[] {
  const rows = csv
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (rows.shift()?.trim() !== "Date,Price") throw new Error("Định dạng lịch sử giá không hợp lệ.");
  const points = new Map<string, number | null>();
  for (const line of rows) {
    if (!line.trim()) continue;
    const fields = line.trim().split(",");
    if (fields.length !== 2 || !/^\d{4}-(0[1-9]|1[0-2])$/.test(fields[0]))
      throw new Error("Ngày trong nguồn lịch sử không hợp lệ.");
    // Before 1960 the source repeats annual observations, not true monthly observations.
    if (fields[0] < "1960-01") continue;
    const missing = ["", "NA", "null", "."].includes(fields[1]);
    const value = missing ? null : Number(fields[1]);
    if (value !== null && (!Number.isFinite(value) || value <= 0))
      throw new Error("Giá trong nguồn lịch sử không hợp lệ.");
    if (points.has(fields[0])) throw new Error("Nguồn lịch sử có kỳ dữ liệu trùng.");
    points.set(fields[0], value);
  }
  const sorted = [...points]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, price]) => ({ month, price }));
  if (sorted.filter((point) => point.price !== null).length < 2)
    throw new Error("Chưa đủ dữ liệu lịch sử hợp lệ.");
  return sorted;
}
export async function fetchGoldHistory(signal: AbortSignal, fetcher = fetch) {
  const response = await fetcher(GOLD_HISTORY_URL, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-cache",
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  });
  if (!response.ok) throw new Error("Nguồn lịch sử tạm thời không phản hồi.");
  return parseGoldHistory(await response.text());
}
export function monthLabel(month: string) {
  return `${month.slice(5, 7)}/${month.slice(0, 4)}`;
}
export function makeGoldChartData(
  history: HistoricalGoldPoint[],
  months: number,
  quote: { price: number; updatedAt: string } | null,
): GoldChartPoint[] {
  if (!history.length) return [];
  const normalized = [...history].sort((a, b) => a.month.localeCompare(b.month));
  const spotMonth = quote?.updatedAt.slice(0, 7);
  const lastMonth =
    spotMonth && spotMonth > normalized.at(-1)!.month ? spotMonth : normalized.at(-1)!.month;
  const start = new Date(`${lastMonth}-01T00:00:00Z`);
  start.setUTCMonth(start.getUTCMonth() - months + 1);
  const startMonth = start.toISOString().slice(0, 7);
  const values = new Map(normalized.map((p) => [p.month, p.price]));
  const result: GoldChartPoint[] = [];
  const cursor = new Date(`${startMonth}-01T00:00:00Z`);
  while (cursor.toISOString().slice(0, 7) <= lastMonth) {
    const month = cursor.toISOString().slice(0, 7);
    result.push({
      month,
      average: values.get(month) ?? null,
      spot: quote && month === spotMonth ? quote.price : null,
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return result;
}
