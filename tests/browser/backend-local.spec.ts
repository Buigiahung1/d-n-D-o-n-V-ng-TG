import { test, expect } from "@playwright/test";

// Explicit opt-in: this suite requires the real local API serving a production
// frontend build with VITE_USE_MOCKS=false and VITE_API_BASE_URL=/api.
test.describe("local backend integration", () => {
  test.skip(process.env.RUN_BACKEND_E2E !== "true", "Requires local backend, not the demo preview");
  for (const width of [390, 768, 1440]) {
    for (const theme of ["light", "dark"] as const) {
      test(`${width}px ${theme}: real register, reload, profile, isolation and logout`, async ({
        browser,
      }) => {
        const context = await browser.newContext({
          viewport: { width, height: 960 },
          colorScheme: theme,
        });
        const page = await context.newPage();
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        const email = `browser-${width}-${theme}-${Date.now()}@example.test`;
        await page.goto("/dang-ky");
        await page.getByLabel("Họ và tên").fill("Browser Test");
        await page.getByLabel("Địa chỉ email", { exact: true }).fill(email);
        await page.getByLabel("Mật khẩu", { exact: true }).fill("Local-Browser-Password-2026");
        await page.getByRole("button", { name: /Tạo tài khoản/ }).click();
        await expect(page).not.toHaveURL(/dang-ky/);
        await page.goto("/tai-khoan");
        await expect(page.getByRole("heading", { name: "Hồ sơ cá nhân" })).toBeVisible();
        await page.reload();
        await expect(page.getByRole("heading", { name: "Hồ sơ cá nhân" })).toBeVisible();
        await page.getByLabel("Họ và tên").fill("Browser Updated");
        const saved = page.waitForResponse(
          (response) =>
            response.url().endsWith("/api/auth/me") && response.request().method() === "PATCH",
        );
        await page.getByRole("button", { name: /Lưu thay đổi/ }).click();
        expect((await saved).status()).toBe(200);
        await expect(page.getByLabel("Họ và tên")).toHaveValue("Browser Updated");
        const me = await context.request.get("/api/auth/me");
        expect(me.status()).toBe(200);
        expect((await me.json()).name).toBe("Browser Updated");
        expect((await context.request.get("/api/admin/users")).status()).toBe(403);
        expect((await context.request.get("/api/predictions/not-owned")).status()).toBe(404);
        await page.goto("/du-doan");
        await expect(page.getByRole("button", { name: "1 tuần", exact: true })).toBeDisabled();
        expect(
          (await (await context.request.get("/api/models")).json()).every(
            (m: { active: boolean; research?: boolean }) => !m.active || m.research,
          ),
        ).toBe(true);
        await page.goto("/tai-khoan");
        const layout = await page.evaluate(() => ({
          width: document.documentElement.clientWidth,
          content: document.documentElement.scrollWidth,
        }));
        expect(layout.content).toBeLessThanOrEqual(layout.width + 1);
        await page.screenshot({
          path: `.cache/browser-qa/account-${width}-${theme}.png`,
          fullPage: true,
        });
        await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
        await expect
          .poll(async () => (await context.request.get("/api/auth/me")).status())
          .toBe(401);
        expect(errors).toEqual([]);
        await context.close();
      });
    }
  }
});
