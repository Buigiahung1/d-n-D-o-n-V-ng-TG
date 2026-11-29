import { test, expect } from "@playwright/test";

const SAMPLE_GOLD = Array.from({ length: 40 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 9, 5 + i));
  const iso = d.toISOString().slice(0, 10);
  const open = 3580 + i * 2.1;
  const close = open + (i % 2 === 0 ? 8.4 : -5.2);
  const high = Math.max(open, close) + 6.5;
  const low = Math.min(open, close) - 6.0;
  return {
    date: iso,
    open: Number(open.toFixed(2)),
    high: Number(high.toFixed(2)),
    low: Number(low.toFixed(2)),
    close: Number(close.toFixed(2)),
    available_at: `${iso}T21:00:00Z`,
  };
});

const SAMPLE_MODELS = (["LightGBM", "LSTM", "GRU", "Ensemble"] as const).map((id) => ({
  id,
  version: "walkforward-v2",
  active: true,
  horizon: 7,
  supportedSessions: [1, 2, 3, 4, 5, 6, 7],
  supportedHorizons: ["sessions"],
  instruments: ["XAU/USD"],
  research: true,
  description: "Model đã train · thử nghiệm hồi cứu.",
  mae: null,
  rmse: null,
  mape: null,
  r2: null,
}));

test("candlestick chart, Candle/Line toggle, range tabs and multi-session forecast curve", async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  let apiCalled = false;
  await page.route("**/api/**", async (route) => {
    apiCalled = true;
    const url = new URL(route.request().url());
    const p = url.pathname;
    if (p === "/api/auth/csrf") {
      return route.fulfill({ json: { csrfToken: "csrf-e2e-token" } });
    }
    if (p === "/api/auth/session" || p === "/api/auth/me") {
      const account = {
        id: "admin-1",
        name: "QA Admin",
        email: "admin@example.test",
        role: "admin",
        balance: 0,
        locked: false,
      };
      return route.fulfill({
        json: p === "/api/auth/session" ? { authenticated: true, account } : account,
      });
    }
    if (p === "/api/models") {
      return route.fulfill({ json: SAMPLE_MODELS });
    }
    if (p === "/api/gold/history") {
      return route.fulfill({ json: SAMPLE_GOLD });
    }
    if (p === "/api/gold/latest-close") {
      const last = SAMPLE_GOLD.at(-1)!;
      return route.fulfill({
        json: {
          ...last,
          source: "CSV XAU/USD",
          timing_verified: false,
          dataset_version: "walkforward-v2",
        },
      });
    }
    if (p === "/api/market/spot") {
      return route.fulfill({
        json: {
          symbol: "XAU",
          currency: "USD",
          price: 3672.5,
          updatedAt: new Date().toISOString(),
        },
      });
    }
    if (p === "/api/predictions" || p === "/api/billing/orders" || p === "/api/billing/ledger") {
      return route.fulfill({ json: [] });
    }
    if (p === "/api/admin/users" || p === "/api/admin/audit") {
      return route.fulfill({ json: [] });
    }
    if (p === "/api/models/evaluation") {
      return route.fulfill({
        json: [1, 2, 3, 4, 5].map((h) => ({
          id: `eval-${h}`,
          evaluation_run_id: `eval-${h}`,
          instrument: "XAU/USD",
          unit: "USD/troy oz",
          horizon: `${h} phiên`,
          testStart: "2026-01-02",
          testEnd: "2026-11-13",
          datasetVersion: "walkforward-v2",
          demonstration: false,
          research: true,
          label: "Backtest thử nghiệm",
          modelVersions: { LightGBM: "v2", LSTM: "v2", GRU: "v2", Ensemble: "v2" },
          points: [
            {
              date: "2026-11-12",
              actual: 3650,
              values: {
                LightGBM: 3650 + h * 12,
                LSTM: 3650 + h * 18,
                GRU: 3650 + h * 15,
                Ensemble: 3650 + h * 13,
                Naive: 3650 + h * 10,
              },
            },
            {
              date: "2026-11-13",
              actual: 3660,
              values: {
                LightGBM: 3660 - h * 11,
                LSTM: 3660 - h * 16,
                GRU: 3660 - h * 14,
                Ensemble: 3660 - h * 12,
                Naive: 3660 - h * 9,
              },
            },
          ],
        })),
      });
    }
    if (p === "/api/predict" && route.request().method() === "POST") {
      const body = route.request().postDataJSON() as { modelIds: string[]; horizon: number };
      const last = SAMPLE_GOLD.at(-1)!;
      const points = Array.from({ length: body.horizon }, (_, idx) => {
        const d = new Date(Date.UTC(2026, 10, 16 + idx));
        const iso = d.toISOString().slice(0, 10);
        return {
          date: iso,
          values: Object.fromEntries(
            body.modelIds.map((m, mIdx) => [m, last.close + (idx + 1) * (6 + mIdx * 2)]),
          ),
        };
      });
      const rmseByDate = Object.fromEntries(
        points.map((pt, idx) => [
          pt.date,
          Object.fromEntries(body.modelIds.map((m) => [m, 80 + idx * 15])),
        ]),
      );
      return route.fulfill({
        json: {
          id: "pred-multi-001",
          userId: "admin-1",
          modelIds: body.modelIds,
          versions: Object.fromEntries(body.modelIds.map((m) => [m, "v2"])),
          horizon: body.horizon,
          requestedHorizon: "sessions",
          cost: 0,
          lastClose: last.close,
          lastDate: last.date,
          anchorAsOf: last.available_at,
          anchorKind: "close",
          instrument: "XAU/USD",
          pointOnly: points.length === 1,
          research: true,
          label: "Dự báo thử nghiệm từ snapshot",
          calendarAssumption: "Thứ Hai–thứ Sáu",
          targetDate: points.at(-1)!.date,
          createdAt: new Date().toISOString(),
          rmseByDate,
          bandLabel: "Dải tham khảo ±1×RMSE từ backtest 2026",
          points,
        },
      });
    }
    return route.fulfill({ status: 404, json: { code: "NOT_FOUND" } });
  });

  await page.goto("/gia-vang");
  await expect
    .poll(() => apiCalled, { timeout: 2500 })
    .toBe(true)
    .catch(() => {});
  if (!apiCalled) {
    test.skip(true, "Target server built with VITE_USE_MOCKS=true; run against production/API build");
  }

  // 1. Intraday live quote panel appears on Gold Prices (/gia-vang) with Refresh & Close button
  await expect(page.locator(".snapshot-intraday-chart")).toBeVisible();
  await expect(
    page.locator(".snapshot-intraday-chart").getByRole("button", { name: "Làm mới & cập nhật Close" }),
  ).toBeVisible();

  // Candlestick chart rendered by default & Candle/Line toggle works
  const ohlcPanel = page.locator(".snapshot-ohlc-chart");
  await expect(ohlcPanel).toBeVisible();
  await expect(ohlcPanel).toHaveAttribute("data-chart-mode", "candle");
  await expect(ohlcPanel.locator(".recharts-bar-rectangle rect").first()).toBeVisible();

  await ohlcPanel.getByRole("button", { name: "Đường (Close)", exact: true }).click();
  await expect(ohlcPanel).toHaveAttribute("data-chart-mode", "line");
  expect(await ohlcPanel.locator(".recharts-line-curve").count()).toBeGreaterThanOrEqual(1);
  await expect(ohlcPanel.locator(".recharts-area-area")).toHaveCount(1);

  await ohlcPanel.getByRole("button", { name: "Nến (OHLC)", exact: true }).click();
  await expect(ohlcPanel).toHaveAttribute("data-chart-mode", "candle");
  await ohlcPanel.getByRole("button", { name: "1T", exact: true }).click();
  await expect(ohlcPanel.locator(".recharts-bar-rectangle rect")).toHaveCount(22);

  // Intraday live quote panel is hidden on Overview (/), while expanded overview blocks are visible
  await page.goto("/");
  await expect(page.locator(".snapshot-ohlc-chart")).toBeVisible();
  await expect(page.locator(".snapshot-intraday-chart")).toHaveCount(0);
  await expect(page.locator(".session-kpi-strip")).toBeVisible();
  await expect(page.locator(".period-perf-section")).toBeVisible();
  await expect(page.locator(".overview-insights-grid")).toBeVisible();
  await expect(page.locator(".overview-heatmap-panel")).toBeVisible();
  await expect(page.locator(".overview-calc-panel")).toBeVisible();
  await expect(page.locator(".overview-freshness-panel")).toBeVisible();

  // 2. Multi-session forecast with history line, ±1xRMSE band, and Naive baseline
  await page.goto("/du-doan");
  await expect(page.locator(".forecast-run-meta")).toContainText("Ngày đích dự kiến");
  await page.getByLabel("Số phiên dự báo").selectOption("5");
  await page.getByRole("button", { name: "Chọn tất cả", exact: true }).click();
  await page.getByRole("button", { name: "Chạy dự báo", exact: true }).click();

  const resultPanel = page.locator(".prediction-result");
  await expect(resultPanel).toBeVisible();
  await expect(resultPanel.locator("tbody tr")).toHaveCount(5);
  await expect(resultPanel.locator(".forecast-secondary")).toContainText("±1×RMSE");
  // 4 model dashed lines cleanly rendered across the full forecast chart
  await expect(resultPanel.locator(".recharts-line-curve")).toHaveCount(4);

  // 3. Models page shows RMSE-by-horizon comparison chart
  await page.goto("/mo-hinh");
  await expect(page.locator(".rmse-horizon-panel")).toBeVisible();
  await expect(page.getByRole("heading", { name: "RMSE theo mốc phiên" })).toBeVisible();

  // 4. Personal Profile (/tai-khoan) displays member forecast & model usage analytics
  await page.goto("/tai-khoan");
  await expect(page.locator(".account-stats-panel")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Thống kê hoạt động dự báo & sử dụng mô hình" })).toBeVisible();

  expect(errors).toEqual([]);
  await context.close();
});
