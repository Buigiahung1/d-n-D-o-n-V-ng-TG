import { api, ApiError } from "./api";

// Keep uncertain writes across reloads. Retry the exact operation with its key;
// never generate a second charge/order just because the first response was lost.
export async function postOnce<T>(scope: string, path: string, body: unknown): Promise<T> {
  const storageKey = `lbv-pending:${scope}`;
  const serialized = JSON.stringify(body);
  let pending: { path: string; body: string; key: string };
  try {
    const raw = sessionStorage.getItem(storageKey);
    pending = raw ? JSON.parse(raw) : { path, body: serialized, key: crypto.randomUUID() };
    if (pending.path !== path || pending.body !== serialized || typeof pending.key !== "string") {
      throw new Error(
        "Yêu cầu trước chưa xác định kết quả. Giữ lựa chọn cũ và thử lại để đối soát cùng mã yêu cầu.",
      );
    }
    sessionStorage.setItem(storageKey, JSON.stringify(pending));
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : "Không thể lưu mã yêu cầu. Vui lòng bật bộ nhớ phiên.",
    );
  }
  try {
    const result = await api.post<T>(path, body, pending.key);
    sessionStorage.removeItem(storageKey);
    return result;
  } catch (error) {
    if (
      error instanceof ApiError &&
      ((error.status >= 400 && error.status < 500) ||
        ["MODEL_NOT_READY", "PAYMENTS_NOT_READY"].includes(error.code || ""))
    ) {
      sessionStorage.removeItem(storageKey);
    }
    throw error;
  }
}
