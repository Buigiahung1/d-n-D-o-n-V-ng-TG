import { test, expect } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`spot history ${width}px ${colorScheme}: real data, ranges, source separation and removals`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport: { width, height: 960 }, colorScheme });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("/gia-vang");
      await expect(page.locator(".spot-gold-chart")).toHaveAttribute("data-history-ready", "true");
      await expect(page.locator(".quote-primary strong")).not.toHaveText("—");
      await expect(page.locator(".spot-gold-chart .history-description")).toContainText(
        "bình quân tháng",
      );
      await expect(page.getByRole("tab", { name: /COMEX/ })).toHaveCount(0);
      await expect(page.locator("main")).not.toContainText("COMEX");
      await expect(page.locator("body")).not.toContainText(/Nhóm 1|NHÓM 1/);
      await expect(page.locator(".spot-history-frame .recharts-area-curve")).toHaveCount(1);
      await expect(page.locator(".spot-history-frame .recharts-scatter")).toHaveCount(1);
      const curve = await page
        .locator(".spot-history-frame .recharts-area-curve")
        .getAttribute("d");
      expect(curve!.length).toBeGreaterThan(50);
      await page.locator(".spot-gold-chart .chart-data > summary").focus();
      await page.keyboard.press("Enter");
      const rows = page.locator(".spot-gold-chart tbody tr");
      await expect(rows).toHaveCount(12);
      const values = await page.locator(".spot-gold-chart tbody td:nth-child(2)").allTextContents();
      expect(new Set(values.filter((value) => value !== "—")).size).toBeGreaterThan(3);
      const live = await page.locator(".quote-primary strong").innerText();
      await expect(
        page.locator(".spot-gold-chart tbody td:nth-child(3)").filter({ hasText: live }),
      ).toHaveCount(1);
      await page.locator("#spot-chart-range").selectOption("3");
      await expect(rows).toHaveCount(3);
      await page.getByRole("button", { name: "Đường giá", exact: true }).click();
      await expect(page.locator(".spot-gold-chart")).toHaveAttribute("data-chart-style", "line");
      await expect(page.locator(".spot-history-frame .recharts-line-curve")).toHaveCount(1);
      const sizing = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(sizing.content).toBeLessThanOrEqual(sizing.width + 1);
      expect(errors).toEqual([]);
      await context.close();
    });
  }
}
