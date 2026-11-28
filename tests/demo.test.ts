import { test } from "node:test";
import assert from "node:assert/strict";
import { completeOrder, completePrediction, validateTopup } from "../src/mocks/adapter";
import { initialState, makePrediction } from "../src/mocks/data";
import { MODEL_COST, TOKEN_PRICE, toVnd } from "../src/services/config";
import type { DemoState, OrderStatus } from "../src/services/types";

function withOrder(amount = 20000, method: "bank" | "momo" = "bank"): DemoState {
  const state = initialState();
  return {
    ...state,
    currentId: "demo-user",
    orders: [
      {
        id: "order-1",
        userId: "demo-user",
        amount,
        tokens: amount / TOKEN_PRICE,
        method,
        status: "pending",
        createdAt: "2025-06-18T09:00:00Z",
      },
    ],
  };
}
const balance = (s: DemoState) => s.accounts.find((a) => a.id === "demo-user")!.balance;

test("20,000 VND bank topup gives 4 tokens; one model costs 2", () => {
  const paid = completeOrder(withOrder(), "order-1", "demo-user", "paid");
  assert.equal(balance(paid), 4);
  const prediction = makePrediction(
    "demo-user",
    ["LightGBM"],
    1,
    paid.gold,
    MODEL_COST,
    paid.models,
  );
  const done = completePrediction(paid, prediction, "2025-06-18");
  assert.equal(balance(done), 2);
  assert.equal(done.predictions.length, 1);
  assert.deepEqual(
    done.transactions.map((t) => t.delta),
    [-2, 4],
  );
  assert.equal(completePrediction(done, prediction, "2025-06-18"), done);
});
test("100,000 VND MoMo from 0 gives 20; three distinct models leave 14", () => {
  const paid = completeOrder(withOrder(100000, "momo"), "order-1", "demo-user", "paid");
  const result = makePrediction(
    "demo-user",
    ["LightGBM", "LSTM", "GRU"],
    7,
    paid.gold,
    6,
    paid.models,
  );
  assert.equal(balance(paid), 20);
  assert.equal(balance(completePrediction(paid, result, "2025-06-18")), 14);
  assert.equal(result.points.length, 7);
});
test("replaying paid order, including after JSON persistence, never double credits", () => {
  const paid = completeOrder(withOrder(), "order-1", "demo-user", "paid");
  const restored = JSON.parse(JSON.stringify(paid));
  const replayed = completeOrder(restored, "order-1", "demo-user", "paid");
  assert.equal(balance(replayed), 4);
  assert.equal(replayed.transactions.length, 1);
  assert.equal(completeOrder(replayed, "order-1", "demo-user", "failed"), replayed);
});
test("pending, failed, cancelled and expired orders do not credit", () => {
  for (const status of ["pending", "failed", "cancelled", "expired"] as OrderStatus[]) {
    const result = completeOrder(withOrder(), "order-1", "demo-user", status);
    assert.equal(balance(result), 0);
    assert.equal(result.transactions.length, 0);
    if (status !== "pending")
      assert.equal(completeOrder(result, "order-1", "demo-user", "paid"), result);
  }
});
test("order cannot be completed by a different demo account", () => {
  const state = withOrder();
  assert.equal(completeOrder(state, "order-1", "demo-admin", "paid"), state);
});
test("minimum, integer and increment topup validation", () => {
  for (const amount of [0, 19999, 21000, 20000.5, -20000, Infinity, NaN])
    assert.throws(() => validateTopup(amount));
  for (const amount of [20000, 25000, 50000, 100000, 200000])
    assert.doesNotThrow(() => validateTopup(amount));
});
test("4 tokens cannot buy a 6-token run; no partial debit or result", () => {
  const paid = completeOrder(withOrder(), "order-1", "demo-user", "paid");
  const result = makePrediction(
    "demo-user",
    ["LightGBM", "LSTM", "GRU"],
    3,
    paid.gold,
    6,
    paid.models,
  );
  assert.throws(() => completePrediction(paid, result, "2025-06-18"), /thiếu 2 token/);
  assert.equal(balance(paid), 4);
  assert.equal(paid.predictions.length, 0);
  assert.equal(paid.transactions.length, 1);
});
test("guest uses one daily successful run, has no wallet debit or personal history", () => {
  const state = initialState();
  const result = makePrediction("guest", ["LightGBM"], 1, state.gold, 0, state.models);
  const done = completePrediction(state, result, "2025-06-18");
  assert.equal(done.guestDay, "2025-06-18");
  assert.equal(done.predictions.length, 0);
  assert.equal(done.transactions.length, 0);
  assert.throws(() => completePrediction(done, result, "2025-06-18"), /hết lượt/);
  assert.doesNotThrow(() => completePrediction(done, result, "2025-06-19"));
});
test("inactive model at completion leaves balance unchanged", () => {
  const paid = completeOrder(withOrder(100000), "order-1", "demo-user", "paid");
  const result = makePrediction(
    "demo-user",
    ["LightGBM", "LSTM", "GRU"],
    3,
    paid.gold,
    6,
    paid.models,
  );
  paid.models.find((m) => m.id === "LSTM")!.active = false;
  assert.throws(() => completePrediction(paid, result, "2025-06-18"), /thay đổi trạng thái/);
  assert.equal(balance(paid), 20);
});
test("forecast dates skip weekend/holiday; shuffled input preserves latest date-price pairing", () => {
  const state = initialState();
  const reverse = [...state.gold].reverse();
  const result = makePrediction("guest", ["LightGBM"], 3, reverse, 0, state.models);
  assert.equal(result.lastDate, "2025-06-18");
  assert.equal(result.lastClose, 3412.5);
  assert.deepEqual(
    result.points.map((p) => p.date),
    ["2025-06-20", "2025-06-23", "2025-06-24"],
  );
  assert.equal(result.points[0].values.LightGBM, 3423.5);
  assert.ok(Math.abs(toVnd(3412.5) - (3412.5 * 26100 * 37.5) / 31.1034768) < 0.01);
});
test("four serving choices; Ensemble components are not duplicate model versions", () => {
  const { models } = initialState();
  assert.deepEqual(
    models.map((m) => m.id),
    ["LightGBM", "LSTM", "GRU", "Ensemble"],
  );
  assert.ok(models.every((m) => m.horizon === 7 && m.active));
});
