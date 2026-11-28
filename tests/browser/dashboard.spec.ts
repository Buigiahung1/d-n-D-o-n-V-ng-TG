import { test, expect, type Page } from "@playwright/test";

async function layout(page: Page) {
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
    font: parseFloat(getComputedStyle(document.body).fontSize),
  }));
  expect(sizes.content).toBeLessThanOrEqual(sizes.width + 1);
  expect(sizes.font).toBeGreaterThanOrEqual(14);
}
for (const width of [390, 768, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${width}px · ${theme} · prices, forecast, evaluation, Admin and payment`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width, height: 960 },
        colorScheme: theme,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator(".quote-primary strong")).not.toHaveText("—");
      await expect(page.getByRole("heading", { name: "Vàng giao ngay · XAU/USD" })).toBeVisible();
      await expect(page.locator(".quote-board-header .button-gold")).toBeVisible();
      await layout(page);
      await page.locator(".quote-board-header .button-gold").click();
      await expect(page.getByRole("heading", { name: "Dự báo tương lai" })).toBeVisible();
      if (width <= 1100) await page.getByRole("button", { name: "Mở điều hướng" }).click();
      await page.locator("#demo-role").selectOption("admin");
      if (width <= 1100) await page.getByRole("button", { name: "Đóng menu", exact: true }).click();
      await expect(page.locator(".admin-free-label")).toContainText("Dự báo miễn phí");
      await page.getByRole("button", { name: "1 tuần", exact: true }).click();
      await page.getByRole("button", { name: "Chọn tất cả", exact: true }).click();
      await expect(page.locator(".run-cost strong")).toHaveText("0 token");
      await page.getByRole("button", { name: "Chạy dự báo", exact: true }).click();
      await expect(page.locator(".prediction-result")).toBeVisible();
      await expect(page.locator(".prediction-result .badge")).toHaveText("Minh họa");
      await expect(page.locator(".result-context")).toContainText("Ngày đích");
      await expect(page.locator(".forecast-secondary")).toContainText("Chưa đủ cơ sở");
      await layout(page);
      await page.goto("/mo-hinh");
      await expect(page.locator(".evaluation-table")).toContainText("Chưa có kết quả đánh giá");
      await page.locator("#evaluation-instrument").selectOption("GC=F");
      const firstId = await page.locator(".evaluation-table").getAttribute("data-evaluation-run");
      const firstMetrics = await page.locator(".evaluation-table tbody").innerText();
      const nextId = await page.locator("#evaluation-period option").nth(1).getAttribute("value");
      await page.locator("#evaluation-period").selectOption(nextId!);
      await expect(page.locator(".evaluation-table")).not.toHaveAttribute(
        "data-evaluation-run",
        firstId!,
      );
      await expect(page.locator(".evaluation-history")).toHaveAttribute(
        "data-evaluation-run",
        nextId!,
      );
      expect(await page.locator(".evaluation-table tbody").innerText()).not.toBe(firstMetrics);
      await page.locator(".evaluation-history .chart-data > summary").focus();
      await page.keyboard.press("Enter");
      await expect(page.locator(".evaluation-history .chart-data table")).toBeVisible();
      await layout(page);
      await page.goto("/admin/users");
      await page
        .getByRole("button", { name: /^Thao tác/ })
        .first()
        .click();
      await expect(page.getByRole("menu")).toBeVisible();
      await page.getByRole("menuitem", { name: "Sửa tài khoản", exact: true }).click();
      await expect(page.locator("dialog")).toBeVisible();
      await layout(page);
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog")).toHaveCount(0);
      await page.goto("/token");
      await page.locator(".topup-package").filter({ hasText: "20.000đ" }).click();
      await expect(page.locator(".order-summary")).toContainText("4 token");
      await page.getByRole("button", { name: "Xác nhận & thanh toán", exact: true }).click();
      await expect(page.locator(".checkout-main")).toContainText("Không chuyển tiền thật");
      await expect(page.locator(".order-summary")).toContainText("20.000đ");
      await layout(page);
      expect(errors).toEqual([]);
      await context.close();
    });
  }
}
