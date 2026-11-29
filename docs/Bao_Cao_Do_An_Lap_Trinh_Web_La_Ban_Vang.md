<div align="center">

### BỘ GIAO THÔNG VẬN TẢI
### TRƯỜNG ĐẠI HỌC GIAO THÔNG VẬN TẢI TP. HỒ CHÍ MINH

---

# BÁO CÁO ĐỒ ÁN
## MÔN HỌC: LẬP TRÌNH WEB

### ĐỀ TÀI:
## XÂY DỰNG WEBSITE THEO DÕI VÀ DỰ ĐOÁN GIÁ VÀNG (LA BÀN VÀNG)

**Giảng viên hướng dẫn:** Trần Thịnh Mạnh Đức  
**Lớp học phần:** 012012103104  
**Nhóm thực hiện:** Nhóm 1 *(cập nhật mã NhomXX khi nộp file)*  
**Sinh viên thực hiện:**  
1. [Họ và tên thành viên 1 — MSSV]  
2. [Họ và tên thành viên 2 — MSSV]  
3. [Họ và tên thành viên 3 — MSSV]  
4. [Họ và tên thành viên 4 — MSSV (nếu có)]  

*TP. Hồ Chí Minh, tháng 11 năm 2026*

</div>

---


## DANH SÁCH THÀNH VIÊN VÀ PHÂN CÔNG CÔNG VIỆC

Bảng dưới đây tổng hợp danh sách thành viên thực hiện đồ án Website **La Bàn Vàng**, vai trò phụ trách chuyên môn và tỷ lệ đóng góp theo bốn mảng kỹ thuật cốt lõi của hệ thống: giao diện ứng dụng trang đơn Front-end (React 19 / TypeScript / Tailwind CSS v4), máy chủ dịch vụ REST API Back-end (FastAPI / Argon2id / CSRF / Ví Token), tầng cơ sở dữ liệu quan hệ (SQLAlchemy 2.0 / Alembic) và quy trình học máy kiểm định Walk-Forward kèm đánh giá hiệu năng Lighthouse:


**Bảng 1: Danh sách thành viên và phân công công việc**

| STT | Họ và tên | MSSV | Công việc phụ trách chi tiết | Tỷ lệ (%) |
| --- | --- | --- | --- | --- |
| 1 | [Thành viên 1] | [MSSV 1] | Thiết kế App Shell React 19 / Tailwind CSS v4, biểu đồ Recharts (Spot & Close CSV), Responsive 390/768/1440px, tối ưu code-splitting | [25%] |
| 2 | [Thành viên 2] | [MSSV 2] | Xây dựng REST API FastAPI, xác thực Argon2id, phiên HttpOnly SHA-256, middleware Origin/CSRF, Idempotency-Key & Ví Token | [25%] |
| 3 | [Thành viên 3] | [MSSV 3] | Phân tích thiết kế UML (Use Case, Activity, Sequence, Class, ERD), Alembic migrations, SQLAlchemy 2.0 ORM & la_ban_vang_schema.sql | [25%] |
| 4 | [Thành viên 4] | [MSSV 4] | Làm sạch dữ liệu CSV XAU/USD (2020–2026), huấn luyện bundle Walk-Forward v2 (LightGBM/LSTM/GRU/Ensemble), kiểm thử Pytest/Playwright & Lighthouse | [25%] |

## MỤC LỤC

* **DANH SÁCH THÀNH VIÊN VÀ PHÂN CÔNG CÔNG VIỆC**
* **CHƯƠNG 1. GIỚI THIỆU ĐỀ TÀI**
  - 1.1. Tên đề tài
  - 1.2. Lý do chọn đề tài
  - 1.3. Mục tiêu xây dựng website
  - 1.4. Đối tượng sử dụng
  - 1.5. Phạm vi và giới hạn đề tài
  - 1.6. Các chức năng chính của website
* **CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG**
  - 2.1. Phân tích yêu cầu chức năng
  - 2.2. Phân tích yêu cầu phi chức năng
  - 2.3. Sơ đồ Use Case tổng quát và chi tiết từng Use Case trọng tâm
    - 2.3.1. Sơ đồ chi tiết Use Case UC01 — Đăng ký tài khoản thành viên
    - 2.3.2. Sơ đồ chi tiết Use Case UC02 — Đăng nhập và Xác thực phiên bảo mật
    - 2.3.3. Sơ đồ chi tiết Use Case UC03 — Theo dõi báo giá Spot và Lịch sử phiên Close CSV
    - 2.3.4. Sơ đồ chi tiết Use Case UC04 — Dự báo giá vàng đa mô hình bằng AI
    - 2.3.5. Sơ đồ chi tiết Use Case UC05 — Đối chiếu và Đánh giá mô hình Walk-Forward
    - 2.3.6. Sơ đồ chi tiết Use Case UC06 — Tạo đơn nạp Token và Đối soát sổ cái
    - 2.3.7. Sơ đồ chi tiết Use Case UC07 & UC08 — Quản trị vòng đời tài khoản, Điều chỉnh Token và Kiểm định dữ liệu
  - 2.4. Sơ đồ Hoạt động (Activity Diagram)
  - 2.5. Sơ đồ Tuần tự (Sequence Diagram)
  - 2.6. Sơ đồ Lớp (Class Diagram)
  - 2.7. Sơ đồ kiến trúc Front-end – Back-end – Database
  - 2.8. Thiết kế giao diện (Wireframe/UI)
  - 2.9. Thiết kế cơ sở dữ liệu (ERD)
* **CHƯƠNG 3. XÂY DỰNG FRONT-END**
  - 3.1. Công nghệ sử dụng
  - 3.2. Cấu trúc giao diện và các trang chính
  - 3.3. Các chức năng JavaScript / TypeScript tiêu biểu
  - 3.4. Responsive trên các thiết bị
  - 3.5. Minh chứng giao diện và hoạt động
* **CHƯƠNG 4. XÂY DỰNG BACK-END**
  - 4.1. Công nghệ và môi trường Server
  - 4.2. Cấu trúc chương trình Back-end
  - 4.3. Cơ chế tiếp nhận Request và trả Response
  - 4.4. Xử lý nghiệp vụ và dữ liệu trọng tâm
  - 4.5. Kết nối và thao tác Database
  - 4.6. Minh chứng các chức năng CRUD
    - 4.6.1. Chức năng Create — Đăng ký tài khoản mới và khởi tạo phiên (POST /api/auth/register)
    - 4.6.2. Chức năng Read — Tra cứu danh sách và chi tiết lịch sử dự báo cá nhân (GET /api/predictions)
    - 4.6.3. Chức năng Update — Cập nhật hồ sơ cá nhân & Điều chỉnh số dư Ví Token (PATCH /api/auth/me, POST /api/admin/users/{id}/tokens)
    - 4.6.4. Chức năng Delete — Đăng xuất xóa phiên vật lý & Xóa mềm tài khoản người dùng (POST /api/auth/logout, DELETE /api/admin/users/{id})
* **CHƯƠNG 5. CƠ SỞ DỮ LIỆU VÀ BẢO MẬT**
  - 5.1. Sơ đồ cơ sở dữ liệu
  - 5.2. Mô tả các bảng và trường dữ liệu
  - 5.3. Các câu lệnh SQL tiêu biểu
  - 5.4. Kiểm tra và xác thực dữ liệu đầu vào
  - 5.5. Nguy cơ SQL Injection
  - 5.6. Biện pháp phòng chống SQL Injection và các lỗ hổng Web liên quan
  - 5.7. Minh chứng sử dụng Prepared Statements và Kiểm thử Bảo mật
* **CHƯƠNG 6. TRIỂN KHAI VÀ SỬ DỤNG WEBSITE**
  - 6.1. Yêu cầu môi trường
  - 6.2. Hướng dẫn cài đặt Server và thư viện phụ thuộc
  - 6.3. Hướng dẫn cấu hình Database, Huấn luyện Bundle và Khởi tạo Admin
  - 6.4. Hướng dẫn đóng gói và khởi chạy Website
  - 6.5. Hướng dẫn sử dụng các chức năng chính
* **CHƯƠNG 7. ĐÁNH GIÁ WEBSITE BẰNG LIGHTHOUSE**
  - 7.1. Môi trường và phương pháp đánh giá
  - 7.2. Kết quả Performance
  - 7.3. Kết quả Accessibility
  - 7.4. Kết quả Best Practices
  - 7.5. Kết quả SEO
  - 7.6. Phân tích các vấn đề kỹ thuật được Lighthouse phát hiện
  - 7.7. Giải pháp cải thiện đã triển khai trực tiếp vào mã nguồn
  - 7.8. So sánh kết quả trước và sau tối ưu
* **CHƯƠNG 8. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - 8.1. Kết quả đạt được
  - 8.2. Những chức năng chưa hoàn thiện
  - 8.3. Hạn chế của hệ thống
  - 8.4. Hướng phát triển trong tương lai
  - 8.5. Đánh giá mức độ đóng góp của từng thành viên
* **TÀI LIỆU THAM KHẢO**
* **PHỤ LỤC**
  - Phụ lục A. Source Code tiêu biểu
  - Phụ lục B. File cơ sở dữ liệu (.sql)
  - Phụ lục C. Hình ảnh minh chứng kiểm thử tự động bổ sung

## DANH MỤC HÌNH ẢNH, BẢNG BIỂU

### Danh mục hình ảnh

- Hình 1: Sơ đồ Use Case tổng quát của hệ thống La Bàn Vàng
- Hình 2: Sơ đồ chi tiết Use Case UC01 — Đăng ký tài khoản thành viên (POST /api/auth/register)
- Hình 3: Sơ đồ chi tiết Use Case UC02 — Đăng nhập và Xác thực phiên (POST /api/auth/login, /admin-login)
- Hình 4: Sơ đồ chi tiết Use Case UC03 — Theo dõi báo giá vàng Spot và Chuỗi lịch sử Close CSV
- Hình 5: Sơ đồ chi tiết Use Case UC04 — Dự báo giá vàng đa mô hình bằng AI (POST /api/predict)
- Hình 6: Sơ đồ chi tiết Use Case UC05 — Đối chiếu và Đánh giá thực nghiệm mô hình Walk-Forward (/mo-hinh)
- Hình 7: Sơ đồ chi tiết Use Case UC06 — Tạo đơn nạp Token và Đối soát sổ cái giao dịch (/token)
- Hình 8: Sơ đồ chi tiết Use Case UC07 — Quản trị vòng đời tài khoản và Xóa mềm (/admin/users)
- Hình 9: Sơ đồ chi tiết Use Case UC08 — Quản trị điều chỉnh số dư Ví Token (/admin/users/{id}/tokens)
- Hình 10: Sơ đồ Use Case phân hệ Kiểm định dữ liệu CSV bất biến, Mô hình AI và Nhật ký hệ thống
- Hình 11: Sơ đồ hoạt động (Activity Diagram) quy trình Đăng nhập, kiểm tra Rate-Limit và xác thực phiên bảo mật
- Hình 12: Sơ đồ hoạt động (Activity Diagram) quy trình Dự báo giá vàng AI 3 pha và khấu trừ Token nguyên tử
- Hình 13: Sơ đồ hoạt động (Activity Diagram) quy trình Tạo đơn nạp Token và xác thực Callback HMAC-SHA256
- Hình 14: Sơ đồ hoạt động (Activity Diagram) quy trình Quản trị xóa mềm người dùng và bảo vệ Admin cuối cùng
- Hình 15: Sơ đồ tuần tự (Sequence Diagram) kịch bản Đăng nhập, thương lượng CSRF và cấp phiên SHA-256
- Hình 16: Sơ đồ tuần tự (Sequence Diagram) kịch bản Dự báo giá vàng AI và giao dịch nguyên tử
- Hình 17: Sơ đồ tuần tự (Sequence Diagram) kịch bản Tạo đơn nạp Ví Token và Callback Simulator HMAC-SHA256
- Hình 18: Sơ đồ tuần tự (Sequence Diagram) kịch bản Quản trị điều chỉnh Token và xóa mềm tài khoản
- Hình 19: Sơ đồ lớp (Class Diagram) tầng Back-end FastAPI, Pydantic DTO, SQLAlchemy ORM và ResearchInference
- Hình 20: Sơ đồ lớp và mô-đun (Class Diagram) tầng Front-end React 19 / TypeScript SPA
- Hình 21: Sơ đồ kiến trúc tổng thể 3 tầng Front-end – Back-end – Database & ML Engine của La Bàn Vàng
- Hình 22: Thiết kế giao diện thực tế 4 phân hệ chính của website La Bàn Vàng (Tổng quan, Dự báo, Ví Token, Quản trị)
- Hình 23: Sơ đồ cơ sở dữ liệu quan hệ (ERD) chuẩn hóa 9 bảng của hệ thống La Bàn Vàng
- Hình 24: Giao diện La Bàn Vàng hiển thị Responsive trên Desktop (1440px), Tablet (768px) và Mobile (390px)
- Hình 25: Minh chứng giao diện hoạt động thực tế của trang Giá vàng (/gia-vang) và trang So sánh mô hình (/mo-hinh)
- Hình 26: Giao diện Front-end biểu mẫu Đăng ký tài khoản thành viên (/dang-ky)
- Hình 27: Kết quả bản ghi mới khởi tạo trong bảng users (băm Argon2id) và bảng sessions (băm SHA-256) của Database
- Hình 28: Giao diện Front-end danh sách và trang chi tiết lịch sử dự báo (/lich-su-du-doan)
- Hình 29: Kết quả bản ghi JSON lưu trong bảng predictions và khóa chống trùng lặp trong bảng idempotency
- Hình 30: Giao diện Front-end cập nhật tên tài khoản (/tai-khoan) và hộp thoại Admin điều chỉnh số dư ví (/admin/users)
- Hình 31: Kết quả đồng bộ số dư trong bảng users, các bút toán sổ cái ledger và nhật ký kiểm toán audit
- Hình 32: Giao diện Front-end hộp thoại xác nhận xóa mềm tài khoản người dùng trên trang Quản trị (/admin/users)
- Hình 33: Kết quả xóa sạch phiên trong bảng sessions và đánh dấu xóa mềm (deleted=1, locked=1) trong bảng users, audit
- Hình 34: Ảnh chụp lược đồ cơ sở dữ liệu vật lý thực tế (9 bảng nghiệp vụ, chỉ mục và alembic_version) sau khi khởi tạo
- Hình 35: Minh chứng kiểm thử tấn công SQL Injection, Mass Assignment, CSRF trên API thực tế và kết quả Pytest 49/49
- Hình 36: Báo cáo đánh giá Lighthouse / Chrome DevTools Audit TRƯỚC khi tối ưu tại http://127.0.0.1:8010/
- Hình 37: Báo cáo đánh giá Lighthouse / Chrome DevTools Audit SAU khi tối ưu tại http://127.0.0.1:8010/ (cùng điều kiện đo)
- Hình 38: Đối chiếu thực nghiệm sai số RMSE (USD/troy oz) của 5 mô hình dự báo qua các mốc 1–7 phiên trên tập hồi cứu 2026
- Hình 39: Tổng hợp kết quả kiểm thử tự động toàn diện hệ thống La Bàn Vàng (49 Pytest + 35 TSX Unit + 7 Playwright E2E)

### Danh mục bảng biểu

- Bảng 1: Danh sách thành viên và phân công công việc
- Bảng 2: Tổng hợp các nhóm chức năng chính của website La Bàn Vàng
- Bảng 3: Đặc tả yêu cầu chức năng hệ thống La Bàn Vàng
- Bảng 4: Tổng hợp đặc tả chi tiết 08 Use Case trọng tâm của hệ thống La Bàn Vàng
- Bảng 5: Cấu trúc các trang và tuyến đường (Routes) chính của tầng Front-end
- Bảng 6: Cấu trúc các tệp và mô-đun chính trong thư mục backend/
- Bảng 7: Mô tả cấu trúc bảng users (Tài khoản người dùng và Quản trị viên)
- Bảng 8: Mô tả cấu trúc bảng sessions (Quản lý phiên đăng nhập và mã chống giả mạo CSRF)
- Bảng 9: Mô tả cấu trúc bảng orders (Đơn nạp Token) và bảng ledger (Sổ cái biến động Token)
- Bảng 10: Mô tả cấu trúc bảng predictions (Lịch sử dự báo) và bảng idempotency (Khóa bất biến)
- Bảng 11: Mô tả cấu trúc các bảng bảo mật phụ trợ: rate_buckets, guest_quotas và audit
- Bảng 12: Yêu cầu môi trường phần mềm cài đặt và vận hành hệ thống La Bàn Vàng
- Bảng 13: Bảng đối chiếu chi tiết kết quả đánh giá Lighthouse và Web Vitals trước và sau tối ưu
- Bảng 14: Đánh giá mức độ hoàn thành và đóng góp thực tế của từng thành viên

---


## CHƯƠNG 1. GIỚI THIỆU ĐỀ TÀI


### 1.1. Tên đề tài

Tên đề tài: **Xây dựng Website theo dõi và dự đoán giá vàng (La Bàn Vàng)** — hệ thống ứng dụng web kiến trúc 3 tầng phục vụ theo dõi báo giá vàng thế giới giao ngay (`XAU/USD`), tra cứu chuỗi giá lịch sử đã kiểm định tính toàn vẹn, chạy dự báo đa mô hình học máy theo phương pháp *walk-forward* và quản lý tài khoản, ví token cùng nhật ký kiểm toán an toàn.


### 1.2. Lý do chọn đề tài

Vàng giao ngay quốc tế (`XAU/USD`, đơn vị tính USD/troy oz) là một trong những tài sản tài chính nhạy cảm nhất trước biến động của chính sách lãi suất, lạm phát, tỷ giá đồng USD và rủi ro địa chính trị toàn cầu. Khảo sát thực tế các trang thông tin giá vàng phổ biến tại Việt Nam cho thấy phần lớn hệ thống hiện nay chỉ dừng ở việc trình bày bảng giá tĩnh hoặc đồ thị đường cơ bản, bộc lộ ba khoảng trống kỹ thuật đáng kể dưới góc độ kỹ thuật phần mềm và lập trình web hiện đại:

- **Nhập nhằng giữa nguồn báo giá trực tuyến và chuỗi dữ liệu lịch sử huấn luyện:** Nhiều ứng dụng trộn lẫn báo giá giao ngay có độ trễ với giá đóng cửa phiên ngày (*Daily Close*), gây sai lệch mốc thời gian phát hành và dẫn tới hiện tượng rò rỉ dữ liệu tương lai (*Data Leakage*) khi đưa vào mô hình dự báo.
- **Thiếu tính minh bạch thực nghiệm của mô hình AI:** Các trang dự đoán thường chỉ hiển thị một con số dự báo mà không công bố đường cơ sở đối chứng (*Naive baseline*), sai số thực nghiệm (`MAE`, `RMSE`), mã phiên đánh giá (`evaluation_run_id`) hay khoảng bất định tham khảo (`±1×RMSE`).
- **Hạn chế về kiến trúc bảo mật giao dịch trên nền tảng Web:** Khi tích hợp cơ chế phân quyền người dùng và khấu trừ hạn mức/token cho tác vụ suy luận AI tốn tài nguyên, nếu thiếu bảo vệ chống giả mạo yêu cầu liên trang (CSRF), thiếu khóa chống gửi lặp (*Idempotency-Key*) và thiếu giao dịch nguyên tử (*ACID Transaction*), hệ thống rất dễ gặp lỗi trừ tiền hai lần (*double-spending*) hoặc lộ thông tin nhạy cảm [5], [7].
Xuất phát từ những bài toán thực tiễn đó, nhóm lựa chọn thực hiện đề tài **La Bàn Vàng** nhằm vận dụng toàn diện kiến thức môn **Lập trình Web**: từ mô hình hóa phần mềm bằng ngôn ngữ UML 2.5 [9], thiết kế giao diện Single Page Application (SPA) đáp ứng đa thiết bị [2], [4], xây dựng dịch vụ RESTful API chuẩn hóa [1], [6], thiết kế cơ sở dữ liệu quan hệ chuẩn hóa [5] cho tới triển khai các lớp phòng thủ bảo mật ứng dụng web theo khuyến nghị chuyên ngành [7], [8].


### 1.3. Mục tiêu xây dựng website

- **Tách biệt minh bạch đa nguồn dữ liệu thị trường:** Cung cấp đồng thời báo giá giao ngay `XAU/USD` từ Gold API qua adapter máy chủ `GET /api/market/spot` (bộ nhớ đệm dùng chung 60 giây, gắn nhãn trạng thái `delayed`/`stale` rõ ràng) và công cụ quy đổi tham khảo sang `VND/lượng`, hoàn toàn tách biệt với chuỗi dữ liệu lịch sử đóng cửa phiên ngày (`daily.csv`, 1.798 phiên giai đoạn 2020–2026) dùng cho mô hình học máy.
- **Tích hợp suy luận và đối chiếu đa mô hình AI trung thực:** Kết nối trực tiếp gói mô hình `artifacts/walkforward-v2` (kiểm tra chữ ký mã băm `SHA-256` khi khởi chạy) gồm 4 mô hình dự báo (`LightGBM`, `LSTM`, `GRU`, `Ensemble`) đặt cạnh mô hình chuẩn `Naive` trên các mốc **1–7 phiên**, công khai đầy đủ bảng và biểu đồ sai số `MAE`, `RMSE` trên tập kiểm tra 2026.
- **Xây dựng kiến trúc Web chuẩn mực, an toàn và có khả năng kiểm toán:** Thiết kế SPA bằng React 19 + TypeScript + Vite 8 giao tiếp cùng nguồn (*same-origin*) với máy chủ FastAPI qua cookie phiên `HttpOnly` (chỉ lưu băm `SHA-256` phía server), băm mật khẩu bằng thuật toán kháng GPU **Argon2id**, kiểm tra `Origin` + `X-CSRF-Token`, chống trùng lặp bằng `Idempotency-Key` và truy vấn CSDL tham số hóa tuyệt đối thông qua SQLAlchemy 2.0 ORM [5], [6], [7].
- **Tối ưu hóa trải nghiệm và hiệu năng tải trang:** Áp dụng kỹ thuật chia nhỏ gói mã theo tuyến đường (*route-level code-splitting*) với `React.lazy`, phân tách bộ nhớ đệm tài nguyên tĩnh `immutable` và đáp ứng các tiêu chí đánh giá khắt khe của Google Lighthouse.

### 1.4. Đối tượng sử dụng

Hệ thống phân quyền chặt chẽ thành 3 nhóm tác nhân (*Actors*) với phạm vi quyền hạn kiểm soát trực tiếp tại tầng máy chủ:

- **Khách vãng lai (Guest):** Truy cập tự do không cần đăng nhập tới các không gian công khai gồm Tổng quan (`/`), Giá vàng (`/gia-vang`), Giới thiệu & So sánh mô hình (`/mo-hinh`), Hướng dẫn (`/huong-dan`) và Về La Bàn Vàng (`/gioi-thieu`); được cấp **01 lượt dự báo dùng thử miễn phí mỗi ngày** (theo múi giờ `Asia/Ho_Chi_Minh`) với mô hình `LightGBM` ở mốc `1 phiên`, kiểm soát kép qua cookie định danh `lbv_guest` và băm địa chỉ IP trong bảng `guest_quotas`.
- **Người dùng thành viên (User):** Sau khi đăng ký và đăng nhập xác thực, thành viên bắt đầu với số dư `0 token`, có thể cập nhật tên hiển thị (`/tai-khoan`), đổi mật khẩu bảo mật (tự động thu hồi toàn bộ phiên cũ), chạy dự báo **1 mô hình (2 token)** hoặc **so sánh 3 mô hình đồng thời (6 token)** trên mốc **1–7 phiên** (`/du-doan`), tra cứu lại toàn bộ lịch sử dự báo cá nhân (`/lich-su-du-doan`) và quản lý đơn nạp cùng sổ cái biến động tại Ví token (`/token`).
- **Quản trị viên hệ thống (Admin):** Tài khoản quản trị không thể tự đăng ký từ giao diện công khai mà chỉ được khởi tạo bởi người vận hành máy chủ thông qua công cụ dòng lệnh `python -m backend.manage create-admin` (nhập mật khẩu ẩn qua `getpass`). Admin được chạy dự báo **miễn phí (0 token)** trên tối đa cả 4 mô hình để phục vụ kiểm định, đồng thời toàn quyền quản lý vòng đời người dùng (thêm, sửa, khóa/mở khóa, xóa mềm bảo toàn sổ kế toán), điều chỉnh số dư token có đối soát sổ cái, kiểm tra tính toàn vẹn tệp CSV gốc và giám sát nhật ký kiểm toán (`/admin/*`).

### 1.5. Phạm vi và giới hạn đề tài

- **Phạm vi dữ liệu và quy trình học máy:** Hệ thống sử dụng chuỗi dữ liệu giá vàng `XAU/USD` theo phiên ngày gồm **1.798 dòng hợp lệ** (từ `01/01/2020` đến `27/11/2026`, `0` dòng lỗi OHLC hay trùng lặp; phiên bản tập dữ liệu `f424c17ff21e...`). Dữ liệu được phân chia nghiêm ngặt theo trật tự thời gian nhân quả: **Train (2020–2024)**, **Validation (2025)** và **Test hồi cứu (2026)**. Gói mô hình thực thi hiện tại (`artifacts/walkforward-v2`) hỗ trợ đầy đủ các chân trời dự báo từ **1 đến 7 phiên giao dịch**.
- **Giới hạn kỹ thuật chủ động của phiên bản đồ án local:** (1) Các mốc lịch dài hạn (`1 tháng`, `3 tháng`, `1 năm`) được giao diện khóa chủ động và backend từ chối với mã `503 MODEL_NOT_READY` (không trừ token) vì chưa đủ số lượng mẫu fold kiểm định độc lập; (2) Cổng thanh toán ngân hàng/MoMo thật đang khóa an toàn (`PAYMENTS_NOT_READY`), chỉ mở bộ mô phỏng nội bộ (*local simulator*) ký xác thực `HMAC-SHA256` trong môi trường kiểm thử; (3) Trên tập đánh giá hồi cứu 2026, chưa mô hình học máy nào vượt qua đường cơ sở `Naive` theo chỉ số `RMSE` — thực tế này được công bố trung thực ngay trên giao diện và báo cáo (`docs/submission-report.md`).

### 1.6. Các chức năng chính của website


**Bảng 2: Tổng hợp các nhóm chức năng chính của website La Bàn Vàng**

| STT | Nhóm chức năng | Tác nhân | Mô tả nghiệp vụ thực tế theo mã nguồn dự án |
| --- | --- | --- | --- |
| 1 | Tổng quan & Báo giá Spot | Mọi đối tượng | Hiển thị báo giá XAU/USD từ Gold API (cache server 60s), dải KPI phiên, bản đồ nhiệt hiệu suất tháng, bộ quy đổi vàng và độ tươi dữ liệu |
| 2 | Biểu đồ lịch sử XAU/USD | Mọi đối tượng | Trực quan hóa chuỗi 1.798 phiên Close/OHLC CSV (2020–2026) bằng Recharts, tách biệt hoàn toàn với đường báo giá giao ngay trực tiếp |
| 3 | Dự báo giá vàng đa mô hình | Guest / User / Admin | Chọn 1–4 mô hình (LightGBM, LSTM, GRU, Ensemble) ở mốc 1–7 phiên, vẽ đồ thị dự báo kèm dải ±1×RMSE, khấu trừ token nguyên tử |
| 4 | Đối chiếu & Đánh giá mô hình | Mọi đối tượng | Hiển thị thông số kiến trúc mô hình, biểu đồ đường cong RMSE 1–7 phiên và bảng đối chiếu MAE/RMSE với Naive trên cùng tập kiểm tra 2026 |
| 5 | Xác thực & Bảo mật tài khoản | Guest / User / Admin | Đăng ký, đăng nhập thành viên/Admin (Argon2id + RateBucket), cập nhật tên hiển thị, đổi mật khẩu thu hồi mọi phiên và đăng xuất |
| 6 | Ví Token & Sổ cái giao dịch | User | Quản lý số dư token, tạo đơn nạp gói 20.000đ–200.000đ (5.000đ = 1 token), xử lý callback HMAC-SHA256 nội bộ và đối chiếu sổ cái Ledger |
| 7 | Quản trị hệ thống & Kiểm toán | Admin | Thêm/sửa/khóa/xóa mềm tài khoản (bảo vệ Admin hoạt động cuối), điều chỉnh token có lý do, tải CSV gốc kiểm tra SHA-256, xem Audit Log |


## CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG


### 2.1. Phân tích yêu cầu chức năng

Theo phương pháp thiết kế dịch vụ web hướng tài nguyên (*Resource-Oriented Architecture*) của Richardson, Amundsen và Ruby [1], mọi chức năng nghiệp vụ của **La Bàn Vàng** đều được ánh xạ thành các tài nguyên HTTP rõ ràng dưới tiền tố `/api/*`, trong đó máy chủ nắm quyền quyết định tuyệt đối (*server authority*) về định danh, quyền sở hữu, chi phí token và tính hợp lệ của mô hình (`docs/api-contract.md`). Bảng 3 đặc tả chi tiết các yêu cầu chức năng cốt lõi của hệ thống:


**Bảng 3: Đặc tả yêu cầu chức năng hệ thống La Bàn Vàng**

| Mã YC | Tên chức năng | Endpoint / Route chính | Quy tắc nghiệp vụ & Ràng buộc xử lý tại máy chủ |
| --- | --- | --- | --- |
| FR-01 | Khởi tạo phiên CSRF & Guest | GET /api/auth/csrf | Cấp cookie lbv_csrf và lbv_guest (nếu chưa có), trả JSON {csrfToken}; ràng buộc mã băm SHA-256 của CSRF với phiên đăng nhập hiện hành |
| FR-02 | Đăng ký & Đăng nhập | POST /api/auth/register, /login, /admin-login | Kiểm tra email hợp lệ, mật khẩu 12–128 ký tự; giới hạn tốc độ rate_buckets; băm Argon2id; khởi tạo role='user', balance=0; trùng email trả HTTP 409 |
| FR-03 | Quản lý hồ sơ & Đổi mật khẩu | GET/PATCH /api/auth/me, POST /change-password | Yêu cầu cookie phiên hợp lệ + X-CSRF-Token; từ chối gửi thừa trường role/balance (422); đổi mật khẩu xóa toàn bộ bản ghi phiên trong sessions |
| FR-04 | Tra cứu giá Spot & Lịch sử CSV | GET /api/market/spot, /gold/history, /latest-close | Cache báo giá XAU/USD 60 giây (trả stale khi nguồn gián đoạn); đọc chuỗi 1.798 phiên từ bundle đã kiểm tra SHA-256, lỗi trả 503 DATASET_NOT_READY |
| FR-05 | Dự báo giá vàng bằng AI | POST /api/predict, GET /predict/status/{key} | Bắt buộc Idempotency-Key; Guest: 1 lượt LightGBM mốc 1 phiên/ngày; User: 1 hoặc 3 model (2 hoặc 6 token); Admin: 0 token; chạy suy luận ngoài DB transaction |
| FR-06 | Tra cứu lịch sử dự báo | GET /api/predictions, /predictions/{id} | Kiểm soát quyền sở hữu nghiêm ngặt (Prediction.owner == user.id); truy cập bản ghi không tồn tại hoặc của người khác đều trả HTTP 404 |
| FR-07 | Ví Token & Đơn nạp Simulator | GET/POST /api/billing/orders, /transactions | Số tiền StrictInt 20.000–10.000.000đ, chia hết cho 5.000đ; mặc định khóa cổng thật (503); callback nội bộ kiểm tra chữ ký HMAC-SHA256 & hạn 30 phút |
| FR-08 | Quản trị tài khoản, Ví & Audit | GET/POST/PATCH/DELETE /api/admin/users/*, /audit | Chỉ cho phép role='admin'; khóa dòng theo thứ tự ID chống deadlock; chặn tự khóa/xóa hoặc hạ quyền Admin hoạt động cuối; ghi Ledger & Audit nguyên tử |


### 2.2. Phân tích yêu cầu phi chức năng

- **Bảo mật xác thực và quản lý phiên (Authentication & Session Security):** Tuân thủ nguyên tắc phòng thủ chiều sâu (*Defense in Depth*) trong bảo mật ứng dụng web của Hoffman [7], mật khẩu tuyệt đối không lưu dạng rõ mà được băm bằng thuật toán **Argon2id** (`time_cost=3, memory_cost=65536 KiB, parallelism=2`). Khi đăng nhập với email không tồn tại, máy chủ vẫn thực thi `HASHER.verify(DUMMY_HASH, password)` nhằm triệt tiêu tấn công đo thời gian phản hồi (*Timing Side-Channel Attack*). Mã phiên là chuỗi ngẫu nhiên mật mã 256-bit gửi qua cookie `HttpOnly`, `SameSite=Lax`, và máy chủ chỉ lưu giá trị băm `SHA-256` (`token_hash`, `csrf_hash`) trong bảng `sessions`.
- **Toàn vẹn giao dịch tài chính và chống gửi lặp (Transactional Integrity & Idempotency):** Dựa trên lý thuyết giao dịch ACID của Silberschatz, Korth và Sudarshan [5], mọi thao tác làm biến động số dư ví token đều sử dụng khóa dòng bi quan (`SELECT ... FOR UPDATE` trên MySQL `READ COMMITTED` hoặc `BEGIN IMMEDIATE` trên SQLite), kết hợp ràng buộc `CHECK (balance >= 0)` và bảng `idempotency` (`UNIQUE(owner, operation, key)` + đối chiếu dấu vân tay `fingerprint` SHA-256 của thân yêu cầu). Đặc biệt, bước suy luận học máy nặng được đặt bên ngoài giao dịch CSDL: nếu mô hình lỗi hoặc sập tiến trình trước khi commit, người dùng tuyệt đối không bị trừ token.
- **Độ tin cậy, chống lạm dụng và an toàn thông tin lỗi:** Bộ giới hạn tần suất bền vững trong bảng `rate_buckets` chặn dò mật khẩu ở ngưỡng **30 lượt / 15 phút theo IP** và **10 lượt / 15 phút theo tài khoản**. Tất cả phản hồi lỗi (`400..503`) đều đi qua bộ lọc ngoại lệ tập trung trả cấu trúc tối giản `{code, traceId}` kèm header `X-Request-ID` và `X-Content-Type-Options: nosniff`, không bao giờ phản chiếu dữ liệu đầu vào, câu lệnh SQL hay chuỗi cấu hình hệ thống [7], [8].
- **Tính đáp ứng giao diện, khả năng tiếp cận và hiệu năng:** Giao diện tương thích mượt trên các khung nhìn `390px` (Mobile), `768px` (Tablet) và `1440px` (Desktop) [2], hỗ trợ chuyển đổi chủ đề Sáng/Tối, tôn trọng thiết lập giảm chuyển động `prefers-reduced-motion`, tích hợp liên kết bỏ qua điều hướng (*Skip to content*) cho người dùng bàn phím và tách nhỏ gói JavaScript dưới ngưỡng `500 kB`.

### 2.3. Sơ đồ Use Case tổng quát và chi tiết từng Use Case trọng tâm

Áp dụng chuẩn mô hình hóa ca sử dụng UML 2.5 theo Fowler [9], hệ thống được phân rã từ **Sơ đồ Use Case tổng quát toàn hệ thống** (Hình 1) xuống **08 sơ đồ Use Case chi tiết** (từ Hình 2 đến Hình 9) cho từng ca sử dụng trọng tâm nhất có tác động trực tiếp đến an toàn xác thực, suy luận AI, giao dịch tài chính và quản trị hệ thống, cùng sơ đồ phân hệ kiểm định dữ liệu & nhật ký (Hình 10):


![Hình 1: Sơ đồ Use Case tổng quát của hệ thống La Bàn Vàng](report-assets/fig01_usecase_overview.png)
*Hình 1: Sơ đồ Use Case tổng quát của hệ thống La Bàn Vàng*


#### 2.3.1. Sơ đồ chi tiết Use Case UC01 — Đăng ký tài khoản thành viên

Ca sử dụng **UC01** đảm bảo mọi tài khoản tạo từ giao diện công khai luôn bắt đầu ở quyền `role='user'` và số dư `balance=0` (ngăn leo thang đặc quyền Mass Assignment), bắt buộc kiểm tra CSRF, giới hạn tốc độ `rate_buckets` và băm mật khẩu Argon2id trước khi lưu:


![Hình 2: Sơ đồ chi tiết Use Case UC01 — Đăng ký tài khoản thành viên (POST /api/auth/register)](report-assets/uc_detail_01_register.png)
*Hình 2: Sơ đồ chi tiết Use Case UC01 — Đăng ký tài khoản thành viên (POST /api/auth/register)*


#### 2.3.2. Sơ đồ chi tiết Use Case UC02 — Đăng nhập và Xác thực phiên bảo mật

Ca sử dụng **UC02** bao phủ cả hai luồng đăng nhập thành viên (`/dang-nhap`) và cổng Quản trị viên (`/dang-nhap-admin`), thực thi đối chiếu Argon2id thời gian hằng với `DUMMY_HASH` khi không tìm thấy email, đồng thời xoay vòng mã phiên mới lưu băm `SHA-256`:


![Hình 3: Sơ đồ chi tiết Use Case UC02 — Đăng nhập và Xác thực phiên (POST /api/auth/login, /admin-login)](report-assets/uc_detail_02_login.png)
*Hình 3: Sơ đồ chi tiết Use Case UC02 — Đăng nhập và Xác thực phiên (POST /api/auth/login, /admin-login)*


#### 2.3.3. Sơ đồ chi tiết Use Case UC03 — Theo dõi báo giá Spot và Lịch sử phiên Close CSV

Ca sử dụng **UC03** mô tả cách hệ thống phục vụ đồng thời báo giá giao ngay `XAU/USD` qua bộ đệm dùng chung 60 giây và chuỗi lịch sử 1.798 phiên từ gói dữ liệu nghiên cứu, kèm nhánh mở rộng gắn nhãn `stale` an toàn khi đứt kết nối nguồn ngoài:


![Hình 4: Sơ đồ chi tiết Use Case UC03 — Theo dõi báo giá vàng Spot và Chuỗi lịch sử Close CSV](report-assets/uc_detail_03_market_spot_history.png)
*Hình 4: Sơ đồ chi tiết Use Case UC03 — Theo dõi báo giá vàng Spot và Chuỗi lịch sử Close CSV*


#### 2.3.4. Sơ đồ chi tiết Use Case UC04 — Dự báo giá vàng đa mô hình bằng AI

Đây là ca sử dụng trung tâm của đề tài (**UC04**): kết hợp kiểm tra khóa bất biến `Idempotency-Key`, chính sách định giá phân tầng (Guest 0 token / 1 lượt ngày; User 2 hoặc 6 token; Admin 0 token), tách suy luận `ResearchInference` ra ngoài giao dịch CSDL và ghi nhận kết quả nguyên tử vào 4 bảng `predictions`, `ledger`, `idempotency`, `audit`:


![Hình 5: Sơ đồ chi tiết Use Case UC04 — Dự báo giá vàng đa mô hình bằng AI (POST /api/predict)](report-assets/uc_detail_04_predict.png)
*Hình 5: Sơ đồ chi tiết Use Case UC04 — Dự báo giá vàng đa mô hình bằng AI (POST /api/predict)*


#### 2.3.5. Sơ đồ chi tiết Use Case UC05 — Đối chiếu và Đánh giá mô hình Walk-Forward

Ca sử dụng **UC05** phục vụ kiểm chứng minh bạch chất lượng dự báo giữa `LightGBM`, `LSTM`, `GRU`, `Ensemble` và đường chuẩn `Naive` trên cùng tập ngày đích năm 2026 với ràng buộc đồng nhất mã `evaluation_run_id`:


![Hình 6: Sơ đồ chi tiết Use Case UC05 — Đối chiếu và Đánh giá thực nghiệm mô hình Walk-Forward (/mo-hinh)](report-assets/uc_detail_05_model_compare.png)
*Hình 6: Sơ đồ chi tiết Use Case UC05 — Đối chiếu và Đánh giá thực nghiệm mô hình Walk-Forward (/mo-hinh)*


#### 2.3.6. Sơ đồ chi tiết Use Case UC06 — Tạo đơn nạp Token và Đối soát sổ cái

Ca sử dụng **UC06** thể hiện quy trình tài chính khép kín từ khởi tạo đơn nạp (`pending`) đến nhánh mở rộng nhận thông báo thanh toán từ bộ mô phỏng nội bộ có chữ ký `HMAC-SHA256`, kiểm tra cửa sổ thời gian 5 phút và hạn đơn 30 phút:


![Hình 7: Sơ đồ chi tiết Use Case UC06 — Tạo đơn nạp Token và Đối soát sổ cái giao dịch (/token)](report-assets/uc_detail_06_wallet_topup.png)
*Hình 7: Sơ đồ chi tiết Use Case UC06 — Tạo đơn nạp Token và Đối soát sổ cái giao dịch (/token)*


#### 2.3.7. Sơ đồ chi tiết Use Case UC07 & UC08 — Quản trị vòng đời tài khoản, Điều chỉnh Token và Kiểm định dữ liệu

Các ca sử dụng quản trị trọng yếu (**UC07**, **UC08** và phân hệ kiểm định dữ liệu bất biến) cưỡng chế tuần tự hóa khóa dòng Admin nhằm chống mất tài khoản quản trị cuối cùng, áp dụng xóa mềm bảo toàn kế toán và kiểm tra mã băm `SHA-256` khi tải tệp dữ liệu gốc:


![Hình 8: Sơ đồ chi tiết Use Case UC07 — Quản trị vòng đời tài khoản và Xóa mềm (/admin/users)](report-assets/uc_detail_07_admin_users.png)
*Hình 8: Sơ đồ chi tiết Use Case UC07 — Quản trị vòng đời tài khoản và Xóa mềm (/admin/users)*


![Hình 9: Sơ đồ chi tiết Use Case UC08 — Quản trị điều chỉnh số dư Ví Token (/admin/users/{id}/tokens)](report-assets/uc_detail_08_admin_tokens.png)
*Hình 9: Sơ đồ chi tiết Use Case UC08 — Quản trị điều chỉnh số dư Ví Token (/admin/users/{id}/tokens)*


![Hình 10: Sơ đồ Use Case phân hệ Kiểm định dữ liệu CSV bất biến, Mô hình AI và Nhật ký hệ thống](report-assets/fig07_usecase_admin_data_audit.png)
*Hình 10: Sơ đồ Use Case phân hệ Kiểm định dữ liệu CSV bất biến, Mô hình AI và Nhật ký hệ thống*


**Bảng 4: Tổng hợp đặc tả chi tiết 08 Use Case trọng tâm của hệ thống La Bàn Vàng**

| Mã UC | Tác nhân | Tiền điều kiện (Preconditions) | Luồng sự kiện chính (Main Flow) | Luồng ngoại lệ & Hậu điều kiện |
| --- | --- | --- | --- | --- |
| UC01 Đăng ký | Guest | Chưa đăng nhập; đã nhận lbv_csrf từ /auth/csrf | Nhập tên, email, MK ≥ 12 ký tự -> Kiểm tra rate_buckets -> Băm Argon2id -> Lưu users & sessions -> Cấp cookie HttpOnly | Trùng email trả 409; quá ngưỡng trả 429; gửi thừa trường trả 422. Hậu ĐK: Tài khoản mới balance=0, phiên hiệu lực 12h |
| UC02 Đăng nhập | Guest / Admin | Có tài khoản hoạt động (locked=0, deleted=0) | Gửi email, MK + X-CSRF-Token -> Kiểm tra rate_buckets -> Verify Argon2id -> Xóa phiên cũ -> Cấp phiên mới SHA-256 | Sai MK/khóa trả 401 (vẫn chạy DUMMY_HASH); User vào /admin-login trả 403. Hậu ĐK: Xoay vòng mã phiên & CSRF mới |
| UC03 Xem giá & Lịch sử | Mọi người dùng | Bundle walkforward-v2 hợp lệ checksum SHA-256 | Gọi /market/spot (đọc cache 60s Gold API) và /gold/history (1.798 phiên CSV) -> Hiển thị tách biệt 2 đồ thị Recharts | Gold API lỗi thì trả giá cache cũ gắn nhãn stale (hoặc 503 nếu trống), tuyệt đối không ghi đè vào lịch sử Close CSV |
| UC04 Dự báo AI | Guest / User / Admin | Chọn XAU/USD, mốc 1–7 phiên; có Idempotency-Key | Kiểm tra key cũ -> Chạy suy luận ResearchInference ngoài DB Tx -> Mở Write Tx khóa dòng trừ 0/2/6 token -> Lưu kết quả | Trùng key trả lại kết quả cũ (0 trừ phí); lỗi mô hình trả 503 (0 trừ phí); thiếu token trả 402; hết quota Guest trả 429 |
| UC05 Đánh giá Model | Mọi người dùng | Có tệp *-evaluation.json trong bundle hiện hành | Tải /models/evaluation -> Kiểm tra đơn vị USD/troy oz -> Vẽ đường cong RMSE 1–7 phiên & bảng MAE/RMSE năm 2026 | Nếu thiếu trường kiểm định bắt buộc thì từ chối hiển thị chỉ số thay thế; khóa cứng cùng evaluation_run_id |
| UC06 Nạp Ví Token | User + Simulator | Phiên User hợp lệ; bật SANDBOX_PAYMENT_SECRET | Tạo đơn pending (bội số 5.000đ) -> Simulator gửi callback ký HMAC-SHA256 -> Cộng balance, ghi ledger & đổi status='paid' | Chưa bật secret trả 503; sai chữ ký/quá 300s trả 403; callback sau 30 phút đổi đơn sang expired không tự cộng token |
| UC07 Quản lý User | Admin | Phiên role='admin' + X-CSRF-Token hợp lệ | Khóa hàng mọi Admin theo thứ tự ID -> Kiểm tra còn ≥ 1 Admin hoạt động -> Sửa/khóa hoặc xóa mềm (deleted=1, locked=1) | Tự khóa/tự xóa hoặc đụng Admin cuối trả 409 CONFLICT; khi khóa/xóa mềm thì xóa sạch dòng phiên trong bảng sessions |
| UC08 Điều chỉnh Ví | Admin | Phiên Admin + Idempotency-Key + lý do 3–100 ký tự | Khóa dòng target User -> Kiểm tra balance + delta >= 0 -> Cập nhật balance, chèn bút toán ledger, idempotency & audit | delta == 0 trả 422; làm âm số dư trả 402; phát lại cùng key trả transactionId cũ không cộng/trừ lặp |


### 2.4. Sơ đồ Hoạt động (Activity Diagram)

Theo Fowler [9], **Sơ đồ Hoạt động (*Activity Diagram*)** phân làn bơi (*Swimlanes*) là công cụ trực quan hóa hiệu quả nhất để biểu diễn luồng điều khiển tuần tự, các nhánh rẽ điều kiện bảo mật (*Guard Conditions*) và sự phân định trách nhiệm giữa ba tầng **Trình duyệt (React SPA)**, **Máy chủ nghiệp vụ (FastAPI)** và **Cơ sở dữ liệu / Mô hình AI**. Dưới đây là 04 sơ đồ hoạt động cốt lõi của hệ thống:


![Hình 11: Sơ đồ hoạt động (Activity Diagram) quy trình Đăng nhập, kiểm tra Rate-Limit và xác thực phiên bảo mật](report-assets/act_01_auth_csrf_flow.png)
*Hình 11: Sơ đồ hoạt động (Activity Diagram) quy trình Đăng nhập, kiểm tra Rate-Limit và xác thực phiên bảo mật*


![Hình 12: Sơ đồ hoạt động (Activity Diagram) quy trình Dự báo giá vàng AI 3 pha và khấu trừ Token nguyên tử](report-assets/act_02_predict_atomic_flow.png)
*Hình 12: Sơ đồ hoạt động (Activity Diagram) quy trình Dự báo giá vàng AI 3 pha và khấu trừ Token nguyên tử*


![Hình 13: Sơ đồ hoạt động (Activity Diagram) quy trình Tạo đơn nạp Token và xác thực Callback HMAC-SHA256](report-assets/act_03_wallet_hmac_flow.png)
*Hình 13: Sơ đồ hoạt động (Activity Diagram) quy trình Tạo đơn nạp Token và xác thực Callback HMAC-SHA256*


![Hình 14: Sơ đồ hoạt động (Activity Diagram) quy trình Quản trị xóa mềm người dùng và bảo vệ Admin cuối cùng](report-assets/act_04_admin_lifecycle_flow.png)
*Hình 14: Sơ đồ hoạt động (Activity Diagram) quy trình Quản trị xóa mềm người dùng và bảo vệ Admin cuối cùng*

**Nhận xét kỹ thuật từ Sơ đồ Hoạt động:** Điểm nhấn thiết kế nổi bật nhất thể hiện trên Hình 12 (`POST /api/predict`) là sự tách bạch hoàn toàn giữa **Pha 2 (Suy luận AI ngoài giao dịch CSDL)** và **Pha 3 (Giao dịch ghi có khóa dòng)**: cấu trúc này vừa ngăn chặn hiện tượng một tiến trình PyTorch/LightGBM giữ khóa bảng `users` làm nghẽn toàn bộ người dùng khác, vừa bảo đảm tính chất *fail-closed, no-charge-on-error* (mọi lỗi suy luận `503` đều thoát ra trước khi chạm vào số dư ví).


### 2.5. Sơ đồ Tuần tự (Sequence Diagram)

Để làm rõ thứ tự thời gian của các thông điệp HTTP, header bảo mật (`Origin`, `X-CSRF-Token`, `Idempotency-Key`, `X-Sandbox-Signature`) và các khung tương tác điều kiện (`alt`, `opt`, `seq`) theo chuẩn UML 2.5 [9], nhóm xây dựng bộ 04 **Sơ đồ Tuần tự (*Sequence Diagram*)** (từ Hình 15 đến Hình 18) bám sát từng lời gọi hàm trong mã nguồn thực tế:


![Hình 15: Sơ đồ tuần tự (Sequence Diagram) kịch bản Đăng nhập, thương lượng CSRF và cấp phiên SHA-256](report-assets/seq_01_auth_csrf.png)
*Hình 15: Sơ đồ tuần tự (Sequence Diagram) kịch bản Đăng nhập, thương lượng CSRF và cấp phiên SHA-256*


![Hình 16: Sơ đồ tuần tự (Sequence Diagram) kịch bản Dự báo giá vàng AI và giao dịch nguyên tử](report-assets/seq_02_predict_atomic.png)
*Hình 16: Sơ đồ tuần tự (Sequence Diagram) kịch bản Dự báo giá vàng AI và giao dịch nguyên tử*


![Hình 17: Sơ đồ tuần tự (Sequence Diagram) kịch bản Tạo đơn nạp Ví Token và Callback Simulator HMAC-SHA256](report-assets/seq_03_wallet_hmac.png)
*Hình 17: Sơ đồ tuần tự (Sequence Diagram) kịch bản Tạo đơn nạp Ví Token và Callback Simulator HMAC-SHA256*


![Hình 18: Sơ đồ tuần tự (Sequence Diagram) kịch bản Quản trị điều chỉnh Token và xóa mềm tài khoản](report-assets/seq_04_admin_token_delete.png)
*Hình 18: Sơ đồ tuần tự (Sequence Diagram) kịch bản Quản trị điều chỉnh Token và xóa mềm tài khoản*


### 2.6. Sơ đồ Lớp (Class Diagram)

Cấu trúc tĩnh hướng đối tượng và phân tách mô-đun của toàn hệ thống được mô hình hóa qua 02 **Sơ đồ Lớp (*Class Diagram*)** [9]: Hình 19 biểu diễn tầng Back-end Python (gồm lớp cấu hình bất biến `Settings`, dịch vụ trung tâm `LaBanVangApp`, bộ suy luận `ResearchInference` chứa mô-đun mạng hồi quy `Recurrent(nn.Module)`, cây kế thừa kiểm duyệt đầu vào `Input(BaseModel)` của Pydantic v2 và 9 thực thể ORM kế thừa `Base(DeclarativeBase)` của SQLAlchemy 2.0); trong khi Hình 20 biểu diễn kiến trúc Context Providers, HTTP/Idempotency Services, Route Guard và hợp đồng kiểu dữ liệu TypeScript ở tầng Front-end:


![Hình 19: Sơ đồ lớp (Class Diagram) tầng Back-end FastAPI, Pydantic DTO, SQLAlchemy ORM và ResearchInference](report-assets/cls_01_backend_classes.png)
*Hình 19: Sơ đồ lớp (Class Diagram) tầng Back-end FastAPI, Pydantic DTO, SQLAlchemy ORM và ResearchInference*


![Hình 20: Sơ đồ lớp và mô-đun (Class Diagram) tầng Front-end React 19 / TypeScript SPA](report-assets/cls_02_frontend_classes.png)
*Hình 20: Sơ đồ lớp và mô-đun (Class Diagram) tầng Front-end React 19 / TypeScript SPA*


### 2.7. Sơ đồ kiến trúc Front-end – Back-end – Database

Kiến trúc triển khai tổng thể của **La Bàn Vàng** tuân theo mô hình phân tầng ứng dụng web hiện đại (*Three-Tier Web Architecture*) kết hợp Single Page Application (SPA) và dịch vụ RESTful API có kiểm soát phiên tập trung [1], [4], [6]. Sơ đồ chi tiết ba tầng thành phần và các kênh giao tiếp bảo mật được trình bày tại Hình 21:


![Hình 21: Sơ đồ kiến trúc tổng thể 3 tầng Front-end – Back-end – Database & ML Engine của La Bàn Vàng](report-assets/fig08_architecture.png)
*Hình 21: Sơ đồ kiến trúc tổng thể 3 tầng Front-end – Back-end – Database & ML Engine của La Bàn Vàng*

**Giải thích luồng tương tác kiến trúc:** Khi triển khai ở chế độ sản xuất cục bộ (`SERVE_FRONTEND=true`), tiến trình FastAPI/Uvicorn phục vụ đồng thời gói tài nguyên tĩnh `dist/` và các tuyến REST API `/api/*` trên cùng một nguồn gốc (`http://127.0.0.1:8010`). Thiết kế *same-origin* này loại bỏ nhu cầu mở rộng CORS đại trà hay dùng cookie liên trang (`SameSite=None`), cho phép trình duyệt tự động đính kèm cookie `HttpOnly` `lbv_session` một cách an toàn [7]. Tầng nghiệp vụ FastAPI đóng vai trò cổng kiểm soát duy nhất: xác thực phiên, kiểm duyệt schema Pydantic, điều phối mô-đun suy luận `ResearchInference` trong bộ nhớ (đọc bundle `artifacts/walkforward-v2`), gọi nguồn Gold API có bộ đệm 60 giây và thực thi truy vấn SQL tham số hóa xuống tầng lưu trữ SQLite/MySQL 8 thông qua SQLAlchemy 2.0 ORM [5], [6].


### 2.8. Thiết kế giao diện (Wireframe/UI)

Giao diện người dùng được thiết kế theo nguyên lý phân cấp thị giác rõ ràng và bố cục khung ứng dụng (*Application Shell*) trong thiết kế web hiện đại [2], cài đặt tại `src/components/Layout.tsx` và `src/index.css`. Khung giao diện gồm hai vùng cố định và một vùng nội dung động:

- **Thanh điều hướng bên trái (Sidebar):** Chia tách mạch lạc thành nhóm *Không gian phân tích* (`Tổng quan`, `Giá vàng`, `Dự báo`, `Mô hình`), nhóm *Cá nhân* (`Lịch sử dự báo`, `Ví token` kèm huy hiệu số dư trực tiếp, và mục `Quản trị` chỉ xuất hiện khi `role === 'admin'`) cùng nhóm *Tài liệu* ở chân thanh bên (`Hướng dẫn sử dụng`, `Về La Bàn Vàng`).
- **Thanh tiêu đề trên cùng (Topbar):** Hiển thị đường dẫn vị trí hiện tại (*Breadcrumb*), đồng hồ thời gian thực múi giờ Việt Nam (`GMT+7`), nút chuyển đổi chủ đề Sáng/Tối (`Light/Dark theme`), trung tâm thông báo và trình đơn tài khoản hoặc lối tắt nạp token.
- **Hệ thống bảng màu & kiểu chữ học thuật tài chính:** Sử dụng nền giấy ấm dịu mắt (`#FAF8F5` ở chế độ sáng, `#0F1115` ở chế độ tối) kết hợp điểm nhấn vàng kim loại (`--gold: #8A5A00` / `#D4AF37`), đảm bảo tỷ lệ tương phản chữ chuẩn WCAG và hạn chế mỏi mắt khi quan sát đồ thị dài.

![Hình 22: Thiết kế giao diện thực tế 4 phân hệ chính của website La Bàn Vàng (Tổng quan, Dự báo, Ví Token, Quản trị)](report-assets/fig09_ui_screens_grid.png)
*Hình 22: Thiết kế giao diện thực tế 4 phân hệ chính của website La Bàn Vàng (Tổng quan, Dự báo, Ví Token, Quản trị)*


### 2.9. Thiết kế cơ sở dữ liệu (ERD)

Áp dụng lý thuyết thiết kế cơ sở dữ liệu quan hệ và chuẩn hóa lược đồ nhằm loại bỏ dị thường cập nhật (*Update Anomalies*) của Silberschatz, Korth và Sudarshan [5], cơ sở dữ liệu của **La Bàn Vàng** (định nghĩa tại `backend/db.py` và quản lý phiên bản qua Alembic migrations `0001_initial.py`, `0002_user_deleted.py`) gồm **09 bảng nghiệp vụ chuẩn hóa** như thể hiện trên Hình 23:


![Hình 23: Sơ đồ cơ sở dữ liệu quan hệ (ERD) chuẩn hóa 9 bảng của hệ thống La Bàn Vàng](report-assets/fig10_erd_9tables.png)
*Hình 23: Sơ đồ cơ sở dữ liệu quan hệ (ERD) chuẩn hóa 9 bảng của hệ thống La Bàn Vàng*

**Giải thích các mối quan hệ thực thể và toàn vẹn tham chiếu:** Thực thể trung tâm `users` thiết lập quan hệ một-nhiều (`1 : N`) thông qua khóa ngoại `user_id` tới ba bảng: `sessions` (quản lý đa phiên đăng nhập và mã băm CSRF gắn với từng phiên), `orders` (quản lý vòng đời đơn nạp tiền) và `ledger` (sổ cái bất biến lưu mọi giao dịch cộng/trừ token). Bảng `predictions` lưu kết quả dự báo dạng JSON có đánh chỉ mục theo cột `owner` (hỗ trợ cả `user.id` lẫn định danh khách `guest:<sha256>`), liên kết logic qua `result_id` với bảng `idempotency` để đảm bảo mỗi yêu cầu mang cùng `Idempotency-Key` chỉ tạo ra duy nhất một kết quả và một lần trừ phí. Ba bảng độc lập gồm `rate_buckets`, `guest_quotas` và `audit` đảm nhiệm kiểm soát chống vét cạn mật khẩu, giới hạn lượt dùng thử hàng ngày theo IP và lưu nhật ký kiểm toán toàn hệ thống.


## CHƯƠNG 3. XÂY DỰNG FRONT-END


### 3.1. Công nghệ sử dụng

Tầng giao diện Front-end được phát triển theo kiến trúc hướng thành phần (*Component-Based Architecture*) của React hiện đại [4] kết hợp hệ thống kiểu tĩnh TypeScript và nền tảng ngôn ngữ JavaScript chuẩn ES2022+ [3]. Các công nghệ và thư viện chính khai báo trong `package.json` và `vite.config.ts` bao gồm:

- **React 19.0.0 & React DOM 19.0.0:** Xây dựng cây giao diện hàm thuần (*Functional Components*), quản lý vòng đời bất đồng bộ và chia sẻ trạng thái toàn cục thông qua React Context API (`StoreProvider` tại `src/app/store.tsx` và `MarketProvider` tại `src/app/market.tsx`) [4].
- **TypeScript 5.7.0 & Vite 8.1.7:** Kiểm tra chặt chẽ hợp đồng kiểu dữ liệu giữa Client và Server (`Account`, `GoldModel`, `Prediction`, `EvaluationRun`, `Order`, `Transaction` trong `src/services/types.ts`) bằng trình biên dịch `tsc --noEmit`; đóng gói sản xuất tốc độ cao kèm cơ chế phân tách gói mã (`manualChunks` + `React.lazy`) qua Vite 8.
- **Tailwind CSS v4.0 (`@tailwindcss/vite`) & CSS Custom Properties:** Tận dụng kiến trúc Cascade Layers (`@layer base`, `@layer utilities`) của CSS hiện đại [2] kết hợp hệ thống biến chủ đề Sáng/Tối trong `src/index.css`.
- **React Router 7.18.7:** Điều phối định tuyến phía trình duyệt bằng `createBrowserRouter`, hỗ trợ tải lười (*Lazy Loading*) theo từng trang với `<Suspense>` và bảo vệ các tuyến đường yêu cầu đăng nhập/quyền Admin thông qua thành phần `<Protected>` (`src/pages/ProtectedRoute.tsx`).
- **Recharts 3.11.2 & Lucide React 1.83.0:** Vẽ đồ thị tài chính tương tác cao (`ResponsiveContainer`, `ComposedChart`, `Area`, `Line`, `ReferenceLine`, `Tooltip`) cho lịch sử giá đóng cửa, đường giá giao ngay và dải sai số dự báo `±1×RMSE`.

### 3.2. Cấu trúc giao diện và các trang chính

Thư mục mã nguồn `src/` được tổ chức phân lớp rõ ràng nhằm tách biệt phần hiển thị (*Presentation*) khỏi logic gọi mạng và nghiệp vụ tính toán (*Domain Services*): `src/app/` chứa cấu hình định tuyến và các Context Provider; `src/components/` chứa các thành phần dùng chung và thành phần phân tích chuyên sâu (`overview/SessionKpiStrip`, `PeriodPerformance`, `MonthlyHeatmap`, `GoldCalculator`, `TechnicalCard`, `ModelHealthCard`, `DataFreshness`); `src/pages/` chứa các trang màn hình; và `src/services/` chứa lớp giao tiếp HTTP, quản lý khóa `Idempotency-Key` và kiểm tra điều kiện dự báo. Bảng 5 tổng hợp hệ thống định tuyến của ứng dụng:


**Bảng 5: Cấu trúc các trang và tuyến đường (Routes) chính của tầng Front-end**

| Đường dẫn (Route) | Component trang | Tệp mã nguồn | Cơ chế tải & Phân quyền, chức năng chính |
| --- | --- | --- | --- |
| / | Dashboard | src/pages/Dashboard.tsx | Tải tức thời (Eager) • Công khai: Thẻ Spot XAU/USD, dải KPI phiên, hiệu suất kỳ, Heatmap tháng, máy tính quy đổi vàng |
| /gia-vang | GoldPrices | src/pages/GoldPrices.tsx | React.lazy • Công khai: Đối chiếu tách biệt báo giá giao ngay Gold API và đồ thị lịch sử Close/OHLC CSV 2020–2026 |
| /du-doan | Forecast | src/pages/Forecast.tsx | React.lazy • Guest/User/Admin: Thiết lập chuỗi giá, chọn mốc 1–7 phiên, chọn 1–4 mô hình, tính phí token & hiển thị đồ thị dự báo |
| /mo-hinh | Models | src/pages/Models.tsx | React.lazy • Công khai: Giới thiệu kiến trúc 4 mô hình AI, biểu đồ RMSE theo chân trời 1–7 phiên và bảng đối chiếu tập kiểm tra 2026 |
| /huong-dan, /gioi-thieu | Guide, About | src/pages/Information.tsx | React.lazy • Công khai: Tài liệu hướng dẫn cách đọc dữ liệu giá, cơ chế tính token, giới hạn thực nghiệm và thông tin hệ thống |
| /dang-nhap, /dang-ky, /dang-nhap-admin | Auth | src/pages/Account.tsx | React.lazy • Công khai (tự chuyển hướng nếu đã đăng nhập): Biểu mẫu xác thực thành viên, đăng ký mới và cổng đăng nhập Admin |
| /tai-khoan, /lich-su-du-doan/:id? | Account, PredictionHistory | src/pages/Account.tsx, Forecast.tsx | React.lazy + `<Protected>` • Yêu cầu phiên đăng nhập: Sửa tên, đổi mật khẩu, thống kê cá nhân và xem chi tiết từng lượt dự báo |
| /token, /token/thanh-toan, /token/don-nap/:id | WalletPage, Checkout | src/pages/Wallet.tsx | React.lazy + `<Protected>` • Yêu cầu phiên đăng nhập: Xem số dư khả dụng, chọn gói nạp 20k–200k, theo dõi đơn nạp và sổ cái Ledger |
| /admin, /admin/users, /data, /models, /predictions, /topups | Admin | src/pages/Admin.tsx | React.lazy + `<Protected admin>` • Chỉ Admin (trả màn hình 403 nếu là User): Quản trị người dùng, cấp token, dữ liệu CSV, Audit Log |


### 3.3. Các chức năng JavaScript / TypeScript tiêu biểu

Vận dụng mô hình lập trình bất đồng bộ dựa trên `Promise`, `async/await`, `Fetch API` và `AbortController` của JavaScript hiện đại theo Flanagan [3], tầng Front-end giải quyết triệt để bài toán đồng bộ trạng thái mạng, bảo mật phiên và trải nghiệm không tải lại trang:

- **Tự động thương lượng và đính kèm mã chống giả mạo CSRF (`src/services/api.ts`):** Trước bất kỳ yêu cầu thay đổi dữ liệu nào (`POST`, `PATCH`, `DELETE`), hàm `csrfToken()` dùng chung một `Promise` duy nhất (`csrfRequest`) gọi `GET /api/auth/csrf` với `credentials: 'include'` để tránh hiện tượng gọi trùng hàng loạt (*thundering herd*), sau đó tự động gắn giá trị nhận được vào header `X-CSRF-Token`. Mọi yêu cầu đều được đặt ngưỡng ngắt tự động `AbortSignal.timeout(20000)` để giao diện không bao giờ treo vô hạn.
- **Cơ chế gửi yêu cầu bất biến và phục hồi sau tải lại trang (`src/services/idempotency.ts` & `src/app/store.tsx`):** Hàm `postOnce()` sinh khóa `Idempotency-Key` duy nhất và lưu tạm cấu hình yêu cầu đang bay vào `sessionStorage`. Nếu mạng chập chờn hoặc người dùng vô tình nhấn F5 giữa lúc máy chủ đang chạy mô hình AI, khi ứng dụng khởi động lại sẽ tự truy vấn `GET /api/predict/status/{key}` hoặc gửi lại đúng khóa cũ để nhận lại kết quả mà không bị trừ token lần thứ hai.
- **Lập lịch lấy mẫu báo giá thông minh theo trạng thái hiển thị tab (`src/app/market.tsx`):** Thay vì gọi API liên tục gây lãng phí băng thông khi người dùng đã chuyển sang cửa sổ khác, `MarketProvider` lắng nghe sự kiện `document.visibilitychange` và `window.focus`: dừng chu kỳ polling 60 giây khi tab ẩn, hủy yêu cầu cũ qua `AbortController` khi tháo gắn kết (*unmount*) và làm mới tức thì khi người dùng quay lại.
- **Ánh xạ thông báo lỗi thân thiện tiếng Việt & Chống chuyển hướng mở (`safeRedirect`):** Tệp `src/services/api.ts` ánh xạ toàn bộ mã lỗi máy chủ (`INSUFFICIENT_TOKENS`, `CSRF_REJECTED`, `MODEL_NOT_READY`, `RATE_LIMITED`...) sang hướng dẫn hành động tiếng Việt rõ ràng; đồng thời hàm `safeRedirect()` trong `src/pages/Account.tsx` chặn mọi URL chứa `//` hoặc ký tự điều khiển nhằm ngăn lỗ hổng *Open Redirect* [7].

**Trích đoạn mã nguồn src/services/api.ts — Cơ chế thương lượng CSRF Token và gọi REST API an toàn:**

```typescript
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
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (!["GET", "HEAD"].includes((options.method || "GET").toUpperCase())) {
    headers.set("X-CSRF-Token", await csrfToken());
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
    signal: options.signal || AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const code = typeof error.code === "string" ? error.code : undefined;
    throw new ApiError((code && serviceMessages[code]) || messages[response.status], response.status, code);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}
```


### 3.4. Responsive trên các thiết bị

Tuân theo nguyên lý *Responsive Web Design* (lưới linh hoạt *Fluid Grids*, hình ảnh/đồ thị co giãn và truy vấn phương tiện `@media`) trình bày trong sách của Robbins [2], tệp `src/index.css` thiết lập bố cục thích ứng hoàn chỉnh trên ba ngưỡng kích thước thiết bị tiêu chuẩn:

- **Desktop Widescreen (`≥ 1024px`, kiểm chứng chuẩn ở `1440×900 px`):** Hiển thị cố định thanh Sidebar bên trái rộng `248px`, khu vực làm việc chính chia lưới 2 cột cân đối cho biểu mẫu thiết lập và đồ thị kết quả (`.forecast-layout`, `.wallet-layout`, `.account-layout`), dải KPI phiên trải ngang nhiều cột trực quan.
- **Tablet (`768×960 px`):** Tự động ẩn thanh Sidebar cố định sang ngăn kéo trượt (`aside.sidebar.sidebar-open`) đi kèm lớp phủ mờ `.sidebar-backdrop` và nút điều khiển trên Topbar; các bố cục hai cột chuyển mượt về một cột (`grid-template-columns: 1fr`) để biểu đồ `ResponsiveContainer` giữ trọn 100% chiều ngang khả dụng.
- **Mobile (`390×844 px`):** Các nhóm bộ lọc thời gian, thẻ chọn gói nạp token và ô nhập hai cột (`.form-two-columns`) tự động xếp chồng dọc; bảng dữ liệu kích hoạt vùng cuộn ngang cục bộ `.table-scroll` giúp toàn trang tuyệt đối không phát sinh lỗi tràn ngang (`horizontal overflow = 0`, đã được kiểm chứng tự động qua 6 kịch bản Playwright ở cả chế độ Sáng và Tối).

![Hình 24: Giao diện La Bàn Vàng hiển thị Responsive trên Desktop (1440px), Tablet (768px) và Mobile (390px)](report-assets/fig11_responsive_devices.png)
*Hình 24: Giao diện La Bàn Vàng hiển thị Responsive trên Desktop (1440px), Tablet (768px) và Mobile (390px)*


### 3.5. Minh chứng giao diện và hoạt động

Hình 25 minh họa hai không gian phân tích dữ liệu công khai hoạt động với dữ liệu thực từ máy chủ FastAPI: trang **Giá vàng thế giới** (`/gia-vang`) hiển thị tách biệt báo giá giao ngay Gold API và biểu đồ nến/đường lịch sử Close CSV, cùng trang **Giới thiệu & So sánh mô hình** (`/mo-hinh`) trực quan hóa đường cong sai số `RMSE` theo chân trời 1–7 phiên và bảng đối chiếu chi tiết từng mô hình trên tập kiểm tra 2026:


![Hình 25: Minh chứng giao diện hoạt động thực tế của trang Giá vàng (/gia-vang) và trang So sánh mô hình (/mo-hinh)](report-assets/fig12_live_pages_proof.png)
*Hình 25: Minh chứng giao diện hoạt động thực tế của trang Giá vàng (/gia-vang) và trang So sánh mô hình (/mo-hinh)*

**Giải thích kỹ thuật hoạt động giao diện:** Trên trang `/mo-hinh`, thành phần `Models` (`src/pages/Models.tsx`) gọi `GET /api/models/evaluation`, kiểm tra nghiêm ngặt cấu trúc từng bản ghi (`id`, `datasetVersion`, `testStart`, `testEnd`, `points`, đơn vị `USD/troy oz`) trước khi kết xuất, đồng thời gắn thuộc tính `data-evaluation-run` đồng nhất giữa biểu đồ lịch sử và bảng số liệu nhằm bảo đảm người dùng luôn đối chiếu các mô hình trên cùng một tập ngày đích kiểm tra.


## CHƯƠNG 4. XÂY DỰNG BACK-END


### 4.1. Công nghệ và môi trường Server

Theo Lubanovic [6], khung phát triển web hiện đại **FastAPI** kết hợp giao thức giao diện máy chủ bất đồng bộ **ASGI** (*Asynchronous Server Gateway Interface*) và thư viện kiểm duyệt kiểu dữ liệu **Pydantic v2** (nhân Rust) mang lại hiệu năng xử lý cao, khả năng tự sinh tài liệu OpenAPI chuẩn hóa và giảm thiểu lỗi dữ liệu đầu vào ngay tại biên giao tiếp HTTP. Ngăn xếp công nghệ Back-end của dự án (`backend/requirements-recurrent.txt` & `requirements.lock`) gồm:

- **Ngôn ngữ & Máy chủ ASGI:** Python `3.11+` vận hành trên **FastAPI `0.165.0`** và máy chủ **Uvicorn `0.34.2`**.
- **Kiểm duyệt dữ liệu & Cấu hình:** **Pydantic v2** kiểm tra kiểu nghiêm ngặt (`StrictInt`, `ConfigDict(extra='forbid')`); `backend/settings.py` nạp biến môi trường an toàn.
- **Tầng ORM & Quản lý phiên bản CSDL:** **SQLAlchemy `2.0.41`** (cú pháp kiểu hóa `Mapped[...]`, `select()`) kết hợp **Alembic `1.16.1`** và trình điều khiển **PyMySQL `1.1.1`** / **SQLite 3**.
- **Mật mã & Giao tiếp HTTP ngoài:** **argon2-cffi `23.1.0`** băm mật khẩu Argon2id; mô-đun chuẩn `hmac`, `hashlib`, `secrets` xử lý chữ ký/phiên; **httpx `0.28.1`** truy vấn Gold API với timeout 8 giây.
- **Học máy & Suy luận định lượng:** **LightGBM `4.6.0`**, **PyTorch `2.15.0+cpu`** (mạng hồi quy `LSTM`, `GRU`) và **NumPy `2.2.6`**.

### 4.2. Cấu trúc chương trình Back-end


**Bảng 6: Cấu trúc các tệp và mô-đun chính trong thư mục backend/**

| Tệp / Thư mục | Vai trò kiến trúc và trách nhiệm xử lý chính |
| --- | --- |
| backend/app.py | Hàm nhà máy create_app(), middleware guard (Origin, CSRF, X-Request-ID, Cache-Control), bộ bắt ngoại lệ an toàn và toàn bộ 28 REST endpoints |
| backend/db.py | Định nghĩa lớp cơ sở DeclarativeBase, 9 thực thể ORM (User, Session, RateBucket, Order, Prediction, Idempotency, GuestQuota, Ledger, Audit) & hàm connect() |
| backend/settings.py | Lớp bất biến Settings đọc cấu hình từ biến môi trường / backend/.env; cưỡng chế kiểm tra an toàn (cấm simulator ở production, bắt buộc HTTPS & MySQL ở staging/prod) |
| backend/manage.py | Công cụ CLI vận hành khởi tạo tài khoản Quản trị viên đầu tiên (create-admin) qua getpass, chống truyền mật khẩu trên dòng lệnh và ghi Audit bootstrap |
| backend/inference.py | Lớp ResearchInference kiểm tra chữ ký code_sha256 và toàn bộ checksum SHA-256 của bundle, nạp LightGBM & PyTorch (weights_only=True) phục vụ suy luận 1–7 phiên |
| backend/data_pipeline.py | Quy trình làm sạch dữ liệu CSV XAU/USD bất biến: kiểm tra thứ tự ngày, quan hệ Low <= Open/Close <= High, phát hiện khoảng trống ngày thường và gán mốc available_at |
| backend/ml.py & train_submission.py | Trích xuất đặc trưng nhân quả (trailing OHLC returns), chuẩn hóa Scaler chỉ khớp trên tập Train, loại bỏ mẫu rò rỉ qua ranh giới tập (boundary purging) |
| backend/train_walkforward.py | Huấn luyện mở rộng walk-forward qua các fold 2022–2025 theo tiêu chí ưu tiên RMSE, chọn trọng số Ensemble và đóng gói bundle artifacts/walkforward-v2 |
| backend/migrations/ | Kịch bản nâng/hạ cấp lược đồ CSDL Alembic: 0001_initial.py (khởi tạo 9 bảng) và 0002_user_deleted.py (bổ sung cờ xóa mềm deleted cho bảng users) |
| backend/tests/ | Bộ 49 bài kiểm thử tự động Pytest bao phủ phân quyền Admin, giao dịch đồng thời không trừ tiền kép, simulator HMAC, chống Data Leakage và đối khớp suy luận |


### 4.3. Cơ chế tiếp nhận Request và trả Response

Mọi yêu cầu HTTP đi vào máy chủ FastAPI đều tuân theo chu trình xử lý 5 bước nhất quán trong `backend/app.py` [1], [6], [7]:

- **Bước 1 — Cấp mã truy vết & Kiểm tra biên bảo mật tại Middleware `guard()`:** Hệ thống sinh định danh ngẫu nhiên `trace = uid()` lưu vào `request.state.trace`. Nếu phương thức thuộc nhóm thay đổi trạng thái (`POST`, `PATCH`, `PUT`, `DELETE`, ngoại trừ webhook nội bộ đã có chữ ký HMAC riêng), middleware kiểm tra chính xác header `Origin` có nằm trong danh sách cho phép `settings.origins` hay không, đồng thời so sánh thời gian hằng (`hmac.compare_digest`) giữa header `X-CSRF-Token` và cookie `lbv_csrf`. Bất kỳ sai lệch nào đều bị chặn ngay lập tức với mã `403 CSRF_REJECTED`.
- **Bước 2 — Phân giải và kiểm duyệt thân dữ liệu bằng Pydantic v2:** Các lớp kế thừa `Input(BaseModel)` bật `extra='forbid'` và `str_strip_whitespace=True`. Nếu dữ liệu sai kiểu (ví dụ gửi chuỗi thay cho `StrictInt`) hoặc chèn thêm trường trái phép, `RequestValidationError` tự động chuyển thành phản hồi chuẩn `422 {"code": "INVALID_INPUT", "traceId": trace}`.
- **Bước 3 — Xác thực phiên & Kiểm tra quyền sở hữu:** Hàm `current(db, request)` băm `SHA-256` giá trị cookie `lbv_session` để tra cứu bảng `sessions`, kiểm tra hạn `expires_at`, trạng thái `locked`/`deleted` của `User`, và đối chiếu lần hai giữa `X-CSRF-Token` với `session.csrf_hash` đã gắn cứng vào phiên.
- **Bước 4 — Thực thi nghiệp vụ & Giao dịch CSDL:** Mở ngữ cảnh `with transaction(write=True) as db:` để đảm bảo tính nguyên tử (`commit` khi hoàn tất, tự động `rollback` nếu phát sinh ngoại lệ).
- **Bước 5 — Chuẩn hóa Header phản hồi:** Trước khi trả kết quả về trình duyệt, middleware đính kèm `X-Request-ID`, `X-Content-Type-Options: nosniff` và phân tách chính sách `Cache-Control`: đặt `public, max-age=31536000, immutable` cho tài nguyên tĩnh `/assets/*` nhưng bắt buộc `no-store` cho mọi phản hồi API/HTML.

### 4.4. Xử lý nghiệp vụ và dữ liệu trọng tâm

- **Tách suy luận AI khỏi giao dịch CSDL để bảo vệ người dùng (`POST /api/predict`):** Quy trình được chia làm 3 pha rõ rệt: (Pha 1) Mở giao dịch đọc để xác định danh tính (`user` hoặc `guest`), kiểm tra nếu `Idempotency-Key` đã hoàn tất trước đó thì trả ngay kết quả cũ không tính phí lại, và kiểm tra hợp lệ danh sách mô hình; (Pha 2) Đóng giao dịch đọc và gọi `runner.prepare(...)` chạy suy luận LightGBM/LSTM/GRU bên ngoài CSDL nhằm không giữ khóa bảng và đảm bảo nếu mô hình báo lỗi `503` thì không có bất kỳ khoản trừ nào xảy ra; (Pha 3) Mở giao dịch ghi có khóa dòng (`lock=True`), kiểm tra lại số dư `user.balance >= cost` (hoặc ghi `GuestQuota` cho khách), sau đó lưu đồng thời `Prediction`, trừ `user.balance`, thêm bút toán `Ledger`, lưu `Idempotency` và ghi `Audit` trong cùng một lượt `commit`.
- **Đối soát thông báo nạp tiền giả lập bằng chữ ký HMAC-SHA256 (`POST /api/billing/sandbox-notification`):** Khi cấu hình `SANDBOX_PAYMENT_SECRET` (≥ 32 ký tự, bị cấm hoàn toàn khi `APP_ENV='production'`), endpoint tính mã xác thực thông điệp `HMAC-SHA256` trên toàn bộ chuỗi byte nguyên bản của thân yêu cầu, kiểm tra độ lệch thời gian không quá `300 giây` chống tấn công phát lại (*Replay Attack*), khóa dòng đơn hàng `Order`, kiểm tra khớp số tiền, kiểm tra hạn đơn `30 phút` và chỉ cộng token kèm bút toán `Ledger` một lần duy nhất.
- **Tuần tự hóa khóa dòng bảo vệ Quản trị viên cuối cùng:** Trong cả hai thao tác sửa quyền/khóa (`PATCH /api/admin/users/{id}`) và xóa mềm (`DELETE /api/admin/users/{id}`), máy chủ luôn khóa toàn bộ các dòng `role == 'admin'` theo thứ tự `ORDER BY User.id` trước khi kiểm tra số lượng Admin đang hoạt động (`not locked and not deleted`), ngăn chặn triệt để điều kiện tranh chấp (*Race Condition*) khi hai Admin cùng thao tác đồng thời.

### 4.5. Kết nối và thao tác Database

Mô-đun `backend/db.py` thiết lập lớp trừu tượng kết nối đa hệ quản trị cơ sở dữ liệu thông qua `create_engine` của SQLAlchemy 2.0 [5], [6]: hỗ trợ `pool_pre_ping=True` tự kiểm tra kết nối sống trước mỗi phiên làm việc; tự động đặt mức cô lập giao dịch `READ COMMITTED` khi kết nối MySQL 8 (`mysql+pymysql://...`); và khi chạy cục bộ với SQLite thì đăng ký sự kiện `connect` để cưỡng chế bật kiểm tra khóa ngoại `PRAGMA foreign_keys=ON` trên mọi kết nối vật lý, kết hợp lệnh `BEGIN IMMEDIATE` trong hàm ngữ cảnh `transaction(write=True)` để tuần tự hóa các giao dịch ghi:


**Trích đoạn backend/db.py & backend/app.py — Thiết lập Engine đa hệ quản trị và ngữ cảnh Transaction ACID:**

```python
# backend/db.py
def connect(url):
    engine = create_engine(
        url,
        pool_pre_ping=True,
        **({"isolation_level": "READ COMMITTED"} if url.startswith("mysql") else {}),
        connect_args=({"check_same_thread": False, "timeout": 20} if url.startswith("sqlite") else {}),
    )
    if engine.dialect.name == "sqlite":
        @event.listens_for(engine, "connect")
        def pragmas(connection, _):
            connection.execute("PRAGMA foreign_keys=ON")
    return engine, sessionmaker(engine, expire_on_commit=False)

# backend/app.py
@contextmanager
def transaction(write=False):
    with sessions() as db:
        try:
            if write and engine.dialect.name == "sqlite":
                db.execute(text("BEGIN IMMEDIATE"))
            yield db
            db.commit()
        except Exception:
            db.rollback()
            raise
```


### 4.6. Minh chứng các chức năng CRUD

Dưới đây trình bày đầy đủ bộ minh chứng thực nghiệm khép kín 3 tầng (**Giao diện Front-end thực tế** → **Đoạn mã xử lý Back-end trong `backend/app.py`** → **Kết quả bản ghi lưu trữ thực tế trong Database**) cho cả 4 nhóm thao tác nền tảng **Create – Read – Update – Delete** của hệ thống:


#### 4.6.1. Chức năng Create — Đăng ký tài khoản mới và khởi tạo phiên (POST /api/auth/register)


![Hình 26: Giao diện Front-end biểu mẫu Đăng ký tài khoản thành viên (/dang-ky)](report-assets/fig13_crud_create_ui.png)
*Hình 26: Giao diện Front-end biểu mẫu Đăng ký tài khoản thành viên (/dang-ky)*


**Minh chứng xử lý Back-end (backend/app.py, dòng 310–323) — Kiểm duyệt, băm Argon2id và tạo bản ghi User + Session:**

```python
@app.post("/api/auth/register", status_code=201)
def register(data: Registration, request: Request, response: Response):
    limit(request, data.email)
    password_hash = HASHER.hash(data.password)
    try:
        with transaction(True) as db:
            user = User(email=data.email.lower(), name=data.name, password_hash=password_hash)
            db.add(user)
            db.flush()
            login_session(db, response, user)
            return account(user)
    except IntegrityError:
        raise HTTPException(409)
```

**Giải thích kỹ thuật thao tác Create:** Khi người dùng nhập họ tên `Nguyễn Minh Anh`, email `minhanh@labanvang.vn` và mật khẩu `≥ 12 ký tự` trên trang `/dang-ky` rồi nhấn **Tạo tài khoản**, Front-end tự động lấy `X-CSRF-Token` và gửi `POST /api/auth/register`. Tại Back-end, lớp Pydantic `Registration` chuẩn hóa chuỗi, hàm `limit()` ghi nhận bộ đếm chống lạm dụng vào bảng `rate_buckets`, sau đó `HASHER.hash()` sinh chuỗi băm **Argon2id** kèm muối ngẫu nhiên. Trong một giao dịch ghi nguyên tử, bản ghi `User` mới được chèn vào bảng `users` (với `role='user'`, `balance=0`, `locked=0`, `deleted=0`), đồng thời `login_session()` chèn bản ghi phiên chứa mã băm `SHA-256` vào bảng `sessions` và thiết lập cookie `HttpOnly` `lbv_session` trả mã `201 Created` (Hình 27).


![Hình 27: Kết quả bản ghi mới khởi tạo trong bảng users (băm Argon2id) và bảng sessions (băm SHA-256) của Database](report-assets/fig14_crud_create_db.png)
*Hình 27: Kết quả bản ghi mới khởi tạo trong bảng users (băm Argon2id) và bảng sessions (băm SHA-256) của Database*


#### 4.6.2. Chức năng Read — Tra cứu danh sách và chi tiết lịch sử dự báo cá nhân (GET /api/predictions)


![Hình 28: Giao diện Front-end danh sách và trang chi tiết lịch sử dự báo (/lich-su-du-doan)](report-assets/fig15_crud_read_ui.png)
*Hình 28: Giao diện Front-end danh sách và trang chi tiết lịch sử dự báo (/lich-su-du-doan)*


**Minh chứng xử lý Back-end (backend/app.py, dòng 489–502) — Truy vấn lọc theo quyền sở hữu (Owner Isolation):**

```python
@app.get("/api/predictions")
def predictions(request: Request):
    with transaction() as db:
        user = current(db, request)
        return [p.payload for p in db.scalars(select(Prediction).where(Prediction.owner == user.id))]

@app.get("/api/predictions/{id}")
def prediction_detail(id: str, request: Request):
    with transaction() as db:
        user = current(db, request)
        item = db.get(Prediction, id)
        if not item or item.owner != user.id:
            raise HTTPException(404)
        return item.payload
```

**Giải thích kỹ thuật thao tác Read:** Khi thành viên mở trang `/lich-su-du-doan` hoặc nhấn vào xem chi tiết một phiên dự báo cụ thể, Front-end gửi yêu cầu `GET` kèm cookie phiên. Hàm `current(db, request)` xác thực phiên hợp lệ và truy vấn `select(Prediction).where(Prediction.owner == user.id)` sử dụng chỉ mục `ix_predictions_owner`. Đặc biệt, ở endpoint xem chi tiết `/api/predictions/{id}`, nếu bản ghi không tồn tại hoặc thuộc về tài khoản khác (`item.owner != user.id`), máy chủ chủ động trả cùng một mã `404 NOT_FOUND` thay vì `403` để ngăn kẻ tấn công dò quét sự tồn tại của mã dự báo (*ID Enumeration*) [7].


![Hình 29: Kết quả bản ghi JSON lưu trong bảng predictions và khóa chống trùng lặp trong bảng idempotency](report-assets/fig16_crud_read_db.png)
*Hình 29: Kết quả bản ghi JSON lưu trong bảng predictions và khóa chống trùng lặp trong bảng idempotency*


#### 4.6.3. Chức năng Update — Cập nhật hồ sơ cá nhân & Điều chỉnh số dư Ví Token (PATCH /api/auth/me, POST /api/admin/users/{id}/tokens)


![Hình 30: Giao diện Front-end cập nhật tên tài khoản (/tai-khoan) và hộp thoại Admin điều chỉnh số dư ví (/admin/users)](report-assets/fig17_crud_update_ui.png)
*Hình 30: Giao diện Front-end cập nhật tên tài khoản (/tai-khoan) và hộp thoại Admin điều chỉnh số dư ví (/admin/users)*


**Minh chứng xử lý Back-end (backend/app.py, dòng 359–364 & 664–687) — Khóa dòng cập nhật hồ sơ và điều chỉnh Token nguyên tử:**

```python
@app.patch("/api/auth/me")
def profile(data: Profile, request: Request):
    with transaction(True) as db:
        user = current(db, request, lock=True)
        user.name = data.name
        return account(user)

@app.post("/api/admin/users/{id}/tokens")
def adjust_tokens(id: str, data: Adjustment, request: Request):
    key = key_of(request)
    if data.delta == 0:
        raise HTTPException(422)
    with transaction(True) as db:
        actor = admin(db, request)
        target = db.scalar(select(User).where(User.id == id).with_for_update())
        if not target or target.deleted:
            raise HTTPException(404)
        fingerprint = digest(json.dumps({"userId": id, **data.model_dump()}, sort_keys=True))
        item = previous(db, actor.id, "adjustment", key, fingerprint)
        if item:
            return {"transactionId": item.result_id, "account": account(target)}
        if target.balance + data.delta < 0:
            raise HTTPException(402)
        ledger = Ledger(user_id=id, delta=data.delta, reason="Admin: " + data.reason, reference="adjust:" + uid())
        target.balance += data.delta
        db.add(ledger)
        db.flush()
        db.add(Idempotency(owner=actor.id, operation="adjustment", key=key, fingerprint=fingerprint, result_id=ledger.id))
        db.add(Audit(actor=actor.id, action="admin_token_adjustment",
                     details={"userId": id, "delta": data.delta, "reason": data.reason, "transactionId": ledger.id}))
        return {"transactionId": ledger.id, "account": account(target)}
```

**Giải thích kỹ thuật thao tác Update:** Hệ thống minh chứng hai dạng cập nhật điển hình: (1) Cập nhật thuộc tính đơn giản (`user.name`) trên chính hồ sơ người dùng có khóa dòng `lock=True`; và (2) Cập nhật số dư tài chính phức tạp từ trang Quản trị (`+20 token`), kết hợp nạp Simulator (`+10 token`) và khấu trừ dự báo (`-6 token`, `-2 token`). Hình 31 cho thấy số dư cuối trong bảng `users` (`22 token`) khớp tuyệt đối với tổng đại số các bút toán đối ứng trong bảng `ledger` (`+20 + 10 - 6 - 2 = 22`) và được lưu vết đầy đủ trong bảng `audit`.


![Hình 31: Kết quả đồng bộ số dư trong bảng users, các bút toán sổ cái ledger và nhật ký kiểm toán audit](report-assets/fig18_crud_update_db.png)
*Hình 31: Kết quả đồng bộ số dư trong bảng users, các bút toán sổ cái ledger và nhật ký kiểm toán audit*


#### 4.6.4. Chức năng Delete — Đăng xuất xóa phiên vật lý & Xóa mềm tài khoản người dùng (POST /api/auth/logout, DELETE /api/admin/users/{id})


![Hình 32: Giao diện Front-end hộp thoại xác nhận xóa mềm tài khoản người dùng trên trang Quản trị (/admin/users)](report-assets/fig19_crud_delete_ui.png)
*Hình 32: Giao diện Front-end hộp thoại xác nhận xóa mềm tài khoản người dùng trên trang Quản trị (/admin/users)*


**Minh chứng xử lý Back-end (backend/app.py, dòng 366–372 & 614–628) — Xóa vật lý bản ghi phiên và xóa mềm bảo toàn kế toán:**

```python
@app.post("/api/auth/logout", status_code=204)
def logout(request: Request, response: Response):
    with transaction(True) as db:
        current(db, request)
        db.execute(delete(Session).where(Session.token_hash == digest(request.cookies.get("lbv_session", ""))))
    response.delete_cookie("lbv_session", path="/")
    response.delete_cookie("lbv_csrf", path="/")

@app.delete("/api/admin/users/{id}", status_code=204)
def delete_user(id: str, request: Request):
    with transaction(True) as db:
        admins = list(db.scalars(select(User).where(User.role == "admin").order_by(User.id).with_for_update()))
        actor = admin(db, request)
        target = db.scalar(select(User).where(User.id == id).with_for_update())
        if not target:
            raise HTTPException(404)
        if target.id == actor.id or (target.role == "admin" and len([u for u in admins if not u.locked and not u.deleted]) <= 1):
            raise HTTPException(409)
        if not target.deleted:
            target.deleted, target.locked = True, True
            db.execute(delete(Session).where(Session.user_id == id))
            db.add(Audit(actor=actor.id, action="admin_user_deleted", details={"userId": id, "accounting_preserved": True}))
```

**Giải thích kỹ thuật thao tác Delete:** Hệ thống kết hợp chặt chẽ cả **xóa vật lý (*Hard Delete*)** và **xóa mềm (*Soft Delete*)** đúng theo chuẩn thiết kế CSDL tài chính [5]: đối với bảng `sessions`, hệ thống thực thi lệnh `DELETE FROM sessions` xóa cứng toàn bộ phiên của tài khoản bị thu hồi nhằm cắt đứt quyền truy cập tức thời; ngược lại, đối với bảng `users`, hệ thống cập nhật cờ `deleted = 1, locked = 1` thay vì xóa dòng vật lý để không phá vỡ khóa ngoại `user_id` của các bút toán lịch sử trong bảng `orders` và `ledger`, đồng thời ghi nhận sự kiện `admin_user_deleted` (`accounting_preserved: true`) vào bảng `audit` (Hình 33).


![Hình 33: Kết quả xóa sạch phiên trong bảng sessions và đánh dấu xóa mềm (deleted=1, locked=1) trong bảng users, audit](report-assets/fig20_crud_delete_db.png)
*Hình 33: Kết quả xóa sạch phiên trong bảng sessions và đánh dấu xóa mềm (deleted=1, locked=1) trong bảng users, audit*


## CHƯƠNG 5. CƠ SỞ DỮ LIỆU VÀ BẢO MẬT


### 5.1. Sơ đồ cơ sở dữ liệu

Lược đồ cơ sở dữ liệu của **La Bàn Vàng** được định nghĩa tập trung bằng các lớp thực thể SQLAlchemy 2.0 (`backend/db.py`), kiểm soát tiến hóa lược đồ thông qua hai bản ghi di trú Alembic (`0001_initial.py` và `0002_user_deleted.py`), đồng thời được xuất thành tệp kịch bản DDL chuẩn `la_ban_vang_schema.sql` đính kèm dự án. Trong khi mối quan hệ thực thể logic ERD đã được trình bày ở Hình 23 (Mục 2.9), Hình 34 dưới đây minh chứng lược đồ vật lý thực tế trích xuất trực tiếp từ từ điển hệ thống (`sqlite_master` và danh mục chỉ mục) ngay sau khi khởi tạo:


![Hình 34: Ảnh chụp lược đồ cơ sở dữ liệu vật lý thực tế (9 bảng nghiệp vụ, chỉ mục và alembic_version) sau khi khởi tạo](report-assets/fig21_db_schema_inspector.png)
*Hình 34: Ảnh chụp lược đồ cơ sở dữ liệu vật lý thực tế (9 bảng nghiệp vụ, chỉ mục và alembic_version) sau khi khởi tạo*


### 5.2. Mô tả các bảng và trường dữ liệu

Theo các nguyên tắc chuẩn hóa dạng chuẩn ba (3NF) và ràng buộc toàn vẹn miền giá trị (*Domain & Integrity Constraints*) trong giáo trình cơ sở dữ liệu của Silberschatz, Korth và Sudarshan [5], chi tiết cấu trúc của toàn bộ 9 bảng nghiệp vụ được đặc tả đầy đủ từ Bảng 7 đến Bảng 11:


**Bảng 7: Mô tả cấu trúc bảng users (Tài khoản người dùng và Quản trị viên)**

| Tên trường | Kiểu dữ liệu | Ràng buộc toàn vẹn | Ý nghĩa và quy tắc lưu trữ |
| --- | --- | --- | --- |
| id | VARCHAR(32) | PRIMARY KEY, NOT NULL | Định danh duy nhất UUIDv4 dạng chuỗi thập lục phân 32 ký tự |
| email | VARCHAR(254) | NOT NULL, UNIQUE | Địa chỉ email đăng nhập (luôn chuẩn hóa về chữ thường trước khi lưu) |
| name | VARCHAR(100) | NOT NULL | Họ và tên hiển thị của chủ tài khoản (1–100 ký tự) |
| password_hash | VARCHAR(255) | NOT NULL | Chuỗi băm mật khẩu Argon2id kèm tham số m=65536, t=3, p=2 và muối ngẫu nhiên |
| role | VARCHAR(10) | NOT NULL, CHECK ('user','admin') | Vai trò phân quyền trên máy chủ; mặc định khi đăng ký luôn là 'user' |
| balance | INTEGER | NOT NULL, CHECK (balance >= 0) | Số dư token hiện hành; ràng buộc CHECK ngăn số dư âm ngay tại tầng CSDL |
| locked | BOOLEAN | NOT NULL, DEFAULT 0 | Trạng thái khóa truy cập tạm thời (1 = đã khóa, từ chối mọi yêu cầu xác thực) |
| deleted | BOOLEAN | NOT NULL, DEFAULT 0 | Cờ xóa mềm (migration 0002) thu hồi quyền truy cập nhưng bảo toàn khóa ngoại kế toán |


**Bảng 8: Mô tả cấu trúc bảng sessions (Quản lý phiên đăng nhập và mã chống giả mạo CSRF)**

| Tên trường | Kiểu dữ liệu | Ràng buộc toàn vẹn | Ý nghĩa và quy tắc lưu trữ |
| --- | --- | --- | --- |
| token_hash | VARCHAR(64) | PRIMARY KEY, NOT NULL | Mã băm SHA-256 của cookie phiên lbv_session (server không lưu token gốc) |
| user_id | VARCHAR(32) | NOT NULL, FK -> users(id), INDEX | Khóa ngoại tham chiếu chủ sở hữu phiên; đánh chỉ mục phục vụ thu hồi hàng loạt |
| csrf_hash | VARCHAR(64) | NOT NULL | Mã băm SHA-256 của CSRF token gắn chặt với phiên đăng nhập tương ứng |
| expires_at | DATETIME | NOT NULL | Thời điểm hết hạn phiên tính theo giờ chuẩn UTC (mặc định +12 giờ từ lúc cấp) |


**Bảng 9: Mô tả cấu trúc bảng orders (Đơn nạp Token) và bảng ledger (Sổ cái biến động Token)**

| Bảng . Trường | Kiểu dữ liệu | Ràng buộc toàn vẹn | Ý nghĩa và quy tắc lưu trữ |
| --- | --- | --- | --- |
| orders.id | VARCHAR(32) | PRIMARY KEY, NOT NULL | Mã định danh duy nhất của đơn nạp token |
| orders.user_id | VARCHAR(32) | NOT NULL, FK -> users(id), INDEX | Tài khoản thành viên khởi tạo đơn nạp |
| orders.amount | INTEGER | NOT NULL, CHECK (20k..10M, %5000=0) | Số tiền thanh toán tính bằng VNĐ (bội số nguyên của 5.000 VNĐ) |
| orders.tokens | INTEGER | NOT NULL | Số lượng token quy đổi tương ứng (tokens = amount // 5000) |
| orders.method | VARCHAR(10) | NOT NULL, CHECK ('bank','momo') | Phương thức thanh toán người dùng lựa chọn |
| orders.status | VARCHAR(12) | NOT NULL, DEFAULT 'pending' | Trạng thái vòng đời đơn: pending, paid, failed, cancelled, expired |
| orders.created_at | DATETIME | NOT NULL | Thời điểm tạo đơn (dùng để kiểm tra ngưỡng hết hạn 30 phút) |
| ledger.id | VARCHAR(32) | PRIMARY KEY, NOT NULL | Mã bút toán sổ cái bất biến |
| ledger.user_id | VARCHAR(32) | NOT NULL, FK -> users(id), INDEX | Tài khoản phát sinh biến động số dư token |
| ledger.delta | INTEGER | NOT NULL | Giá trị thay đổi số dư (+n khi nạp/cấp phát, -n khi chạy dự báo hoặc thu hồi) |
| ledger.reason | VARCHAR(100) | NOT NULL | Diễn giải nghiệp vụ (prediction, sandbox_topup:`<id>`, Admin: `<lý do>`) |
| ledger.reference | VARCHAR(64) | NOT NULL, UNIQUE | Mã tham chiếu duy nhất chống cộng/trừ trùng lặp ở mức CSDL |
| ledger.created_at | DATETIME | NOT NULL | Thời điểm ghi nhận bút toán vào sổ cái (UTC) |


**Bảng 10: Mô tả cấu trúc bảng predictions (Lịch sử dự báo) và bảng idempotency (Khóa bất biến)**

| Bảng . Trường | Kiểu dữ liệu | Ràng buộc toàn vẹn | Ý nghĩa và quy tắc lưu trữ |
| --- | --- | --- | --- |
| predictions.id | VARCHAR(32) | PRIMARY KEY, NOT NULL | Mã phiên kết quả dự báo giá vàng |
| predictions.owner | VARCHAR(80) | NOT NULL, INDEX | Chủ sở hữu bản ghi: user.id (thành viên/Admin) hoặc guest:`<sha256>` (khách) |
| predictions.payload | JSON | NOT NULL | Đối tượng JSON lưu danh sách modelIds, horizon, points, rmseByDate, cost, issuedAt |
| idempotency.id | VARCHAR(32) | PRIMARY KEY, NOT NULL | Mã bản ghi kiểm soát tính bất biến của yêu cầu ghi |
| idempotency.owner | VARCHAR(80) | NOT NULL, UNIQUE (cụm uq_request) | Định danh chủ thể gửi yêu cầu (kết hợp cùng operation và key) |
| idempotency.operation | VARCHAR(20) | NOT NULL, UNIQUE (cụm uq_request) | Loại thao tác bảo vệ: predict, topup hoặc adjustment |
| idempotency.key | VARCHAR(128) | NOT NULL, UNIQUE (cụm uq_request) | Giá trị header Idempotency-Key do trình khách sinh ra |
| idempotency.fingerprint | VARCHAR(64) | NOT NULL | Mã băm SHA-256 của thân JSON chuẩn hóa; lệch nội dung cùng key sẽ trả HTTP 409 |
| idempotency.result_id | VARCHAR(32) | NOT NULL | Mã kết quả (prediction_id, order_id hoặc ledger_id) để hoàn trả khi phát lại |


**Bảng 11: Mô tả cấu trúc các bảng bảo mật phụ trợ: rate_buckets, guest_quotas và audit**

| Bảng . Trường | Kiểu dữ liệu | Ràng buộc toàn vẹn | Ý nghĩa và quy tắc lưu trữ |
| --- | --- | --- | --- |
| rate_buckets.key | VARCHAR(64) | PRIMARY KEY, NOT NULL | Mã băm SHA-256 của chuỗi định danh ip:`<địa_chỉ>` hoặc account:`<email>` |
| rate_buckets.count | INTEGER | NOT NULL, DEFAULT 0 | Số lần thử xác thực tích lũy trong cửa sổ 15 phút hiện tại |
| rate_buckets.expires_at | DATETIME | NOT NULL | Mốc hết hạn cửa sổ đếm để đặt lại bộ đếm về 0 |
| guest_quotas.id | VARCHAR(96) | PRIMARY KEY, NOT NULL | Khóa tổng hợp sha256(client_ip):YYYY-MM-DD giới hạn khách 1 lượt miễn phí/ngày |
| audit.id | VARCHAR(32) | PRIMARY KEY, NOT NULL | Mã sự kiện nhật ký kiểm toán |
| audit.actor | VARCHAR(80) | NOT NULL | Chủ thể thực hiện thao tác (user.id, guest:*, local-simulator, server-operator) |
| audit.action | VARCHAR(100) | NOT NULL | Tên hành động chuẩn hóa (admin_token_adjustment, admin_user_deleted, ...) |
| audit.details | JSON | NOT NULL | Thông tin ngữ cảnh chi tiết phục vụ truy vết bảo mật và đối soát |
| audit.created_at | DATETIME | NOT NULL | Thời điểm phát sinh sự kiện kiểm toán (UTC) |


### 5.3. Các câu lệnh SQL tiêu biểu

Toàn bộ kịch bản khởi tạo 9 bảng nằm trong tệp `la_ban_vang_schema.sql` (Phụ lục B). Đoạn mã dưới đây trích dẫn các câu lệnh DDL ràng buộc toàn vẹn và các câu lệnh DML tham số hóa tiêu biểu được SQLAlchemy 2.0 biên dịch khi vận hành hệ thống:


**Các câu lệnh SQL tiêu biểu (DDL khởi tạo ràng buộc & DML tham số hóa):**

```sql
-- 1. Khởi tạo bảng users với ràng buộc miền giá trị CHECK chống âm số dư và sai vai trò
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'user',
    balance INTEGER NOT NULL DEFAULT 0,
    locked BOOLEAN NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT 0,
    CONSTRAINT balance_nonnegative CHECK (balance >= 0),
    CONSTRAINT valid_role CHECK (role IN ('user', 'admin'))
);

-- 2. Truy vấn xác thực đăng nhập và khóa dòng kiểm tra số dư nguyên tử (MySQL 8 / SQLite)
SELECT id, email, name, password_hash, role, balance, locked, deleted
FROM users WHERE users.email = :email_1;

SELECT id, email, name, role, balance, locked, deleted
FROM users WHERE users.id = :id_1 FOR UPDATE;

-- 3. Khấu trừ phí dự báo và ghi bút toán đối ứng vào sổ cái ledger trong cùng Transaction
UPDATE users SET balance = :new_balance WHERE users.id = :user_id_1;
INSERT INTO ledger (id, user_id, delta, reason, reference, created_at)
VALUES (:id, :user_id, :delta, :reason, :reference, :created_at);

-- 4. Thu hồi tức thời toàn bộ phiên đăng nhập khi đổi mật khẩu hoặc xóa mềm tài khoản
DELETE FROM sessions WHERE sessions.user_id = :user_id_1;
```


### 5.4. Kiểm tra và xác thực dữ liệu đầu vào

Theo nguyên tắc *Never Trust Client Input* trong bảo mật ứng dụng web của Hoffman [7] và Stuttard & Pinto [8], kiểm tra phía trình duyệt chỉ đóng vai trò nâng cao trải nghiệm người dùng (UX), còn kiểm duyệt tại máy chủ mới là chốt chặn bảo mật thực chất. Hệ thống áp dụng cơ chế xác thực hai lớp chặt chẽ:

- **Lớp 1 — Xác thực phía Trình duyệt (Front-end Validation):** Biểu mẫu đăng ký/đăng nhập (`src/pages/Account.tsx`) cưỡng chế thuộc tính `type="email"`, `required`, kiểm tra độ dài mật khẩu `≥ 12 ký tự` trước khi gửi mạng; trang Ví token (`src/pages/Wallet.tsx`) kiểm tra `Number.isInteger(amount) && amount >= 20000 && amount % 5000 === 0`; trang Dự báo (`src/pages/Forecast.tsx`) đối chiếu danh sách phiên hỗ trợ `supportedSessions` từ catalog server thông qua `modelSupports()`.
- **Lớp 2 — Kiểm duyệt lược đồ nghiêm ngặt tại Máy chủ (Pydantic v2 Strict Schema):** Mọi mô hình dữ liệu đầu vào trong `backend/app.py` kế thừa từ lớp `Input` với `ConfigDict(extra='forbid', str_strip_whitespace=True)`. Cấu hình `extra='forbid'` chặn đứng hoàn toàn lỗ hổng **Mass Assignment** (ví dụ kẻ tấn công cố tình đính kèm `"role": "admin"` hoặc `"balance": 99999` vào JSON đăng ký/cập nhật hồ sơ sẽ nhận ngay mã lỗi `422 INVALID_INPUT`). Kiểu `StrictInt` từ chối sự ép kiểu ngầm định từ chuỗi hoặc số thực dấu phẩy động (`20000.5`), và biểu thức chính quy (`pattern`) khóa chặt tập giá trị cho phép.

**Trích đoạn backend/app.py (dòng 68–100 & 123–126) — Kiểm duyệt lược đồ đầu vào bằng Pydantic v2:**

```python
class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

class Credentials(Input):
    email: str = Field(min_length=3, max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    password: str = Field(min_length=12, max_length=128)

class Topup(Input):
    amount: StrictInt = Field(ge=20000, le=10000000)
    method: str = Field(pattern=r"^(bank|momo)$")

class Forecast(Input):
    modelIds: list[str] = Field(min_length=1, max_length=4)
    horizon: StrictInt = Field(ge=1, le=366)
    series: str = Field(pattern=r"^XAU/USD$")
    requested_horizon: str = Field(default="sessions", pattern=r"^(sessions|week|month|quarter|year)$")

class Adjustment(Input):
    delta: StrictInt = Field(ge=-100000, le=100000)
    reason: str = Field(min_length=3, max_length=100)
```


### 5.5. Nguy cơ SQL Injection

Theo phân tích kinh điển của Stuttard & Pinto trong *The Web Application Hacker's Handbook* [8] và Silberschatz et al. [5], **SQL Injection (SQLi)** phát sinh khi kênh dữ liệu không đáng tin cậy từ người dùng bị nối chuỗi trực tiếp vào kênh lệnh điều khiển SQL trước khi trình phân tích cú pháp (*SQL Parser*) của hệ quản trị cơ sở dữ liệu biên dịch cây thực thi. Ví dụ, với câu lệnh ghép chuỗi không an toàn `"SELECT * FROM users WHERE email = '" + email + "'"`, nếu kẻ tấn công truyền chuỗi `admin@labanvang.vn' OR '1'='1`, mệnh đề điều kiện trở thành hằng đúng (`TRUE`), làm thay đổi hoàn toàn cấu trúc ngữ pháp AST của câu truy vấn.

Đối với một nền tảng tích hợp tài khoản phân quyền và sổ cái tài chính như **La Bàn Vàng**, lỗ hổng SQL Injection nếu tồn tại sẽ dẫn tới bốn hậu quả nghiêm trọng: (1) Vượt qua cơ chế xác thực để chiếm đoạt phiên làm việc của Quản trị viên (`Authentication Bypass`); (2) Trích xuất trái phép dữ liệu lịch sử dự báo riêng tư của các thành viên khác trong bảng `predictions` (`Confidentiality Breach`); (3) Sửa đổi gian lận cột `balance` trong bảng `users` hoặc giả mạo bút toán trong `ledger` để sử dụng tài nguyên suy luận AI không giới hạn (`Data Tampering`); và (4) Xóa hoặc làm hỏng bảng phiên/nhật ký kiểm toán gây tê liệt dịch vụ.


### 5.6. Biện pháp phòng chống SQL Injection và các lỗ hổng Web liên quan

Hệ thống triển khai chiến lược phòng thủ nhiều lớp (*Defense in Depth*) [7], [8], [12] triệt tiêu tận gốc nguy cơ SQL Injection:

- **Sử dụng 100% Truy vấn Tham số hóa (Parameterized Queries / Prepared Statements) qua SQLAlchemy 2.0 ORM:** Toàn bộ các thao tác đọc/ghi trên 9 bảng trong `backend/app.py` và `backend/manage.py` đều được xây dựng bằng biểu thức đại số quan hệ kiểu hóa của SQLAlchemy (`select()`, `db.get()`, `delete()`, `db.add()`). Trình điều khiển `sqlite3` / `PyMySQL` gửi tách biệt khuôn mẫu câu lệnh SQL chứa ký hiệu giữ chỗ (`?` hoặc `%s`) và mảng giá trị tham số độc lập; do đó mọi ký tự đặc biệt như `'`, `--`, `;`, `UNION` trong dữ liệu đầu vào chỉ được xử lý như hằng chuỗi thuần túy, không bao giờ có khả năng thực thi như mã lệnh SQL [5], [8].
- **Cấm tuyệt đối việc ghép chuỗi SQL động từ dữ liệu người dùng:** Rà soát toàn bộ mã nguồn `backend/` xác nhận chỉ có duy nhất hai câu lệnh `text()` tĩnh cố định là `text("SELECT 1")` (kiểm tra kết nối sống tại `/api/health`) và `text("BEGIN IMMEDIATE")` (khóa ghi giao dịch SQLite), hoàn toàn không nhận bất kỳ biến ngoại lai nào.
- **Chống rò rỉ thông tin lỗi CSDL (Error Masking) & Chống duyệt đường dẫn tệp (Path Traversal):** Bộ xử lý ngoại lệ toàn cục ẩn hoàn toàn thông báo lỗi nội bộ của SQLite/MySQL (ngăn tấn công *Error-based SQLi*), chỉ ghi mã truy vết vào log máy chủ và trả `{code, traceId}` cho client. Ngoài ra, endpoint tải CSV gốc `/api/admin/data/raw/{filename}` dùng `path.resolve().is_relative_to(root)` kết hợp đối chiếu danh sách trắng `metadata['raw_files']` để chặn hoàn toàn tấn công `../`.

### 5.7. Minh chứng sử dụng Prepared Statements và Kiểm thử Bảo mật


**Minh chứng truy vấn tham số hóa (Bind Parameters) qua SQLAlchemy 2.0 ORM trong backend/app.py:**

```python
# 1. Tra cứu đăng nhập: SQLAlchemy biên dịch thành 'SELECT ... FROM users WHERE users.email = ?'
#    Tham số truyền riêng: ('x\'or\'1\'=\'1@labanvang.vn',) -> Trả None an toàn, không thể vượt xác thực
user = db.scalar(select(User).where(User.email == data.email.lower()))

# 2. Khóa hàng đơn nạp khi xử lý callback: biên dịch kèm bind parameter :id_1
order = db.scalar(select(Order).where(Order.id == event.orderId).with_for_update())

# 3. Xóa phiên khi thu hồi quyền hoặc đổi mật khẩu: biên dịch thành 'DELETE FROM sessions WHERE sessions.user_id = ?'
db.execute(delete(Session).where(Session.user_id == target.id))

# 4. Lọc danh sách tài khoản chưa xóa mềm trên trang Quản trị (giới hạn tối đa 100 bản ghi)
users = db.scalars(select(User).where(User.deleted == False).limit(100))
```

Hình 35 dưới đây ghi lại kết quả thực nghiệm bắn trực tiếp 4 mẫu tấn công (SQL Injection có khoảng trắng, SQL Injection lách qua regex email `x'OR'1'='1@labanvang.vn` để đi tới tầng Prepared Statement, Mass Assignment chèn `role='admin'`, và giả mạo yêu cầu thiếu `X-CSRF-Token`) vào máy chủ FastAPI thực tế, đặt cạnh báo cáo vượt qua tuyệt đối **22/22 bài kiểm thử bảo mật** (`backend/reports/security-tests.xml`) và **49/49 bài kiểm thử toàn hệ thống** (`backend/reports/final-tests.xml`):


![Hình 35: Minh chứng kiểm thử tấn công SQL Injection, Mass Assignment, CSRF trên API thực tế và kết quả Pytest 49/49](report-assets/fig22_security_pytest_proof.png)
*Hình 35: Minh chứng kiểm thử tấn công SQL Injection, Mass Assignment, CSRF trên API thực tế và kết quả Pytest 49/49*


## CHƯƠNG 6. TRIỂN KHAI VÀ SỬ DỤNG WEBSITE


### 6.1. Yêu cầu môi trường


**Bảng 12: Yêu cầu môi trường phần mềm cài đặt và vận hành hệ thống La Bàn Vàng**

| Thành phần | Phiên bản yêu cầu (theo README.md & Runbook) | Vai trò trong hệ thống |
| --- | --- | --- |
| Hệ điều hành & Shell | Windows 10/11 • PowerShell 5.1+ (hoặc pwsh 7+) | Thực thi kịch bản khởi chạy serve-local.ps1 và quản lý biến môi trường |
| Python Runtime | Python 3.11+ (đã kiểm chứng trên Python 3.11 – 3.14) | Vận hành máy chủ FastAPI/Uvicorn, Alembic và pipeline học máy PyTorch/LightGBM |
| Node.js & Trình quản lý gói | Node.js >= 22.12 • Corepack / pnpm 10.34.3 (hoặc npm) | Kiểm tra kiểu TypeScript, chạy unit test TSX và đóng gói giao diện Vite 8 |
| Hệ quản trị CSDL | SQLite 3 (mặc định local/test) hoặc MySQL Server 8.0+ | Lưu trữ 9 bảng dữ liệu tài khoản, phiên, đơn nạp, sổ cái, dự báo và kiểm toán |
| Trình duyệt Web | Google Chrome / Microsoft Edge phiên bản mới (Chromium) | Trải nghiệm ứng dụng SPA, chạy Playwright E2E và đo kiểm Google Lighthouse |


### 6.2. Hướng dẫn cài đặt Server và thư viện phụ thuộc

Tại thư mục gốc dự án sau khi sao chép mã nguồn từ kho lưu trữ Git, mở cửa sổ Windows PowerShell và thực hiện tuần tự các lệnh khởi tạo môi trường ảo Python cùng gói thư viện Node.js:


**Lệnh cài đặt môi trường ảo Python (.venv) và các gói phụ thuộc Front-end (PowerShell):**

```powershell
git clone https://github.com/Buigiahung1/d-n-D-o-n-V-ng-TG.git
Set-Location .\d-n-D-o-n-V-ng-TG

python -m venv .venv
& ".\.venv\Scripts\python.exe" -m pip install --upgrade pip
& ".\.venv\Scripts\python.exe" -m pip install -r backend/requirements-recurrent.txt

corepack enable
pnpm install --frozen-lockfile   # Hoặc sử dụng: npm install
```


### 6.3. Hướng dẫn cấu hình Database, Huấn luyện Bundle và Khởi tạo Admin

Hệ thống hỗ trợ linh hoạt hai chế độ lưu trữ CSDL (`README.md`): (Cách A) Kết nối **MySQL 8.0** thực tế bằng cách tạo tệp `backend/.env` (theo mẫu `backend/.env.example`, đã được `.gitignore` loại trừ khỏi Git để bảo vệ mật khẩu) với chuỗi kết nối `DATABASE_URL=mysql+pymysql://USER:PASSWORD@127.0.0.1:3306/la_ban_vang?charset=utf8mb4` (có thể nạp trực tiếp `la_ban_vang_schema.sql` hoặc chạy lệnh di trú Alembic); hoặc (Cách B) Sử dụng **SQLite mặc định** tại `backend/local.db` không cần cài đặt dịch vụ ngoài. Tiếp theo, khởi tạo lược đồ bảng, huấn luyện gói mô hình `artifacts/walkforward-v2` (từ 7 tệp `data/raw/xauusd-daily-2020..2026.csv`) và tạo tài khoản Quản trị viên đầu tiên qua CLI vận hành:


**Lệnh nâng cấp lược đồ Alembic, huấn luyện mô hình Walk-Forward v2 và khởi tạo tài khoản Admin:**

```powershell
# 1. Nâng cấp lược đồ CSDL lên phiên bản mới nhất (0002)
& ".\.venv\Scripts\python.exe" -m alembic -c backend/alembic.ini upgrade head

# 2. Huấn luyện bundle mô hình thực nghiệm 1–7 phiên (nếu chưa có sẵn thư mục artifacts/walkforward-v2)
& ".\.venv\Scripts\python.exe" -m backend.train_walkforward --output artifacts/walkforward-v2

# 3. Khởi tạo tài khoản Quản trị viên (nhập mật khẩu ẩn >= 12 ký tự trực tiếp trên terminal)
& ".\.venv\Scripts\python.exe" -m backend.manage create-admin `
  --email "admin@example.test" --name "Local Admin" 
```


### 6.4. Hướng dẫn đóng gói và khởi chạy Website

Để vận hành hệ thống hoàn chỉnh với xác thực thật, CSDL thật và suy luận AI thật trên cùng một nguồn gốc (*same-origin*), tiến hành kiểm tra kiểu tĩnh, đóng gói bản sản xuất Front-end vào thư mục `dist/`, quét an toàn gói mã bằng `scripts/check-production.mjs` và khởi chạy máy chủ tại cổng `8010`:


**Lệnh đóng gói Production SPA và khởi chạy máy chủ hợp nhất tại http://127.0.0.1:8010/:**

```powershell
$env:VITE_USE_MOCKS = "false"
$env:VITE_API_BASE_URL = "/api"
npm run typecheck
npm run build
node scripts/check-production.mjs

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\serve-local.ps1 -Port 8010
```


> **Lưu ý kỹ thuật về tên miền Cookie phiên:**  
> Cookie xác thực HttpOnly (lbv_session) được trình duyệt cô lập riêng theo từng hostname. Người dùng nên sử dụng thống nhất một địa chỉ (ví dụ luôn mở http://127.0.0.1:8010/ hoặc luôn mở http://localhost:8010/) trong suốt phiên làm việc; có thể kiểm tra nhanh trạng thái sẵn sàng tại http://127.0.0.1:8010/api/health và tài liệu OpenAPI tương tác tại http://127.0.0.1:8010/api/docs.


### 6.5. Hướng dẫn sử dụng các chức năng chính

- **Theo dõi thị trường & Tra cứu lịch sử (`/`, `/gia-vang`):** Quan sát thẻ giá vàng giao ngay `XAU/USD` ở đầu trang (cập nhật từ Gold API, hiển thị rõ độ trễ và biên độ phiên), sử dụng máy tính quy đổi khối lượng vàng sang `VND/lượng`, hoặc chuyển đổi giữa chế độ biểu đồ Đường (*Close*) và Nến (*OHLC*) theo khung `1T`, `3T`, `6T`, `1N`, `Tất cả` trên chuỗi lịch sử CSV.
- **Chạy dự báo AI & Xem lịch sử (`/du-doan`, `/lich-su-du-doan`):** Khách chưa đăng nhập được chạy thử `LightGBM` mốc `1 phiên` (0 token, 1 lần/ngày). Thành viên sau khi đăng nhập và có số dư token có thể chọn chế độ **1 mô hình (2 token)** hoặc **so sánh 3 mô hình (6 token)** trên mốc **1–7 phiên**, nhấn **Chạy dự báo** để nhận đồ thị xu hướng kèm dải tham khảo `±1×RMSE`, sau đó mở lại bất kỳ lúc nào tại mục **Lịch sử dự báo**.
- **Đối chiếu mô hình (`/mo-hinh`):** Chọn mốc đánh giá từ `1 phiên` đến `7 phiên`, bật/tắt đường cơ sở `Naive` hoặc chuyển giữa chế độ xem *Mức giá* và *Độ lệch dự báo* để kiểm tra trực quan sai số thực tế trên tập kiểm tra năm 2026.
- **Quản lý Ví Token & Quản trị hệ thống (`/token`, `/admin`):** Thành viên kiểm tra số dư và sổ cái biến động tại `/token`. Quản trị viên đăng nhập qua cổng `/dang-nhap-admin` để vào `/admin/users` thêm/sửa/khóa/xóa mềm tài khoản, chọn **Điều chỉnh ví** để cấp/thu hồi token có lý do kiểm toán, kiểm tra tệp dữ liệu tại `/admin/data` và rà soát toàn bộ nhật ký bảo mật tại khung **Nhật ký quản trị**.

## CHƯƠNG 7. ĐÁNH GIÁ WEBSITE BẰNG LIGHTHOUSE


### 7.1. Môi trường và phương pháp đánh giá

Quá trình kiểm toán hiệu năng và chất lượng ứng dụng web được thực hiện trực tiếp trên bản đóng gói sản xuất (*Production Build*, tắt hoàn toàn mock) phục vụ qua máy chủ hợp nhất tại địa chỉ `http://127.0.0.1:8010/`, tuân thủ nghiêm ngặt hướng dẫn đo lường chuẩn của Google Chrome Lighthouse [13] để đảm bảo tính khách quan và khả năng tái lập giữa hai lần đo **Trước tối ưu** và **Sau tối ưu**:

- **URL trang đánh giá cố định:** `http://127.0.0.1:8010/` (Trang Tổng quan thị trường — trang đích đầu tiên người dùng truy cập với đầy đủ biểu đồ Recharts và dải KPI).
- **Trình duyệt & Chế độ cô lập:** Google Chrome `158.0.8127.37` ở chế độ cửa sổ ẩn danh sạch (*Fresh Incognito Context*, không tiện ích mở rộng, xóa sạch bộ nhớ đệm trước lần tải đầu).
- **Cấu hình phần cứng giả lập đồng nhất:** Cùng kích thước khung nhìn Desktop (`1440×900 px`, `deviceScaleFactor = 2`) và bật điều tiết vi xử lý **4× CPU Slowdown** qua Chrome DevTools Protocol (`Emulation.setCPUThrottlingRate`) nhằm đo chính xác thời gian nghẽn luồng chính (`Total Blocking Time — TBT`) khi trình duyệt phân tích gói JavaScript.

### 7.2. Kết quả Performance

Ở trạng thái cơ sở **Trước tối ưu**, điểm số **Performance đạt `78/100`**: mặc dù thời gian hiển thị nội dung đầu tiên (`FCP = 956 ms`) và phần tử lớn nhất (`LCP = 956 ms`) ở mức khá nhờ máy chủ nội bộ phản hồi nhanh, chỉ số **Total Blocking Time (`TBT = 282 ms`)** và độ dịch chuyển bố cục tích lũy (`CLS = 0.0151`) bị kéo giảm đáng kể do trình duyệt phải tải và biên dịch một tệp JavaScript đơn khối duy nhất `index-B9mydACA.js` nặng tới **`999,89 kB`** (`976,5 KiB`, vượt gần gấp đôi ngưỡng cảnh báo `500 kB` của Vite), đồng thời mọi tài nguyên tĩnh bị ép `Cache-Control: no-store`. **Sau khi tối ưu**, điểm số **Performance tăng vọt lên `97/100`**: tệp khởi chạy `index-qQgo3aFl.js` giảm **92,8%** xuống chỉ còn **`72,42 kB`** (`gzip: 21,43 kB`), giúp `FCP` giảm xuống **`817 ms`**, `LCP` đạt **`180 ms`**, `TBT` giảm hơn một nửa còn **`137 ms` (−51,4%)** và `CLS` triệt tiêu hoàn toàn về **`0.0000`**.


### 7.3. Kết quả Accessibility

Ở lần đo **Trước tối ưu**, hệ thống đạt **`92/100`** điểm **Accessibility** nhờ mã nguồn đã tuân thủ tốt nhiều quy tắc ngữ nghĩa HTML5 [2]: khai báo `<html lang="vi">`, gắn đầy đủ `aria-label` cho toàn bộ nút biểu tượng (`Mở menu`, `Đóng menu`, `Thao tác <tên>`, nút chuyển chủ đề Sáng/Tối — ghi nhận `0` nút thiếu nhãn và `0` ô nhập liệu thiếu `<label>`), đồng thời tôn trọng `prefers-reduced-motion`. Điểm trừ duy nhất nằm ở tiêu chí **`bypass`**: trang thiếu liên kết *Skip to content* khiến người dùng điều hướng bằng bàn phím phải nhấn phím `Tab` qua toàn bộ 8 mục trên Sidebar trước khi vào vùng nội dung chính. **Sau khi bật liên kết bỏ qua điều hướng**, điểm **Accessibility đạt tuyệt đối `100/100`**.


### 7.4. Kết quả Best Practices

Ở lần đo **Trước tối ưu**, điểm **Best Practices đạt `96/100`**: máy chủ đã gửi header chống đánh hơi kiểu nội dung `X-Content-Type-Options: nosniff`, cookie xác thực đặt cờ `HttpOnly` và `SameSite=Lax`, không sử dụng API trình duyệt lỗi thời và không đính kèm sourcemap nội tuyến trong bản build sản xuất. **Sau khi chuẩn hóa chính sách bộ nhớ đệm và loại bỏ yêu cầu mạng dư thừa khi ngoại tuyến**, điểm **Best Practices đạt `100/100`**.


### 7.5. Kết quả SEO

Ở lần đo **Trước tối ưu**, dù trang đã có đầy đủ thẻ `<title>La Bàn Vàng</title>`, `<meta name="viewport">`, `<meta name="description">` và thẻ OpenGraph, điểm **SEO bị tụt mạnh xuống chỉ còn `69/100`**. Nguyên nhân cốt lõi được phát hiện là tệp cấu hình `.figma/make/site.json` đặt `"robots": { "index": false }`, khiến plugin đóng gói tự động chèn `<meta name="robots" content="noindex, nofollow">` vào `dist/index.html` và phát sinh tệp `/robots.txt` chứa lệnh cấm `Disallow: /`, vi phạm nghiêm trọng tiêu chí sống còn `is-crawlable` của Google Lighthouse [13]. **Sau khi khắc phục cấu hình lập chỉ mục**, điểm **SEO tăng từ `69` lên `100/100`**.


### 7.6. Phân tích các vấn đề kỹ thuật được Lighthouse phát hiện

Tổng hợp từ báo cáo kiểm toán trước tối ưu (Hình 36), 04 vấn đề kỹ thuật cụ thể và nguyên nhân gốc rễ trong mã nguồn được xác định như sau:

- **Vấn đề 1 — Gói JavaScript khởi chạy đơn khối quá lớn (`999,89 kB` > `500 kB`, cảnh báo `bootup-time` & `unused-javascript`):** Trong `src/app/routes.tsx` ban đầu, tất cả 11 component trang (`Dashboard`, `GoldPrices`, `Forecast`, `Models`, `WalletPage`, `Checkout`, `Account`, `Auth`, `Guide`, `About`, `Admin`) đều được nạp tĩnh (*static import*) ở đầu tệp, và `vite.config.ts` chưa khai báo chiến lược `manualChunks`. Hậu quả là toàn bộ mã quản trị Admin, trang Ví và thư viện đồ thị `recharts` bị nén chung vào một tệp duy nhất xấp xỉ 1 MB, gây tốn thời gian phân tích cú pháp trên luồng chính (`TBT = 282 ms`, `651` nút DOM ban đầu).
- **Vấn đề 2 — Chặn máy tìm kiếm thu thập dữ liệu (`is-crawlable` thất bại do `noindex` & `Disallow: /`):** Cờ `robots.index = false` trong `.figma/make/site.json` kích hoạt hàm `figmaSiteConfiguration()` trong `vite.config.ts` (dòng 102 & 138–140) sinh đồng thời thẻ meta `noindex, nofollow` và tệp `robots.txt` chặn toàn bộ đường dẫn.
- **Vấn đề 3 — Chính sách bộ nhớ đệm `Cache-Control: no-store` áp nhầm lên tài nguyên tĩnh `/assets/*` (`uses-long-cache-ttl`):** Middleware `guard` trong `backend/app.py` (dòng 193) gán cứng `Cache-Control: no-store` cho mọi phản hồi mà không phân biệt giữa JSON nhạy cảm của `/api/*` với các tệp `.js`, `.css` trong `/assets/` vốn đã có hậu tố mã băm bất biến theo nội dung (ví dụ `index-qQgo3aFl.js`), buộc trình duyệt phải tải lại gần 1 MB tài nguyên ở mỗi lần mở trang.
- **Vấn đề 4 — Thiếu liên kết bỏ qua khối điều hướng lặp lại (`bypass` Accessibility):** Thuộc tính `accessibility.addBypassLinks` trong `.figma/make/site.json` đang đặt `false`, làm thiếu thẻ neo `<a class="figma-bypass-link" href="#root">Skip to content</a>` ở đầu `<body>`.

### 7.7. Giải pháp cải thiện đã triển khai trực tiếp vào mã nguồn

Nhóm đã thực hiện đồng bộ 04 cải tiến kỹ thuật trực tiếp trên mã nguồn dự án và kiểm chứng lại bằng `npm run typecheck`, `npm run build` và `check-production.mjs`:

- **Giải pháp 1 — Áp dụng Route-level Code-Splitting (`React.lazy` + `Suspense`) và Rollup `manualChunks`:** Tách riêng thành phần bảo vệ tuyến đường sang `src/pages/ProtectedRoute.tsx`, chuyển toàn bộ các trang phụ trong `src/app/routes.tsx` sang `lazy(() => import(...))` bọc trong `<PageLoader>`, đồng thời cấu hình `manualChunks` trong `vite.config.ts` để tách riêng `vendor-react` (`299,44 kB`), `vendor-charts` (`486,41 kB`), `vendor-icons` (`18,78 kB`) và 8 gói trang độc lập (`0,6 kB – 25,4 kB`).
- **Giải pháp 2 & 4 — Mở lập chỉ mục SEO và bật liên kết Bypass A11y trong `.figma/make/site.json`:** Chuyển `"robots": { "index": true }` và `"accessibility": { "addBypassLinks": true }`, qua đó loại bỏ hoàn toàn thẻ `noindex` và tự động chèn liên kết ẩn hiện khi nhận tiêu điểm bàn phím (`.figma-bypass-link:focus`).
- **Giải pháp 3 — Phân tách thông minh Header `Cache-Control` trong `backend/app.py`:** Cấp phát `public, max-age=31536000, immutable` riêng cho đường dẫn bắt đầu bằng `/assets/`, trong khi giữ nguyên `no-store` nghiêm ngặt cho toàn bộ `/api/*` và tài liệu gốc `index.html`.

**Trích đoạn cải tiến thực tế trong vite.config.ts và backend/app.py phục vụ tối ưu hóa Lighthouse:**

```typescript
// 1. vite.config.ts — Phân tách gói thư viện nền tảng dưới ngưỡng 500 kB
build: {
  sourcemap: emitSourcemaps ? 'inline' : false,
  minify: !emitSourcemaps,
  rollupOptions: {
    output: {
      manualChunks(id) {
        if (id.includes('node_modules')) {
          if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts'
          if (id.includes('lucide-react')) return 'vendor-icons'
          if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) return 'vendor-react'
        }
      },
    },
  },
},

# 2. backend/app.py — Phân tách Cache-Control bảo mật cho API và lưu đệm bất biến cho /assets/*
cache_policy = ("public, max-age=31536000, immutable"
                if request.url.path.startswith("/assets/") else "no-store")
response.headers.update({"X-Request-ID": trace, "Cache-Control": cache_policy,
                         "X-Content-Type-Options": "nosniff"})
```


### 7.8. So sánh kết quả trước và sau tối ưu


**Bảng 13: Bảng đối chiếu chi tiết kết quả đánh giá Lighthouse và Web Vitals trước và sau tối ưu**

| Tiêu chí / Chỉ số kỹ thuật | Trước tối ưu (Baseline) | Sau tối ưu (Optimized) | Mức cải thiện đạt được |
| --- | --- | --- | --- |
| Điểm Performance | 78 / 100 | 97 / 100 | +19 điểm (lên ngưỡng Xanh >= 90) |
| Điểm Accessibility | 92 / 100 | 100 / 100 | +8 điểm (bổ sung Bypass Link chuẩn WCAG) |
| Điểm Best Practices | 96 / 100 | 100 / 100 | +4 điểm (chuẩn hóa caching & tài nguyên) |
| Điểm SEO | 69 / 100 | 100 / 100 | +31 điểm (gỡ bỏ noindex & Disallow: /) |
| Kích thước tệp Entry JS (index.js) | 999,89 kB (1 chunk duy nhất) | 72,42 kB (gzip: 21,43 kB) | Giảm 92,8% dung lượng chunk khởi chạy |
| First Contentful Paint (FCP, 4× CPU) | 956 ms | 817 ms | Nhanh hơn 139 ms (-14,5%) |
| Largest Contentful Paint (LCP, 4× CPU) | 956 ms | 180 ms | Nhanh hơn 776 ms (-81,2%) |
| Total Blocking Time (TBT, 4× CPU) | 282 ms | 137 ms | Giảm 145 ms nghẽn luồng chính (-51,4%) |
| Cumulative Layout Shift (CLS) | 0.0151 | 0.0000 | Ổn định bố cục tuyệt đối (0 dịch chuyển) |
| Header Cache-Control trên /assets/* | no-store | public, max-age=31536000, immutable | Lưu đệm tức thời ở các lượt tải kế tiếp |


![Hình 36: Báo cáo đánh giá Lighthouse / Chrome DevTools Audit TRƯỚC khi tối ưu tại http://127.0.0.1:8010/](report-assets/fig23_lighthouse_before.png)
*Hình 36: Báo cáo đánh giá Lighthouse / Chrome DevTools Audit TRƯỚC khi tối ưu tại http://127.0.0.1:8010/*


![Hình 37: Báo cáo đánh giá Lighthouse / Chrome DevTools Audit SAU khi tối ưu tại http://127.0.0.1:8010/ (cùng điều kiện đo)](report-assets/fig24_lighthouse_after.png)
*Hình 37: Báo cáo đánh giá Lighthouse / Chrome DevTools Audit SAU khi tối ưu tại http://127.0.0.1:8010/ (cùng điều kiện đo)*


## CHƯƠNG 8. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN


### 8.1. Kết quả đạt được

Đồ án **Xây dựng Website theo dõi và dự đoán giá vàng (La Bàn Vàng)** đã hoàn thành trọn vẹn mục tiêu thiết kế và hiện thực hóa một ứng dụng web 3 tầng hiện đại, an toàn và có độ tin cậy kỹ thuật cao:

- **Hoàn thiện kiến trúc Full-stack chuẩn mực:** Kết hợp mượt mà giao diện SPA React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (đã tối ưu code-splitting đạt điểm Lighthouse `97 / 100 / 100 / 100`) với tầng dịch vụ FastAPI + SQLAlchemy 2.0 + Alembic trên lược đồ 9 bảng chuẩn hóa.
- **Đảm bảo tính toàn vẹn bảo mật và giao dịch tài chính:** Triển khai đầy đủ băm mật khẩu Argon2id chống timing attack, phiên `HttpOnly` lưu mã băm `SHA-256`, bảo vệ kép `Origin` + `X-CSRF-Token`, giới hạn tốc độ bền vững `rate_buckets`, chống trừ phí kép bằng `Idempotency-Key` và xóa mềm tài khoản bảo toàn sổ kế toán `ledger`.
- **Xây dựng thành công Pipeline dữ liệu và đánh giá Walk-Forward chống Data Leakage:** Làm sạch tuyệt đối **1.798/1.798 phiên `XAU/USD`** (`2020–2026`), đóng gói thành công bundle `artifacts/walkforward-v2` cho 5 mô hình (`Naive`, `LightGBM`, `LSTM`, `GRU`, `Ensemble`) trên đầy đủ **7 chân trời dự báo (1–7 phiên)** có kiểm chứng mã băm `SHA-256` (Hình 38).
- **Hệ thống kiểm thử tự động bao phủ sâu rộng:** Đạt tổng cộng **91/91 kịch bản kiểm thử tự động vượt qua (`0` lỗi)** gồm `49/49` bài kiểm thử Back-end & chống rò rỉ dữ liệu, `35/35` bài kiểm thử đơn vị Front-end và `7/7` kịch bản trình duyệt Playwright End-to-End đa kích thước màn hình.

![Hình 38: Đối chiếu thực nghiệm sai số RMSE (USD/troy oz) của 5 mô hình dự báo qua các mốc 1–7 phiên trên tập hồi cứu 2026](report-assets/fig25_ml_walkforward.png)
*Hình 38: Đối chiếu thực nghiệm sai số RMSE (USD/troy oz) của 5 mô hình dự báo qua các mốc 1–7 phiên trên tập hồi cứu 2026*


### 8.2. Những chức năng chưa hoàn thiện

Đối chiếu trung thực với danh mục kiểm soát phát hành sản xuất (`docs/release-gate.json` và `docs/release-report.md`), phiên bản hiện tại vẫn giữ trạng thái thử nghiệm cục bộ (`LOCAL_PARTIAL_ONLY`) đối với 03 hạng mục chưa mở công khai:

- **Các chân trời dự báo dài hạn (`1 tháng`, `3 tháng`, `1 năm`):** Giao diện chủ động khóa nút chạy và API trả `503 MODEL_NOT_READY` (không trừ token) do tập dữ liệu theo năm chưa đủ số lượng mẫu fold kiểm định độc lập tối thiểu (`>= 30` quan sát không chồng lấn) cho các mốc xa.
- **Tích hợp cổng thanh toán ngân hàng / ví điện tử thật:** Biến cấu hình `PAYMENTS_ENABLED` đang khóa ở giá trị `false`; hệ thống mới dừng ở bộ mô phỏng nội bộ ký `HMAC-SHA256` (`environment: local-simulator`) chứ chưa kết nối hợp đồng merchant thật với MoMo hay cổng VietQR ngân hàng.
- **Kiểm chứng vận hành trên môi trường Staging HTTPS & MySQL thực tế:** Dù mã nguồn đã cài đặt đầy đủ trình điều khiển `PyMySQL`, mức cô lập `READ COMMITTED` và kiểm tra bắt buộc `COOKIE_SECURE=true` ở staging/production (`backend/settings.py`), toàn bộ bài kiểm thử tự động hiện mới thực thi trên SQLite cục bộ.

### 8.3. Hạn chế của hệ thống

- **Giới hạn dự báo của mô hình chuỗi thời gian đơn biến trước tính chất bước ngẫu nhiên của giá vàng:** Như thể hiện minh bạch trên Hình 38, trong tất cả các mốc từ `1` đến `7 phiên` trên tập kiểm tra 2026 (`n = 230..236`), chưa mô hình học máy nào vượt qua baseline **Naive** theo chỉ số `RMSE` (tại mốc 1 phiên: `Naive RMSE = 81,00 USD/oz` so với `LightGBM = 81,35 USD/oz`, `Ensemble = 81,71 USD/oz`, `GRU = 83,76 USD/oz`, `LSTM = 86,38 USD/oz`). Nguyên nhân là chuỗi giá đóng cửa ngắn hạn chịu chi phối mạnh bởi cú sốc tin tức vĩ mô tức thời chưa có mặt trong tập đặc trưng OHLC lịch sử.
- **Tính chất hồi cứu của tập đánh giá năm 2026 và giả định lịch giao dịch:** Dữ liệu năm 2026 đã từng xuất hiện trong các vòng phát triển trước nên chỉ mang giá trị *đánh giá hồi cứu (retrospective backtest)*; đồng thời thời điểm công bố giá đóng cửa (`20:00 UTC`, khả dụng `21:00 UTC`) và ngày nghỉ lễ nguồn dữ liệu vẫn đang dùng giả định ngày làm việc thứ Hai–thứ Sáu.
- **Cơ chế suy luận đồng bộ trong tiến trình Web:** Endpoint `POST /api/predict` hiện thực thi suy luận đồng bộ rồi mới mở giao dịch ghi; nếu tiến trình máy chủ bị ngắt điện đột ngột đúng vào mili-giây giữa lúc suy luận xong và trước khi commit CSDL, khách hàng không mất tiền nhưng phải bấm gửi lại yêu cầu.

### 8.4. Hướng phát triển trong tương lai

- **Mở rộng đặc trưng kinh tế vĩ mô đa biến có kiểm soát thời điểm công bố (*Point-in-Time Vintage Features*):** Bổ sung chỉ số sức mạnh đồng bạc xanh (`DXY`), lợi suất trái phiếu kho bạc Mỹ kỳ hạn 10 năm (`US10Y`), lãi suất điều hành FED và chỉ số cảm xúc tin tức tài chính nhằm cải thiện năng lực dự báo vượt ngưỡng Naive ở các chân trời trung hạn.
- **Tách hàng đợi tác vụ suy luận bất đồng bộ (Celery / Redis Worker Queue):** Chuyển bước chạy mô hình sang tiến trình worker độc lập kết hợp cơ chế tạm giữ hạn mức (*Token Reservation / Outbox Pattern*) để tăng khả năng chịu tải đồng thời cao.
- **Hoàn tất toàn bộ 11 cổng kiểm định phát hành (`Release Gate`):** Triển khai hệ thống lên hạ tầng đám mây với MySQL 8 Managed Service, cấu hình Reverse Proxy Nginx/HTTPS, xác thực webhook sandbox chính thức của cổng thanh toán được cấp phép và thiết lập giám sát sao lưu định kỳ.

### 8.5. Đánh giá mức độ đóng góp của từng thành viên


**Bảng 14: Đánh giá mức độ hoàn thành và đóng góp thực tế của từng thành viên**

| STT | Họ và tên | MSSV | Kết quả công việc thực tế đã hoàn thành | Đánh giá (%) |
| --- | --- | --- | --- | --- |
| 1 | [Thành viên 1] | [MSSV 1] | Hoàn thành giao diện 9 nhóm route React 19 / Tailwind v4, biểu đồ Recharts, Responsive 390/768/1440px, tối ưu code-splitting đạt Lighthouse 97–100 | [100%] |
| 2 | [Thành viên 2] | [MSSV 2] | Hoàn thành 28 REST endpoints FastAPI, xác thực Argon2id, phiên SHA-256, middleware Origin/CSRF, Idempotency-Key & Simulator nạp token HMAC | [100%] |
| 3 | [Thành viên 3] | [MSSV 3] | Hoàn thành bộ sơ đồ UML (Use Case, Activity, Sequence, Class, ERD), mô hình SQLAlchemy 2.0 ORM, Alembic 0001–0002 & la_ban_vang_schema.sql | [100%] |
| 4 | [Thành viên 4] | [MSSV 4] | Hoàn thành pipeline làm sạch 1.798 phiên CSV, bundle Walk-Forward v2 (1–7 phiên), bộ 91 bài kiểm thử Pytest/Playwright/TSX & biên soạn báo cáo | [100%] |


## TÀI LIỆU THAM KHẢO

**A. Giáo trình và Sách chuyên ngành (Lập trình Web, Mô hình hóa UML, Kiến trúc REST, CSDL & Bảo mật):**

[1] L. Richardson, M. Amundsen, and S. Ruby, *RESTful Web APIs: Services for a Changing World*, 1st ed. Sebastopol, CA, USA: O'Reilly Media, 2013.

[2] J. N. Robbins, *Learning Web Design: A Beginner's Guide to HTML, CSS, JavaScript, and Web Graphics*, 5th ed. Sebastopol, CA, USA: O'Reilly Media, 2018.

[3] D. Flanagan, *JavaScript: The Definitive Guide — Master the World's Most-Used Programming Language*, 7th ed. Sebastopol, CA, USA: O'Reilly Media, 2020.

[4] A. Banks and E. Porcello, *Learning React: Modern Patterns for Developing React Apps*, 2nd ed. Sebastopol, CA, USA: O'Reilly Media, 2020.

[5] A. Silberschatz, H. F. Korth, and S. Sudarshan, *Database System Concepts*, 7th ed. New York, NY, USA: McGraw-Hill Education, 2020.

[6] B. Lubanovic, *FastAPI: Modern Python Web Development*, 1st ed. Sebastopol, CA, USA: O'Reilly Media, 2023, ISBN: 978-1-098-13550-8.

[7] A. Hoffman, *Web Application Security: Exploitation and Countermeasures for Modern Web Applications*, 2nd ed. Sebastopol, CA, USA: O'Reilly Media, 2024.

[8] D. Stuttard and M. Pinto, *The Web Application Hacker's Handbook: Finding and Exploiting Security Flaws*, 2nd ed. Indianapolis, IN, USA: Wiley, 2011.

[9] M. Fowler, *UML Distilled: A Brief Guide to the Standard Object Modeling Language*, 3rd ed. Boston, MA, USA: Addison-Wesley, 2003, ISBN: 978-0-321-19368-1.

**B. Tài liệu đặc tả công nghệ và tiêu chuẩn kỹ thuật chính thức:**

[10] React Team & Remix Software, *React 19 Documentation & React Router v7 Guides*, 2025. [Online]. Available: https://react.dev/ , https://reactrouter.com/

[11] S. Ramírez et al., *FastAPI & Pydantic v2 Official Documentation*, 2025. [Online]. Available: https://fastapi.tiangolo.com/ , https://docs.pydantic.dev/

[12] OWASP Foundation, *SQL Injection Prevention, Cross-Site Request Forgery (CSRF) Prevention & Password Storage Cheat Sheets*, 2025. [Online]. Available: https://cheatsheetseries.owasp.org/

[13] Google Chrome for Developers, *Lighthouse Scoring Guide & Core Web Vitals Documentation*, 2025. [Online]. Available: https://developer.chrome.com/docs/lighthouse/


## PHỤ LỤC


### Phụ lục A. Source Code tiêu biểu

Kho lưu trữ mã nguồn đầy đủ của dự án trên GitHub: `https://github.com/Buigiahung1/d-n-D-o-n-V-ng-TG.git`. Đoạn mã dưới đây trích dẫn cấu trúc định tuyến phân tách gói mã (`React.lazy` + `<Suspense>`) và bảo vệ phân quyền `<Protected>` tại tệp `src/app/routes.tsx` sau khi tối ưu hóa hiệu năng:


**Trích đoạn src/app/routes.tsx — Định tuyến SPA tải lười theo trang (Lazy-loaded Routes) & Bảo vệ quyền truy cập:**

```typescript
import { Suspense, lazy, type ReactNode } from "react";
import { createBrowserRouter } from "react-router";
import Layout from "../components/Layout";
import Dashboard from "../pages/Dashboard";
import { Protected } from "../pages/ProtectedRoute";
import { Spinner } from "../components/ui";

const GoldPrices = lazy(() => import("../pages/GoldPrices"));
const Forecast = lazy(() => import("../pages/Forecast"));
const Models = lazy(() => import("../pages/Models"));
const WalletPage = lazy(() => import("../pages/Wallet"));
const Account = lazy(() => import("../pages/Account"));
const Admin = lazy(() => import("../pages/Admin"));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "gia-vang", element: <Suspense fallback={<Spinner />}><GoldPrices /></Suspense> },
      { path: "du-doan", element: <Suspense fallback={<Spinner />}><Forecast /></Suspense> },
      { path: "mo-hinh", element: <Suspense fallback={<Spinner />}><Models /></Suspense> },
      { path: "tai-khoan", element: <Protected><Suspense fallback={<Spinner />}><Account /></Suspense></Protected> },
      { path: "token", element: <Protected><Suspense fallback={<Spinner />}><WalletPage /></Suspense></Protected> },
      ...["admin", "admin/users", "admin/data", "admin/models", "admin/predictions", "admin/topups"]
        .map((path) => ({
          path,
          element: <Protected admin><Suspense fallback={<Spinner />}><Admin /></Suspense></Protected>,
        })),
    ],
  },
]);
```


### Phụ lục B. File cơ sở dữ liệu (.sql)

Tệp kịch bản cơ sở dữ liệu đầy đủ **`la_ban_vang_schema.sql`** đặt tại thư mục gốc của dự án chứa định nghĩa toàn bộ 9 bảng nghiệp vụ (`users`, `sessions`, `rate_buckets`, `orders`, `predictions`, `idempotency`, `guest_quotas`, `ledger`, `audit`) cùng bảng phiên bản `alembic_version`. Dưới đây là trích đoạn các bảng đối soát phiên, sổ cái và khóa bất biến:


**Trích đoạn từ tệp la_ban_vang_schema.sql — Các bảng bảo mật phiên, sổ cái và chống gửi lặp:**

```sql
CREATE TABLE IF NOT EXISTS sessions (
    token_hash VARCHAR(64) NOT NULL,
    user_id VARCHAR(32) NOT NULL,
    csrf_hash VARCHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    CONSTRAINT pk_sessions PRIMARY KEY (token_hash),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ix_sessions_user_id ON sessions (user_id);

CREATE TABLE IF NOT EXISTS idempotency (
    id VARCHAR(32) NOT NULL,
    owner VARCHAR(80) NOT NULL,
    operation VARCHAR(20) NOT NULL,
    `key` VARCHAR(128) NOT NULL,
    fingerprint VARCHAR(64) NOT NULL,
    result_id VARCHAR(32) NOT NULL,
    CONSTRAINT pk_idempotency PRIMARY KEY (id),
    CONSTRAINT uq_request UNIQUE (owner, operation, `key`)
);

CREATE TABLE IF NOT EXISTS ledger (
    id VARCHAR(32) NOT NULL,
    user_id VARCHAR(32) NOT NULL,
    delta INTEGER NOT NULL,
    reason VARCHAR(100) NOT NULL,
    reference VARCHAR(64) NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT pk_ledger PRIMARY KEY (id),
    CONSTRAINT uq_ledger_reference UNIQUE (reference),
    CONSTRAINT fk_ledger_user FOREIGN KEY (user_id) REFERENCES users (id)
);
```


### Phụ lục C. Hình ảnh minh chứng kiểm thử tự động bổ sung

Hình 39 dưới đây tổng hợp toàn bộ bằng chứng kiểm thử tự động liên tầng của dự án (**91/91 kịch bản kiểm thử đạt tuyệt đối** trên cả Back-end Pytest, kiểm thử bảo mật phân quyền Admin, chống rò rỉ dữ liệu học máy, đơn vị Front-end TSX và kiểm thử trình duyệt Playwright E2E):


![Hình 39: Tổng hợp kết quả kiểm thử tự động toàn diện hệ thống La Bàn Vàng (49 Pytest + 35 TSX Unit + 7 Playwright E2E)](report-assets/fig26_playwright_e2e_summary.png)
*Hình 39: Tổng hợp kết quả kiểm thử tự động toàn diện hệ thống La Bàn Vàng (49 Pytest + 35 TSX Unit + 7 Playwright E2E)*
