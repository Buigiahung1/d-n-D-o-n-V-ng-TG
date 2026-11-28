import { API_BASE_URL } from "./config";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}

const messages: Record<number, string> = {
  400: "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.",
  401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  402: "Số dư token không đủ. Vui lòng nạp thêm token.",
  409: "Yêu cầu đã được xử lý hoặc dữ liệu vừa thay đổi. Vui lòng tải lại.",
  422: "Lựa chọn chưa hợp lệ hoặc mô hình không hỗ trợ cấu hình này.",
  429: "Bạn đã đạt giới hạn lượt sử dụng. Vui lòng thử lại sau.",
  503: "Dịch vụ hoặc mô hình đang tạm ngưng. Vui lòng thử lại sau.",
};
const serviceMessages: Record<string, string> = {
  DATASET_NOT_READY:
    "Lịch sử XAU/USD theo ngày chưa sẵn sàng. Tài khoản và báo giá công khai hoạt động riêng.",
  MODEL_NOT_READY: "Chưa có mô hình và lịch giao dịch đã kiểm định. Lượt này không trừ token.",
  PAYMENTS_NOT_READY: "Thanh toán chưa mở. Không có đơn nạp hoặc khoản thu nào được tạo.",
};

// Read through the API so same-site API subdomains also work. Do not persist CSRF
// tokens: login rotates the session and token together.
let csrfRequest: Promise<string> | undefined;
async function csrfToken(): Promise<string> {
  if (!csrfRequest) {
    csrfRequest = fetch(`${API_BASE_URL}/auth/csrf`, {
      credentials: "include",
      signal: AbortSignal.timeout(20000),
    })
      .then(async (response) => {
        if (!response.ok)
          throw new ApiError("Không thể xác thực phiên. Vui lòng thử lại.", response.status);
        const data = await response.json();
        if (typeof data.csrfToken !== "string")
          throw new ApiError("Phản hồi phiên không hợp lệ.", 503);
        return data.csrfToken;
      })
      .finally(() => {
        csrfRequest = undefined;
      });
  }
  return csrfRequest;
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL)
    throw new ApiError("Chưa kết nối API. Hệ thống thật đang chờ cấu hình backend.", 503);
  let response: Response;
  try {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    if (!["GET", "HEAD"].includes((options.method || "GET").toUpperCase())) {
      headers.set("X-CSRF-Token", await csrfToken());
    }
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include",
      headers,
      signal: options.signal || AbortSignal.timeout(20000),
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      "Không thể kết nối. Trạng thái xử lý có thể chưa xác định; hãy kiểm tra yêu cầu cũ trước khi thử lại.",
      0,
    );
  }
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const code = typeof error.code === "string" ? error.code : undefined;
    throw new ApiError(
      (code && serviceMessages[code]) ||
        messages[response.status] ||
        "Không thể hoàn tất yêu cầu. Vui lòng thử lại sau.",
      response.status,
      code,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export const api = {
  delete: (path: string) => request<void>(path, { method: "DELETE" }),
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown, key?: string) =>
    request<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
      headers: key ? { "Idempotency-Key": key } : {},
    }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
};
