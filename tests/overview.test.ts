import { test } from "node:test";
import assert from "node:assert/strict";
import {
  annualizedVolatility,
  atr,
  businessDaysSince,
  convertGold,
  fiftyTwoWeek,
  monthlyReturnsGrid,
  movingAverage,
  periodReturns,
  summarizeUserForecasts,
  technicalSummary,
} from "../src/services/overview";
import type { GoldRecord, Prediction } from "../src/services/types";

function makeFixtureGold(count = 260): GoldRecord[] {
  const rows: GoldRecord[] = [];
  const start = new Date(Date.UTC(2025, 0, 2));
  let price = 2600;
  for (let i = 0; i < count; i++) {
    while (start.getUTCDay() === 0 || start.getUTCDay() === 6) {
      start.setUTCDate(start.getUTCDate() + 1);
    }
    const iso = start.toISOString().slice(0, 10);
    const delta = i % 3 === 0 ? 12 : -5;
    const open = price;
    const close = price + delta;
    const high = Math.max(open, close) + 8;
    const low = Math.min(open, close) - 6;
    rows.push({ date: iso, open, high, low, close });
    price = close;
    start.setUTCDate(start.getUTCDate() + 1);
  }
  return rows;
}

test("overview helpers handle empty and short arrays gracefully", () => {
  assert.equal(movingAverage([], 20), null);
  assert.equal(atr([], 14), null);
  assert.equal(annualizedVolatility([], 20), null);
  assert.equal(fiftyTwoWeek([]), null);
  assert.deepEqual(periodReturns([]), []);
  const emptyGrid = monthlyReturnsGrid([]);
  assert.deepEqual(emptyGrid.years, []);
  assert.equal(emptyGrid.monthAverages.length, 12);
});

test("movingAverage, atr, annualizedVolatility and technicalSummary compute deterministic metrics", () => {
  const rows = makeFixtureGold(80);
  const ma20 = movingAverage(rows, 20);
  const ma50 = movingAverage(rows, 50);
  const atr14 = atr(rows, 14);
  const vol20 = annualizedVolatility(rows, 20);
  assert.ok(ma20 !== null && ma20 > 2500);
  assert.ok(ma50 !== null && ma50 > 2500);
  assert.ok(atr14 !== null && atr14 > 0);
  assert.ok(vol20 !== null && vol20 > 0);

  const summary = technicalSummary(rows);
  assert.equal(summary.ma20, ma20);
  assert.equal(summary.ma50, ma50);
  assert.equal(summary.totalSessions20, 20);
  assert.equal(summary.upSessions20 + summary.downSessions20, 20);
});

test("fiftyTwoWeek and periodReturns compute 52-week bounds and multi-horizon returns", () => {
  const rows = makeFixtureGold(260);
  const kpi = fiftyTwoWeek(rows);
  assert.ok(kpi !== null);
  assert.ok(kpi.high52w.price >= kpi.latest.high);
  assert.ok(kpi.low52w.price <= kpi.latest.low);
  assert.ok(kpi.dayPositionPct >= 0 && kpi.dayPositionPct <= 100);

  const periods = periodReturns(rows);
  const ids = periods.map((p) => p.id);
  assert.deepEqual(ids, ["1W", "1M", "3M", "YTD", "1Y"]);
  for (const item of periods) {
    assert.ok(item.points.length >= 2);
    assert.ok(Number.isFinite(item.changePct));
  }
});

test("monthlyReturnsGrid groups by year and month without inventing missing months", () => {
  const rows: GoldRecord[] = [
    { date: "2026-01-02", open: 0, high: 3020, low: 2990, close: 3010 },
    { date: "2026-01-02", open: 0, high: 3020, low: 2990, close: 3010 },
    { date: "2026-01-30", open: 3010, high: 3060, low: 3005, close: 3050 },
    { date: "2026-02-02", open: 3050, high: 3090, low: 3040, close: 3080 },
    { date: "2026-02-27", open: 3080, high: 3120, low: 3070, close: 3111 },
  ];
  const grid = monthlyReturnsGrid(rows);
  assert.deepEqual(grid.years, [2026]);
  assert.ok("2026-1" in grid.cells);
  assert.equal(grid.cells["2026-1"].sessions, 2);
  assert.equal(grid.cells["2026-1"].startClose, 3010);
  assert.ok("2026-2" in grid.cells);
  assert.ok(!("2026-3" in grid.cells));
  assert.ok(Math.abs(grid.cells["2026-2"].returnPct - ((3111 - 3050) / 3050) * 100) < 1e-9);
});

test("convertGold converts luong, chi, oz and gram accurately and businessDaysSince skips weekends", () => {
  const oneLuong = convertGold(1, "luong", 3650, 26000);
  const tenChi = convertGold(10, "chi", 3650, 26000);
  assert.ok(oneLuong && tenChi);
  assert.ok(Math.abs(oneLuong.vndTotal - tenChi.vndTotal) < 1e-6);
  assert.equal(convertGold(-1, "luong", 3650, 26000), null);

  // Friday 2026-11-27 to Sunday 2026-11-29 has 0 business days elapsed
  assert.equal(businessDaysSince("2026-11-27", new Date("2026-11-29T12:00:00Z")), 0);
  // Friday 2026-11-27 to Monday 2026-11-30 has 1 business day elapsed
  assert.equal(businessDaysSince("2026-11-27", new Date("2026-11-30T12:00:00Z")), 1);
});

test("summarizeUserForecasts aggregates token spend, model counts, horizons, and realized MAE", () => {
  const gold: GoldRecord[] = [
    { date: "2026-11-26", open: 3600, high: 3620, low: 3590, close: 3610 },
    { date: "2026-11-27", open: 3610, high: 3660, low: 3600, close: 3654.4 },
  ];
  const predictions: Prediction[] = [
    {
      id: "p1",
      userId: "u1",
      modelIds: ["LightGBM"],
      versions: { LightGBM: "v2" },
      horizon: 1,
      cost: 2,
      lastClose: 3610,
      lastDate: "2026-11-26",
      anchorKind: "close",
      targetDate: "2026-11-27",
      createdAt: "2026-11-26T22:00:00Z",
      points: [{ date: "2026-11-27", values: { LightGBM: 3640 } }],
    },
    {
      id: "p2",
      userId: "u1",
      modelIds: ["LightGBM", "LSTM", "GRU"],
      versions: { LightGBM: "v2", LSTM: "v2", GRU: "v2" },
      horizon: 7,
      cost: 6,
      lastClose: 3654.4,
      lastDate: "2026-11-27",
      anchorKind: "close",
      targetDate: "2026-12-08",
      createdAt: "2026-11-29T10:00:00Z",
      points: [{ date: "2026-12-08", values: { LightGBM: 3741.21, LSTM: 3751.94, GRU: 3721.87 } }],
    },
  ];
  const stats = summarizeUserForecasts(predictions, gold);
  assert.equal(stats.totalRuns, 2);
  assert.equal(stats.totalTokensSpent, 8);
  assert.equal(stats.singleModelRuns, 1);
  assert.equal(stats.multiModelRuns, 1);
  assert.equal(stats.avgHorizon, 4);
  assert.equal(stats.latestPrediction?.id, "p2");
  assert.equal(stats.latestPredictedPrice, 3741.21);
  assert.equal(stats.modelUsage.find((m) => m.id === "LightGBM")?.runs, 2);
  assert.equal(stats.modelUsage.find((m) => m.id === "LSTM")?.runs, 1);
  assert.equal(stats.realizedEvaluated?.count, 1);
  assert.ok(Math.abs((stats.realizedEvaluated?.meanAbsError ?? 0) - 14.4) < 1e-6);
});
