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
  400: "Thông tin gửi lên chưa hợp lệ. Vui lòng kiểm tra lại các trường dữ liệu.",
  401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.",
  403: "Bạn không có quyền thực hiện thao tác này hoặc phiên xác thực đã hết hạn (hãy thử tải lại trang).",
  402: "Số dư token không đủ. Vui lòng nạp thêm token hoặc giảm số mô hình đã chọn.",
  404: "Không tìm thấy dữ liệu yêu cầu hoặc bản ghi không thuộc tài khoản của bạn.",
  409: "Yêu cầu đã được xử lý hoặc dữ liệu vừa thay đổi. Hãy tải lại trang (F5) rồi thử lại.",
  422: "Lựa chọn chưa hợp lệ hoặc mô hình không hỗ trợ cấu hình này.",
  429: "Bạn đã đạt giới hạn lượt sử dụng trong khung giờ này. Vui lòng thử lại sau.",
  500: "Máy chủ gặp sự cố tạm thời. Vui lòng kiểm tra kết nối cơ sở dữ liệu hoặc thử lại sau.",
  503: "Dịch vụ hoặc mô hình đang tạm ngưng. Vui lòng thử lại sau ít phút.",
};
const serviceMessages: Record<string, string> = {
  DATASET_NOT_READY:
    "Lịch sử XAU/USD theo ngày chưa sẵn sàng trên máy chủ. Tài khoản và báo giá công khai vẫn hoạt động riêng.",
  MODEL_NOT_READY:
    "Chưa có mô hình hoặc lịch giao dịch đã kiểm định cho lựa chọn này. Lượt này không trừ token; hãy chọn mốc 1–7 phiên.",
  PAYMENTS_NOT_READY: "Cổng thanh toán chưa mở. Không có đơn nạp hoặc khoản thu nào được tạo.",
  CSRF_REJECTED:
    "Phiên xác thực bảo mật đã hết hạn hoặc lệch địa chỉ truy cập. Hãy tải lại trang (F5) hoặc mở đúng địa chỉ được phép rồi thử lại.",
  INTERNAL_ERROR:
    "Máy chủ gặp sự cố nội bộ khi xử lý yêu cầu. Hãy kiểm tra kết nối MySQL/SQLite hoặc thử lại sau ít phút.",
  QUOTE_UNAVAILABLE:
    "Nguồn báo giá vàng trực tiếp tạm thời không phản hồi. Hãy bấm Làm mới sau ít phút.",
  AUTH_REQUIRED: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.",
  FORBIDDEN: "Tài khoản hiện tại không được phép thực hiện thao tác này.",
  INSUFFICIENT_TOKENS:
    "Số dư token không đủ cho cấu hình đã chọn. Hãy nạp thêm token hoặc chọn ít mô hình hơn.",
  INVALID_INPUT: "Dữ liệu đầu vào chưa hợp lệ. Vui lòng kiểm tra lại lựa chọn.",
  INVALID_REQUEST: "Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin trước khi gửi.",
  NOT_FOUND: "Không tìm thấy mục yêu cầu hoặc dữ liệu không thuộc quyền truy cập của bạn.",
  CONFLICT: "Thao tác bị xung đột với thay đổi vừa diễn ra. Hãy tải lại trang rồi thực hiện lại.",
  RATE_LIMITED:
    "Bạn đã dùng hết lượt miễn phí hôm nay hoặc gửi quá nhiều yêu cầu liên tiếp. Hãy đăng nhập hoặc thử lại sau.",
  NOT_READY: "Hệ thống đang khởi tạo hoặc chưa sẵn sàng phục vụ yêu cầu này. Vui lòng thử lại sau.",
  REQUEST_FAILED: "Không thể hoàn tất yêu cầu lúc này. Hãy tải lại trang hoặc thử lại sau.",
};

export function friendlyError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code && serviceMessages[error.code]) return serviceMessages[error.code];
    return error.message;
  }
  const raw = error instanceof Error ? error.message.trim() : String(error || "").trim();
  if (raw && serviceMessages[raw]) return serviceMessages[raw];
  return raw || "Đã xảy ra lỗi không xác định. Vui lòng tải lại trang và thử lại.";
}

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
