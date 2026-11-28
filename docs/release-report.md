# La Bàn Vàng — kết quả bàn giao 28/11/2026

**Trạng thái: LOCAL_PARTIAL_ONLY. Chưa đủ điều kiện phát hành công khai.**
Đã chạy API và frontend production build tại http://127.0.0.1:8000 với SQLite.
Chưa có môi trường staging, MySQL thật, dự báo ML thật hoặc thanh toán nhà cung
cấp được kiểm chứng. Không deploy, push hay tạo remote. Workspace không có `.git`;
không có Git diff/commit để báo cáo. Snapshot đính kèm được giữ nguyên chỉ đọc.

## 1. Mã đã triển khai và chạy được

- FastAPI, SQLAlchemy và Alembic; schema tài khoản, phiên, giới hạn đăng nhập,
  dự báo, đơn nạp, sổ token, idempotency, quota Guest và audit. MySQL có driver,
  schema và READ COMMITTED/row locks trong mã; chỉ SQLite đã được thực thi.
- Đăng ký/đăng nhập, Argon2id, cookie HttpOnly/SameSite, CSRF theo phiên và Origin,
  exact CORS, đăng xuất/thu hồi phiên, đổi mật khẩu thu hồi mọi phiên, chỉnh hồ sơ.
  User đăng ký không được gửi role/balance; luôn bắt đầu 0 token.
- Kiểm tra quyền sở hữu dự báo, đơn và giao dịch; User không vào API Admin.
  Admin đọc danh sách, sửa/khóa tài khoản, điều chỉnh token có lý do và audit;
  không được hạ quyền/khóa chính mình hoặc Admin hoạt động cuối cùng.
- Bộ khung dự báo thực thi chi phí server (User 2 token/model, 1 hoặc 3 model;
  Admin 0 token; Guest LightGBM 1 phiên/1 lần thành công/ngày Việt Nam).
  Inference chạy ngoài transaction, kết quả/debit/ledger/key/quota/audit commit
  cùng nhau. Test dùng runner có kiểm soát, không phải model thật. Runner mặc
  định trả 503 và không thu token.
- Bộ mô phỏng thanh toán nội bộ tùy chọn, mặc định tắt và cấm trong production.
  Kiểm chữ ký HMAC, merchant, provider, timestamp, đơn, số tiền và trạng thái;
  trả tiền + token + ledger + audit cùng transaction. Đây **không phải sandbox
  MoMo/ngân hàng** và không mở thanh toán thật. Đơn thử nghiệm có nhãn riêng.
- Frontend gọi CSRF trước write, lưu key/body của yêu cầu chưa rõ kết quả qua
  reload và gửi lại cùng key, sửa/khóa/điều chỉnh token Admin qua API. Lỗi daily
  history không còn làm mất danh mục model. Phiên/tài khoản và wallet cá nhân
  được dọn khi đăng xuất. Bản build SPA được phục vụ cùng API cho test local.

Các endpoint, quyền, schema và phần chưa nối nằm trong
[hợp đồng API](api-contract.md). Lệnh tái lập nằm trong [runbook](backend-runbook.md).

## 2. Nguồn và dataset

Không có CSV XAU/USD gốc trong workspace. Thiếu **2020, 2021, 2022, 2023, 2024,
2025, 2026**. Vì vậy chưa có phạm vi ngày, phiên bản dataset thật hoặc số dòng
thật trước/sau làm sạch để công bố.

Đã kiểm tra [trang lịch sử MetalCharts](https://metalcharts.org/xauusd-historical-data),
[trang 2020 và liên kết CSV](https://metalcharts.org/xauusd-historical-data/2020),
[điều khoản](https://metalcharts.org/terms). Nguồn mô tả USD/troy oz, nhãn ngày
đóng phiên và giờ đóng gần đây; chưa xác nhận lịch sử giờ chốt/độ trễ công bố
cho toàn bộ 2020–2026. Điều khoản chung hạn chế tự động truy cập, phân phối và
khai thác thương mại. Chưa tải tự động hoặc đưa dữ liệu nhà cung cấp vào repo.
Cần export được phép, xác nhận timing/calendar và quyền sử dụng cho mục đích đích.

Cleaner đã có: kiểm checksum/schema/ngày/số/OHLC, tương lai/chưa chốt/chưa công bố,
gộp bản trùng hoàn toàn, quarantine toàn bộ nhóm xung đột ngày, báo gap ngày
thường và biến động >10% để review. Không tạo Close, không bỏ biến động lớn chỉ
vì ngưỡng, không trộn quote/COMEX/monthly. Raw không bị sửa; đầu ra versioned
gồm CSV/report/manifest và không được ghi đè. Các test dùng fixture synthetic.

## 3. ML và chống leakage

Pipeline nghiên cứu đặt Train 2020–2024, Validation 2025, final Test 2026 của
snapshot. Mỗi mẫu ghi issued_at, anchor/target_session_date, label_available_at,
horizon và dataset_version. Mẫu có nhãn vượt mốc từng tập/fold bị loại. Feature
OHLC/trailing returns dùng prefix đã biết; không macro chưa có vintage, scaler,
imputation từ tương lai, centered rolling, bfill hoặc random split.

LightGBM chọn cấu hình trên Train/Validation, đóng băng selection trước Test;
Naive dùng cùng ngày đích. Các fold mở rộng trong Train là chẩn đoán hồi cứu
theo cấu hình chọn năm 2025, không được gọi là kiểm định tuning độc lập. Artifact
và evaluation series/ID có checksum; không tự publish. LSTM/GRU/Ensemble chưa train.

| Mốc | LightGBM so với Naive | Số mẫu thật | Trạng thái |
|---|---|---|---|
| 1 phiên | Chưa có MAE/RMSE | Chưa có dataset | Chưa đủ dữ liệu kiểm định |
| 1 tuần | Chưa có MAE/RMSE | Chưa có dataset | Chưa đủ dữ liệu kiểm định |
| 1 tháng | Chưa có MAE/RMSE | Chưa có dataset | Chưa đủ dữ liệu kiểm định |
| 3 tháng | Chưa có MAE/RMSE | Chưa có dataset | Chưa đủ dữ liệu kiểm định |
| 1 năm | Chưa có MAE/RMSE | Chưa có dataset | Nhãn anchor 2026 không thể chín trong snapshot chỉ tới 2026 |

Test đã chứng minh trên fixture: thay/xóa tương lai không đổi features tại t;
purge nhãn qua boundary cho cả 5 mốc; đổi Test không đổi cấu hình chọn;
offline/serving feature order và prediction khớp sau lưu/nạp model. Đây là bằng
chứng về bất biến code, **không phải chất lượng dự báo thị trường**. Dải dự báo,
Mua/Giữ/Bán, calendar phục vụ và model API thật vẫn chưa đủ cơ sở.

## 4. Kết quả đo mới

Windows; Python 3.11.9; Node 26.13.1; pnpm 10.34.3; Vite 8.1.7 theo lockfile.
FastAPI/Starlette/pytest đã nâng sau khi audit phát hiện vấn đề ở các bản cũ;
phiên bản thực thi được lưu trong [requirements.lock](../backend/requirements.lock).

| Kiểm tra | Kết quả lần chạy này | Bằng chứng |
|---|---|---|
| Python API/security/token/simulator/data/ML/migrations/settings | **33 đạt**, 0 fail | [JUnit](../backend/reports/tests.xml) |
| Frontend unit | **34 đạt**, 0 fail | `npm test` |
| TypeScript | Đạt | `npm run typecheck` |
| Production build, mock mặc định tắt | Đạt; JS chunk 871,86 kB, gzip 255,60 kB | `npm run build` |
| Bundle check | Không thấy 2 tài khoản demo, password test và tên config server đã kiểm tra | `node scripts/check-production.mjs` |
| Browser → API → SQLite | **6 đạt**, 0 fail/skip/flaky; 17,15 giây | [Playwright JSON](../backend/reports/browser.json) |
| Python dependency audit | Không có lỗ hổng đã biết trong các dependency đã audit | [Audit](../backend/dependency-audit.json) |
| pnpm lockfile audit | 0 info/low/moderate/high/critical | [Audit](../backend/reports/frontend-audit.json) |
| Alembic | Upgrade/check/downgrade/re-upgrade đạt trên DB test riêng | Python migration test |
| API HTTP local | `/api/health` trả ok; inferenceReady=false, paymentsReady=false | Đã gọi HTTP trực tiếp |
| Release gate | **Không đạt**, 3 kiểm tra local đạt, 8 gate còn thiếu; exit 1 | [Gate JSON](release-gate.json) |

Browser chạy 390/768/1440px × Sáng/Tối: đăng ký thật 0 token, reload giữ phiên,
lưu hồ sơ và đối chiếu API, User bị từ chối Admin, tài nguyên không thuộc quyền
trả 404, model chưa sẵn sàng vẫn khóa, logout thu hồi phiên. Không có pageerror
hoặc tràn ngang ở màn hình đã kiểm tra; đã xem ảnh mobile sáng/desktop tối tại
`.cache/browser-qa/`. Không thay feed lỗi bằng dữ liệu giả để test qua.

API tests kiểm hai dự báo đồng thời (cùng key và khác key), chi phí ba model,
không âm số dư, failure không debit, Admin 0 token, Guest quota/replay/reset cookie,
User A không thấy dữ liệu B, CSRF/input/rate limit, revoke sessions, chỉnh token
atomic/audited/idempotent. Simulator kiểm 20.000đ→4 và 100.000đ→20, callback trùng
và đồng thời, sai amount/merchant/signature/timestamp, failed/cancelled/late không
cộng token. Mọi kết quả concurrency ở đây là **SQLite**.

Các lần thử đầu đã gặp: Node sandbox user-info error (test chạy đạt khi được
cho phép chạy ngoài sandbox), thiếu Chromium (đã cài), selector browser sai và
chờ PATCH chưa đủ (đã sửa test và chạy lại). Make preview 8443/3000 timeout từ
shell, nên không chạy lại 12 bài demo/feed cũ; không khởi động thêm Vite. Test
browser mới chạy production SPA qua API local. Còn cảnh báo chunk JS lớn và
httpx TestClient deprecation; chưa đo Lighthouse hoặc runtime Node 22 mục tiêu.

Audit/bundle checks chỉ xác nhận phạm vi ghi ở trên; chưa phải pentest, scan mọi
bí mật, kiểm toán tài chính hoặc chứng nhận bảo mật production. Không có bí mật
nhà cung cấp được cấu hình trong repo hay frontend env của lần triển khai này.

## 5. Gate còn thiếu và bước tiếp theo

1. Export daily XAU/USD 2020–2026 có quyền dùng, bằng chứng timing/availability,
   lịch nguồn; clean thật, review quarantine/gaps/anomalies và đối chiếu bản ghi.
2. Chạy Train/Validation/Test thật, so với Naive, đánh giá mốc; artifact approved,
   lịch đích theo ngày chạy Việt Nam và adapter serving; model chưa đạt vẫn khóa.
3. MySQL thật: migrations, concurrent wallet/provider integration, deadlock/retry,
   giới hạn bảng/lưu trữ, backup/restore. Worker/reservation/recovery sau crash
   chưa được triển khai; local dùng synchronous inference + atomic final commit.
4. Credentials và provider sandbox bank/MoMo: xác minh chữ ký/giao dịch theo
   đúng hợp đồng nhà cung cấp, webhook thật, replay/reconciliation và UI flow.
5. Staging HTTPS, proxy trust/NAT Guest quota, CSRF/CORS/cookie thực tế, tải/rate
   limits, log retention, audit access, monitoring/alerts, rollback backend/model,
   hiệu năng/Lighthouse và kiểm tra điều kiện hosting PythonAnywhere nếu chọn.

Gate hiện là inventory của lần bàn giao, không tự công nhận evidence mới chỉ vì
file hoặc biến môi trường xuất hiện. Chỉ cập nhật sau khi thực hiện và review từng
điều kiện. Không được đổi trạng thái thành sẵn sàng công khai từ các test local này.
