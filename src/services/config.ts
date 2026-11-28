// MODE remains reliable when the host injects NODE_ENV=development during a build.
export const USE_MOCKS =
  import.meta.env?.VITE_USE_MOCKS === "true" ||
  (import.meta.env?.MODE === "development" && import.meta.env?.VITE_USE_MOCKS !== "false");
// Production/local backend builds use the same-origin API by default. An
// explicit VITE_API_BASE_URL still overrides this for staging or a proxy.
export const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || (USE_MOCKS ? "" : "/api")).replace(
  /\/$/,
  "",
);
export const TOKEN_PRICE = 5000;
export const MIN_TOPUP = 20000;
export const MODEL_COST = 2;
export const DEMO_DATE = "2025-06-18";
export const FX_RATE = 26100;
export const toVnd = (usd: number, usdVnd = FX_RATE) => (usd * usdVnd * 37.5) / 31.1034768;
export const number = (value: number, digits = 0) =>
  new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
export const money = (value: number) => `${number(value)}đ`;
export const dateLabel = (date: string) =>
  new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString("vi-VN");
export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
