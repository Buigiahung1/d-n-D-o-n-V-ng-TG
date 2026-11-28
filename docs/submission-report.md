# Báo cáo bản đồ án local — 28/11/2026

## Run chốt hiện tại: walk-forward RMSE và artifact `.pkl`

Bundle phục vụ local đã chuyển sang `artifacts/walkforward-v1`, được tạo bằng `python -m backend.train_walkforward`. Chính sách chọn dùng RMSE trước qua fold mở rộng 2022–2025; cấu hình khóa trước Test 2026. Test 1 phiên (n=236, 2026-01-02–2026-11-27): Naive 60.6000/80.9961, LightGBM 61.1388/81.3461, LSTM 66.1266/86.3829, GRU 64.0394/83.7594, Ensemble 61.5234/81.7093 (MAE/RMSE). Test 5 phiên (n=232, 2026-01-08–2026-11-27): Naive 135.7804/177.1626, LightGBM 136.6925/181.1767, LSTM 171.1040/216.6730, GRU 180.6381/222.5066, Ensemble 143.5538/187.7637. Không model nào vượt Naive theo RMSE.

Mỗi horizon có `.pkl` cho Naive, LightGBM, LSTM, GRU và Ensemble; checksum nằm trong [summary](../artifacts/walkforward-v1/summary.json). Leakage tests đã chạy lại: sửa dữ liệu tương lai không đổi đặc trưng quá khứ, purge nhãn vượt ranh giới, và Test không làm đổi cấu hình/scaler. API local đọc đúng dataset split, raw file manifest và Close mới nhất 2026-11-27.

## Dữ liệu và phương pháp

1.798/1.798 dòng hợp lệ, 01/01/2020–27/11/2026; không dòng bị loại, không xung đột ngày, không giá không hợp lệ, không biến động >10% bị gắn cờ. Raw không sửa; sáu file 2020–2025 được sao chép từ đính kèm. Có 5 ngày thường thiếu: 07/04/2023, 29/03/2024, 25/12/2024, 15–16/04/2025; không tự nội suy hoặc xác nhận là ngày nghỉ. Dataset `f424c17ff21e8ca815f0c1fa0a2566e1f2ff64d3d85a65489911d1b7a660b55a`.

Giả định Close 20:00 UTC, khả dụng 21:00 UTC cùng ngày. Nguồn, thời điểm lịch sử và quyền phân phối chưa được xác minh. **Backtest thử nghiệm · đánh giá hồi cứu 2026**: 2026 đã được quan sát và dùng Validation trong thử nghiệm trước; cần dữ liệu tương lai mới để kiểm tra độc lập.

Train 2020–2024, Validation 2025; đánh giá 2026 hiện có. Chia theo thời điểm phát hành, loại nhãn khả dụng bằng/sau ranh giới. LightGBM dùng đặc trưng causal chung; LSTM/GRU một lớp 16 hidden, chuỗi 10 vector đặc trưng, Adam 0.003, batch 64, seed17. Scaler đầu vào/đích fit chỉ trên Train; không dùng imputer. Chọn epoch 20/40/60 và cấu hình LightGBM bằng MAE Validation, không refit. Ensemble dùng đủ ba thành phần; grid trọng số dương bước 0.1 trên Validation, khóa trước Test. Không tái tune để cải thiện kết quả 2026.

## Kết quả (USD/troy oz)

| Mốc | Model | MAE | RMSE | N | Trạng thái |
|---|---|---:|---:|---:|---|
| 1 phiên | Naive | 60.6000 | 80.9961 | 236 | Baseline |
| 1 phiên | LightGBM | 61.1388 | 81.3461 | 236 | Chạy thật; chưa vượt Naive |
| 1 phiên | LSTM | 66.1266 | 86.3829 | 236 | Chạy thật; chưa vượt Naive |
| 1 phiên | GRU | 64.0394 | 83.7594 | 236 | Chạy thật; chưa vượt Naive |
| 1 phiên | Ensemble | 61.8743 | 82.0494 | 236 | Chạy thật; chưa vượt Naive |
| 5 phiên | Naive | 135.7804 | 177.1626 | 232 | Baseline |
| 5 phiên | LightGBM | 136.6452 | 181.7257 | 232 | Chạy thật; chưa vượt Naive |
| 5 phiên | LSTM | 171.1040 | 216.6730 | 232 | Chạy thật; chưa vượt Naive |
| 5 phiên | GRU | 180.6381 | 222.5066 | 232 | Chạy thật; chưa vượt Naive |
| 5 phiên | Ensemble | 148.0715 | 191.9706 | 232 | Chạy thật; chưa vượt Naive |

Mỗi mốc chấm trên cùng cặp phiên gốc–đích: 1 phiên 02/01–27/11/2026; 5 phiên 08/01–27/11/2026. Train/Val lần lượt 1.272/258 và 1.268/254. Purge mỗi ranh giới 1 hoặc 5 mẫu. Trọng số LGB/LSTM/GRU: 1 phiên 0.6/0.3/0.1; 5 phiên 0.6/0.1/0.3. Cửa sổ 5 phiên chồng lấn, không xem các mẫu là độc lập.

[Summary + hash](../artifacts/submission/summary.json), [evaluation 1 phiên](../artifacts/submission/1-evaluation.json), [evaluation 5 phiên](../artifacts/submission/5-evaluation.json). Run ID: `aa39677d3edf46e9eb9f` / `9c440789afc032cf8d4f`. Các file selection lưu scaler, cấu hình và checkpoint được chọn trước chấm. Artifact không chứa Python pickle tùy ý khi load: recurrent chỉ dùng state_dict với weights_only.

## Tích hợp

`RESEARCH_BUNDLE=artifacts/submission` mở phục vụ nghiên cứu ở local/test. API kiểm tra checksum/code/config, tải model/preprocessing, trả catalog theo mốc, lịch sử CSV và evaluation. UI hiển thị snapshot thật, 4 model và 1/5 phiên; model unavailable/mốc dài không được tính phí. Không có artifact tháng/quý/năm. Giá công khai không được dùng thay đầu vào Close đã train.

Luồng User 2/6 token, Admin 0 token, Guest 1 lần thành công/ngày, ownership, idempotency và no-charge-on-error giữ transaction backend. SQLite local qua migrations; MySQL chưa chạy. Thanh toán thật khóa; simulator nội bộ có test duplicate, sai số tiền và chữ ký, không được gọi là MoMo/bank sandbox.

## Kiểm chứng hiện có

**Tổng kết cuối: 47 backend, 35 frontend, 7 browser test đạt; build/typecheck đạt.** Test frontend cuối bổ sung ngăn coi hỗ trợ 5 phiên là hỗ trợ mọi mốc 1–5 hoặc 1 tuần. Không chạy lại huấn luyện khi không thay code/dataset/config.

- `python -m backend.train_submission`: train dataset mới, lưu bundle. Lần chạy lại chỉ tái dùng nếu code/dataset/config/runtime/hash khớp.
- `pytest backend/tests -q --junitxml=backend/reports/submission-tests.xml`: 47 passed, một warning deprecation Starlette TestClient. [JUnit](../backend/reports/submission-tests.xml).
- Leakage trên CSV mới: sửa tương lai không đổi chuỗi; purge cả hai mốc; scaler fit Train không đổi khi sửa toàn Val/Test. Các test cũ thêm cấu hình không đổi khi sửa Test và nhãn bằng ranh giới. Đối chiếu nhiều điểm offline với model reload/API tolerance 0.002 USD; đối chiếu phản hồi predict với runner chính xác.
- `npm test`: 34 passed; cần chạy ngoài sandbox do lỗi hệ điều hành Node trong sandbox. `npm run typecheck`, `npm run build`, `node scripts/check-production.mjs`: đạt. Bundle JS ~874 kB (gzip ~256 kB), còn cảnh báo >500 kB; chưa tối ưu performance production.
- `alembic upgrade head`, `alembic check`: SQLite đạt, không migration mới cần tạo.
- Browser cuối: **7/7 passed** trong 12.77 giây, 0 skipped/flaky. [JSON](../backend/reports/submission-browser.json). Web đã chạy snapshot → đăng ký → đăng xuất/đăng nhập → Admin điều chỉnh token qua UI → User chạy LightGBM (1), LSTM (5), GRU (1), Ensemble (5) → lịch sử → bảng và biểu đồ cùng run cho 1/5 phiên. Mỗi giá hiển thị khớp response API, mỗi lượt trừ 2 token. Admin chạy cả bốn model mốc 5 miễn phí. API/offline tests kiểm tra cả hai mốc cho mọi model. Sáu browser tests tài khoản 390/768/1440 × sáng/tối đều đạt; không pageerror trong luồng kiểm tra.
- Browser đã bắt lỗi thao tác test đi tiếp trước logout hoàn tất và selector khớp option ẩn; sửa chờ response và chọn đúng bảng. Rà soát tiếp phát hiện nút sửa/lock/cấp token của Admin bị disabled dù API có; đã mở đúng ba thao tác, giữ xóa/tạo tài khoản và sửa dữ liệu/model bị khóa. Browser cuối cấp token qua UI thật, không gọi API thay bước đó. [Ảnh bảng đánh giá](../.cache/browser-qa/submission-evaluation.png) đã xem, bảng/biểu đồ không bị cắt.
- Raw từng file đều tăng nghiêm ngặt, số dòng các năm 2020..2026: 262/261/260/259/260/259/237. Chạy lại `python -m backend.train_submission` exit 0 trong 3.1 giây, tái sử dụng bundle hợp lệ.

## Giới hạn bàn giao

Không có `.git` nên không có Git diff/commit. Không sửa raw/đính kèm. Raw/clean/artifact/database/env/cache được ignore; bàn giao riêng CSV có quyền hoặc bundle với code phù hợp để tái hiện. Không có staging, MySQL service/provider credentials, chứng cứ live trading calendar hoặc kiểm định độc lập mới. Chế độ local không đồng nghĩa production release gate đạt. README chứa lệnh PowerShell, cấu hình và kịch bản demo; cài mới trên máy khác chưa chạy thực tế.
