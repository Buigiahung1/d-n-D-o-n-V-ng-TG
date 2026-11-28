import { test } from "node:test";
import assert from "node:assert/strict";
import {
  appendObservation,
  convertSpot,
  fetchExchangeRate,
  fetchSpotQuote,
  FX_QUOTE_URL,
  GOLD_QUOTE_URL,
  MARKET_REFRESH_MS,
  marketTimestamp,
  parseExchangeRate,
  parseSpotQuote,
  sourceIsStale,
} from "../src/services/market";

const quote = { symbol: "XAU", currency: "USD", price: 3653.98, updatedAt: "2026-11-28T09:36:51Z" };
const fx = {
  result: "success",
  base_code: "USD",
  rates: { USD: 1, VND: 26030 },
  time_last_update_unix: 1795824151,
  time_next_update_unix: 1795911501,
};
test("spot price keeps the provider timestamp and is not assigned the browser's current day", () => {
  assert.deepEqual(parseSpotQuote(quote), {
    symbol: "XAU/USD",
    price: 3653.98,
    updatedAt: "2026-11-28T09:36:51.000Z",
  });
});
test("reject missing, invalid, nonpositive, wrong-metal or wrong-currency quotes", () => {
  for (const value of [
    null,
    [],
    {},
    { ...quote, price: NaN },
    { ...quote, price: 0 },
    { ...quote, price: "3653.98" },
    { ...quote, symbol: "XAG" },
    { ...quote, currency: "EUR" },
    { ...quote, updatedAt: undefined },
    { ...quote, updatedAt: "today" },
  ]) {
    assert.throws(() => parseSpotQuote(value));
  }
});
test("the user-provided example converts to 95.11 million/oz and 114.67 million/luong", () => {
  const conversion = convertSpot(3653.98, 26030);
  assert.equal(conversion.vndPerOunce, 95113099.4);
  assert.equal(Math.round(conversion.vndPerOunce / 10000) / 100, 95.11);
  assert.equal(Math.round(conversion.vndPerLuong / 10000) / 100, 114.67);
  assert.ok(Math.abs(conversion.vndPerLuong / conversion.vndPerOunce - 37.5 / 31.1034768) < 1e-12);
  assert.notEqual(convertSpot(3653.98, 25839.82).vndPerLuong, conversion.vndPerLuong);
});
test("FX validation keeps the source's daily update schedule", () => {
  const rate = parseExchangeRate(fx);
  assert.equal(rate.usdVnd, 26030);
  assert.equal(Date.parse(rate.updatedAt), fx.time_last_update_unix * 1000);
  assert.equal(Date.parse(rate.nextUpdateAt), fx.time_next_update_unix * 1000);
  for (const value of [
    { ...fx, result: "error" },
    { ...fx, base_code: "EUR" },
    { ...fx, rates: { VND: -1 } },
    { ...fx, time_next_update_unix: 1 },
  ])
    assert.throws(() => parseExchangeRate(value));
});
test("stale, invalid and future-dated data is not presented as fresh", () => {
  const timestamp = "2026-11-28T09:36:51Z",
    now = Date.parse(timestamp);
  assert.equal(sourceIsStale(timestamp, now + 60_000), false);
  assert.equal(sourceIsStale(timestamp, now + 37 * 3600000), true);
  assert.equal(sourceIsStale(timestamp, now - 6 * 60_000), true);
  assert.equal(sourceIsStale("invalid", now), true);
});
test("observations do not duplicate timestamps, accept delayed responses or invent historical prices", () => {
  const normalized = parseSpotQuote(quote);
  const first = appendObservation([], normalized);
  assert.equal(first.length, 1);
  assert.equal(appendObservation(first, normalized), first);
  assert.equal(
    appendObservation(first, { ...normalized, updatedAt: "2025-06-18T12:00:00Z" }),
    first,
  );
  const next = appendObservation(first, {
    ...normalized,
    price: 3654,
    updatedAt: "2026-11-28T09:37:51Z",
  });
  assert.equal(next.length, 2);
  assert.equal(next[1].price, 3654);
});
test("time display uses Vietnam timezone and preserves the actual source day", () => {
  assert.match(marketTimestamp("2026-11-27T18:00:00Z"), /28\/11\/2026/);
  assert.match(marketTimestamp(quote.updatedAt), /16:36:51.*ICT/);
});
test("public feeds are fetched without credentials and are validated before use", async () => {
  const urls: string[] = [];
  const fakeFetch: typeof fetch = async (input, options) => {
    urls.push(String(input));
    assert.equal(options?.credentials, "omit");
    assert.equal(options?.cache, "no-store");
    return new Response(JSON.stringify(String(input) === GOLD_QUOTE_URL ? quote : fx), {
      status: 200,
    });
  };
  const signal = new AbortController().signal;
  assert.equal((await fetchSpotQuote(signal, fakeFetch)).price, quote.price);
  assert.equal((await fetchExchangeRate(signal, fakeFetch)).usdVnd, 26030);
  assert.deepEqual(urls, [GOLD_QUOTE_URL, FX_QUOTE_URL]);
  assert.equal(MARKET_REFRESH_MS, 60_000);
});
test("network, HTTP and malformed-response errors never fall back to a hardcoded price", async () => {
  const signal = new AbortController().signal;
  await assert.rejects(
    fetchSpotQuote(signal, async () => {
      throw new Error("offline");
    }),
  );
  await assert.rejects(
    fetchSpotQuote(signal, async () => new Response("unavailable", { status: 503 })),
  );
  await assert.rejects(
    fetchSpotQuote(signal, async () => new Response(JSON.stringify({ price: 3412.5 }))),
  );
});
