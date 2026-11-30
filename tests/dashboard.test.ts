import { test } from "node:test";
import assert from "node:assert/strict";
import { forecastCost, forecastPlan, vietnamDate, modelSupports } from "../src/services/forecast";
import { makeFuturePrediction } from "../src/mocks/forecast";
import { initialState } from "../src/mocks/data";
import { completePrediction } from "../src/mocks/adapter";
import { demoEvaluationRuns, evaluationStats } from "../src/mocks/evaluation-runs";
import type { ForecastHorizon, ForecastOptions, ModelId } from "../src/services/types";

test("backend session catalog permits only separately trained horizons", () => {
  const model = { ...initialState().models[0], active: true, horizon: 5,
    instruments: ["XAU/USD" as const], supportedSessions: [1, 5], supportedHorizons: ["sessions" as const] };
  assert.equal(modelSupports(model, "XAU/USD", 1, "sessions", false), "");
  assert.equal(modelSupports(model, "XAU/USD", 5, "sessions", false), "");
  assert.ok(modelSupports(model, "XAU/USD", 2, "sessions", false));
  assert.ok(modelSupports(model, "XAU/USD", 5, "week", false));
  assert.ok(modelSupports(model, "XAU/USD", 30, "month", false));
});

test("calendar horizons are based on run date, with explicit calendar and demo session targets", () => {
  const now = new Date("2026-11-28T09:00:00Z");
  const expected = {
    week: "2026-12-05",
    month: "2026-12-28",
    quarter: "2027-02-28",
    year: "2027-11-28",
  };
  for (const [horizon, date] of Object.entries(expected)) {
    const plan = forecastPlan(horizon as ForecastHorizon, 1, now);
    assert.equal(plan.calendarTargetDate, date);
    assert.ok(plan.targetDate > plan.runDate);
    assert.ok(plan.dates.every((d) => d > plan.runDate));
  }
  assert.equal(forecastPlan("week", 1, now).targetDate, "2026-12-07");
});
test("month-end, leap-day and Vietnam midnight rollover do not use a fixed application date", () => {
  assert.equal(
    forecastPlan("month", 1, new Date("2027-01-31T03:00:00Z")).calendarTargetDate,
    "2027-02-28",
  );
  assert.equal(
    forecastPlan("year", 1, new Date("2024-02-29T03:00:00Z")).calendarTargetDate,
    "2025-02-28",
  );
  assert.equal(vietnamDate(new Date("2026-11-28T16:59:59Z")), "2026-11-28");
  assert.equal(vietnamDate(new Date("2026-11-28T17:00:01Z")), "2026-11-29");
});
test("Admin has zero cost; user single/three model costs reflect Ensemble=5", () => {
  for (const n of [1, 2, 3, 4]) assert.equal(forecastCost("admin", n), 0);
  assert.equal(forecastCost("admin", ["Ensemble"]), 0);
  assert.equal(forecastCost("user", 1), 2);
  assert.equal(forecastCost("user", 3), 6);
  assert.equal(forecastCost("user", ["LightGBM"]), 2);
  assert.equal(forecastCost("user", ["Ensemble"]), 5);
  assert.equal(forecastCost("user", ["LightGBM", "LSTM", "Ensemble"]), 9);
  assert.equal(forecastCost("guest", 1), 0);
  assert.equal(forecastCost("guest", ["Ensemble"]), 0);
});
test("Admin with zero balance can complete repeated four-model runs without debit ledger entries", () => {
  let state = initialState();
  const now = new Date("2026-11-28T09:00:00Z");
  const options: ForecastOptions = {
    instrument: "XAU/USD",
    horizon: 1,
    modelIds: ["LightGBM", "LSTM", "GRU", "Ensemble"],
    anchor: { price: 3650, date: "2026-11-28", asOf: now.toISOString(), kind: "quote" },
    requestedHorizon: "sessions",
    sessions: 1,
  };
  for (let i = 0; i < 3; i++) {
    const result = makeFuturePrediction("demo-admin", options, state.models, 0, now);
    state = completePrediction(state, result, "2026-11-28");
  }
  assert.equal(state.accounts.find((a) => a.id === "demo-admin")!.balance, 0);
  assert.equal(state.transactions.length, 0);
  assert.equal(state.predictions.length, 3);
});
test("future demo uses the selected quote instrument, keeps its anchor timestamp and never borrows COMEX history", () => {
  const state = initialState(),
    now = new Date("2026-11-28T09:00:00Z");
  const result = makeFuturePrediction(
    "guest",
    {
      instrument: "XAU/USD",
      horizon: 1,
      sessions: 1,
      modelIds: ["LightGBM"],
      anchor: { price: 3650, date: "2026-11-28", asOf: now.toISOString(), kind: "quote" },
    },
    state.models,
    0,
    now,
  );
  assert.equal(result.lastClose, 3650);
  assert.equal(result.instrument, "XAU/USD");
  assert.equal(result.lastDate, "2026-11-28");
  assert.deepEqual(
    result.points.map((p) => p.date),
    ["2026-11-30"],
  );
  assert.equal(result.demonstration, true);
});
test("a calendar target is a single point, not an invented daily curve", () => {
  const state = initialState(),
    now = new Date("2026-11-28T09:00:00Z");
  const result = makeFuturePrediction(
    "demo-admin",
    {
      instrument: "XAU/USD",
      requestedHorizon: "week",
      horizon: 6,
      modelIds: ["LightGBM"],
      anchor: { price: 3650, date: "2026-11-28", asOf: now.toISOString(), kind: "quote" },
    },
    state.models,
    0,
    now,
  );
  assert.equal(result.pointOnly, true);
  assert.equal(result.points.length, 1);
  assert.equal(result.points[0].date, result.targetDate);
});
test("a missing current anchor cannot be replaced with a fixed demo price", () => {
  const state = initialState();
  assert.throws(
    () =>
      makeFuturePrediction(
        "guest",
        { instrument: "XAU/USD", horizon: 1, modelIds: ["LightGBM"] },
        state.models,
        0,
      ),
    /giá gốc/,
  );
});
test("evaluation periods retain their actual metadata and share one run for both metrics and chart points", () => {
  const state = initialState();
  const runs = demoEvaluationRuns(state.gold, state.models);
  assert.equal(runs.length, 2);
  assert.ok(runs.every((r) => r.instrument === "GC=F" && r.demonstration));
  assert.notEqual(runs[0].id, runs[1].id);
  for (const run of runs) {
    assert.equal(run.testStart, run.points[0].date);
    assert.equal(run.testEnd, run.points.at(-1)!.date);
    for (const id of Object.keys(run.modelVersions) as ModelId[])
      assert.equal(evaluationStats(run, id)!.n, run.points.length);
  }
  assert.notEqual(
    evaluationStats(runs[0], "LightGBM")!.rmse,
    evaluationStats(runs[1], "LightGBM")!.rmse,
  );
  assert.equal(runs.filter((r) => r.instrument === "XAU/USD").length, 0);
});
test("evaluation run identity changes with the underlying snapshot, not the wall clock", () => {
  const state = initialState();
  const first = demoEvaluationRuns(state.gold, state.models);
  assert.deepEqual(demoEvaluationRuns(state.gold, state.models), first);
  const changed = state.gold.map((r) =>
    r.date === "2025-04-02" ? { ...r, close: r.close + 1 } : r,
  );
  assert.notEqual(demoEvaluationRuns(changed, state.models)[0].id, first[0].id);
});
