import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fetchGoldHistory,
  makeGoldChartData,
  parseGoldHistory,
} from "../src/services/gold-history";

test("history is sorted by whole month-price records and excludes repeated annual data before 1960", () => {
  const rows = parseGoldHistory(
    "Date,Price\n1959-01,35\n2026-10,4105\n2026-08,4411\n2026-09,4319\n",
  );
  assert.deepEqual(rows, [
    { month: "2026-08", price: 4411 },
    { month: "2026-09", price: 4319 },
    { month: "2026-10", price: 4105 },
  ]);
});
test("invalid schemas, duplicate periods and invalid prices are not turned into chart values", () => {
  for (const csv of [
    "foo,bar\n2026-10,1",
    "Date,Price\n2026-13,4105\n2026-09,4300",
    "Date,Price\n2026-10,-1\n2026-09,4300",
    "Date,Price\n2026-10,4105\n2026-10,4200",
  ])
    assert.throws(() => parseGoldHistory(csv));
});
test("missing historical months stay gaps and a live quote never overwrites the monthly average", () => {
  const rows = [
    { month: "2026-08", price: 4411 },
    { month: "2026-10", price: 4105 },
  ];
  const data = makeGoldChartData(rows, 4, { price: 3650, updatedAt: "2026-11-28T10:00:00Z" });
  assert.deepEqual(
    data.map((p) => [p.month, p.average, p.spot]),
    [
      ["2026-08", 4411, null],
      ["2026-09", null, null],
      ["2026-10", 4105, null],
      ["2026-11", null, 3650],
    ],
  );
  const sameMonth = makeGoldChartData(rows, 1, { price: 4000, updatedAt: "2026-10-30T10:00:00Z" });
  assert.equal(sameMonth[0].average, 4105);
  assert.equal(sameMonth[0].spot, 4000);
});
test("changing range slices real observations rather than generating fluctuations", () => {
  const rows = parseGoldHistory(
    "Date,Price\n2025-11,4087\n2026-08,4411\n2026-09,4319\n2026-10,4105\n",
  );
  const small = makeGoldChartData(rows, 3, null),
    large = makeGoldChartData(rows, 12, null);
  assert.equal(small.length, 3);
  assert.equal(large.length, 12);
  assert.deepEqual(small, large.slice(-3));
});
test("public history uses no credentials and network errors never return demo prices", async () => {
  const fakeFetch: typeof fetch = async (_url, options) => {
    assert.equal(options?.credentials, "omit");
    return new Response("Date,Price\n2026-09,4319\n2026-10,4105\n");
  };
  assert.equal((await fetchGoldHistory(new AbortController().signal, fakeFetch)).length, 2);
  await assert.rejects(
    fetchGoldHistory(
      new AbortController().signal,
      async () => new Response("error", { status: 503 }),
    ),
  );
});
