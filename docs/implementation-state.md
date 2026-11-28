## Tiến độ bản nộp — cập nhật 28/11/2026

**Chốt local: 47 backend + 35 frontend + 7 browser test đạt.** Luồng chính giao diện → API → model → lịch sử/đánh giá đã chạy. Frontend có thêm test catalog chỉ cho phép mốc đã train; `npm test` cuối 35/35. Build/typecheck đạt. Mở bản đang chạy tại http://127.0.0.1:8010. Đây là đồ án snapshot thử nghiệm, chưa phải production.

- Đã thêm 2020–2025 từ file người dùng vào raw, không sửa raw. Dataset `f424c17ff21e8ca815f0c1fa0a2566e1f2ff64d3d85a65489911d1b7a660b55a`: 1.798/1.798 dòng, 01/01/2020–27/11/2026, 0 dòng loại; 5 ngày thường thiếu chưa xác minh lịch nguồn.
- `python -m backend.train_submission`: hoàn tất Naive/LightGBM/LSTM/GRU/Ensemble, Train 2020–2024, Val 2025, đánh giá hồi cứu 2026; 1/5 phiên cùng cặp gốc–đích. Scaler Train-only, không imputer, freeze trước chấm. 2026 từng dùng tinh chỉnh trong thử nghiệm cũ nên không phải kiểm tra độc lập. [Summary](../artifacts/submission/summary.json).
- `backend/inference.py`, `RESEARCH_BUNDLE`: nối model thật + preprocessing + checksum vào API ở local/test. API lịch sử và evaluation đọc bundle, frontend mở đúng 1/5 phiên. Snapshot không phải feed trực tiếp; ngày đích dùng giả định thứ Hai–thứ Sáu. Không mở mốc dài/thanh toán thật/production.
- `pytest backend/tests -q --junitxml=backend/reports/submission-tests.xml`: **47 passed**, 1 cảnh báo deprecation Starlette TestClient. Có leakage trên CSV mới, scaler, offline/serving parity, Ensemble validation, artifact tampering và API token/ownership/Guest/Admin.
- `alembic upgrade head; alembic check`: đạt trên SQLite của dự án. `npm run typecheck`, `npm run build`, `node scripts/check-production.mjs`: đạt. `npm test`: 34 passed sau khi chạy ngoài sandbox (lần đầu Node uv_os_get_passwd ENOMEM). Build còn cảnh báo bundle >500 kB.
- Browser cuối: **7/7 passed** trong 12.77 giây, 0 skipped/flaky. Thực sự qua web: snapshot → đăng ký → logout/login → Admin cấp token qua UI → User dự báo từng model, giá khớp API → lịch sử → hai bảng/biểu đồ cùng run; Admin chọn bốn model miễn phí. Sáu test tài khoản responsive 390/768/1440 × sáng/tối đạt. [Browser JSON](../backend/reports/submission-browser.json).
- Đã sửa lỗi UI Admin vẫn khóa sửa/lock/điều chỉnh token dù API có sẵn. Typecheck/build/production scan sau sửa đạt. Hai lần lỗi test browser ban đầu do thiếu chờ logout và selector chọn option ẩn; đã sửa, không che lỗi bằng skip.
- `python -m backend.train_submission` chạy lại exit 0 trong 3.1 giây: tái dùng bundle cùng code/dataset/config/runtime/checksum, không train lại. Kiểm tra raw từng năm đều tăng nghiêm ngặt, 0 lỗi thứ tự.
- [README](../README.md) có cài đặt PowerShell, train/migrate/test/start, bootstrap Admin và kịch bản demo. [Báo cáo bản nộp](submission-report.md) ghi đủ metrics và giới hạn. Luồng chính đồ án local đã đạt; máy khác, MySQL, staging và provider thanh toán chưa chạy. Không có `.git`, nên không thể tạo Git diff/commit; bàn giao local.

## Nhật ký các lượt trước (không phải trạng thái mới nhất)

| Phase | Trạng thái | File liên quan | Quyết định đã chốt | Lệnh kiểm chứng | Kết quả | Bước kế tiếp |
|---|---|---|---|---|---|---|
| 0: Kiểm kê/hợp đồng | Hoàn tất kiểm kê local | docs/api-contract.md, src/services/, src/app/store.tsx | Cookie session + CSRF; production mặc định tắt mock; không Git metadata; không thêm Vite server | git status --short; npm test/typecheck/build | Baseline 34/34 test, typecheck/build đạt; Node 26.13.1, Python 3.11.9 | Có Git checkout khi cần diff/commit; kiểm chứng runtime đích |
| 1: Dữ liệu | Đã clean CSV người dùng cho thử nghiệm 2026; production chưa đạt | [cleaner](../backend/data_pipeline.py), [manifest](../data/manifest-2026-experiment.json) | Giả định Close 20:00 UTC, khả dụng 21:00 UTC cùng ngày; timing chưa xác minh | python -m backend.data_pipeline (lệnh đầy đủ bên dưới) | 237/237 dòng hợp lệ, 01/01–27/11/2026; không trùng/lỗi OHLC/gap ngày thường; thiếu 2020–2025 | Xác minh nguồn, thời điểm Close, lịch phiên và quyền sử dụng |
| 2: ML | Backtest thử nghiệm Naive/LightGBM 1 và 5 phiên hoàn tất | [experiment](../backend/ml_experiment.py), [summary](../artifacts/research/2026-session-experiment/summary.json) | Train đến 31/07; Val 08–09; Test từ 01/10; purge theo label_available_at; freeze trước Test; không refit | python -m backend.ml_experiment; pytest hai file data/ML | 18 test đạt; metrics bên dưới; LSTM/GRU hoãn vì chỉ 131/127 mẫu Train | Bổ sung lịch sử cho recurrent; chưa phê duyệt live hoặc hoàn tất toàn dự án |
| 3: Backend | Local đạt; MySQL/staging chưa qua | backend/app.py, db.py, settings.py, migrations/, src/services/api.ts, src/pages/Admin.tsx | Argon2id, session revoke, Origin+CSRF, ownership, audited Admin; MySQL READ COMMITTED | pytest backend/tests; alembic upgrade/check; browser | Auth/quyền/migration SQLite đạt; Python audit đã sửa Starlette/pytest | MySQL service/credentials và tests; HTTPS/proxy/rate limits môi trường đích |
| 4: Dự báo/token/thanh toán | Transaction test local đạt; nghiệp vụ thật chưa qua | backend/app.py, backend/tests/test_api.py, src/services/idempotency.ts, src/pages/Wallet.tsx | Atomic debit/result/key/quota; internal HMAC simulator; real model/payment khóa | pytest backend/tests/test_api.py backend/tests/test_admin.py | Concurrent/replay/no-charge/guest/Admin/callback tests đạt với test runner và simulator | Artifact/calendar validated; worker recovery; adapter sandbox MoMo/bank có credentials |
| 5: Kiểm thử | Local một phần; MySQL/ML E2E chưa qua | backend/reports/tests.xml, backend/reports/browser.json, tests/browser/backend-local.spec.ts | Kết quả mới, phân biệt synthetic và real auth browser | pytest; npm test/typecheck/build; Playwright | 33 Python, 34 frontend, 6 browser 390/768/1440 × sáng/tối đạt; no overflow/pageerror trong luồng đo | Luồng dữ liệu thật → MySQL → ML → ví → UI; demo preview không truy cập được từ shell |
| 6: Phát hành | KHÔNG ĐẠT; local partial only | backend/release_gate.py, docs/release-gate.json, docs/release-report.md | Không đánh dấu staging/public; model/payment khóa | python -m backend.release_gate | Exit 1 do thiếu bằng chứng bắt buộc: data/license/timing, ML, MySQL, provider, staging, backup, monitoring, rollback/performance | Thực hiện gate trên môi trường đích; không chỉ sửa boolean |
| 7: Bàn giao | Mã/runbook/bằng chứng local đã lưu | README.md, docs/backend-runbook.md, docs/release-report.md, backend/requirements.lock | Snapshot đính kèm chỉ đọc; không push/deploy hoặc phân phối raw | Lệnh trong runbook | Bàn giao local và blockers; không coi toàn dự án hoàn tất | Tiếp tục từ bảng này khi có CSV/permission, Git checkout và môi trường đích |

## Backtest thử nghiệm — 28/11/2026

Đơn vị sai số: USD/troy oz. Naive dự báo Close của phiên phát hành cho mọi mốc. Mỗi mốc dùng cùng các mẫu/ngày đích cho hai mô hình. Chia tập theo thời điểm phát hành, vì vậy ngày đích Test bắt đầu sau 01/10. Mốc 5 phiên là 5 dòng phiên kế tiếp, không phải 5 ngày lịch. Lịch giao dịch và tính chính xác lịch sử của nguồn chưa được xác minh; không tự bỏ ngày lễ hoặc nội suy giá.

| Mốc | Model | MAE Test | RMSE Test | Số mẫu Test | Ngày đích Test |
|---|---|---:|---:|---:|---|
| 1 phiên | Naive | 52.2917 | 66.5313 | 41 | 02/10–27/11/2026 |
| 1 phiên | LightGBM | 51.1672 | 65.9458 | 41 | 02/10–27/11/2026 |
| 5 phiên | Naive | 120.2230 | 150.8130 | 37 | 08/10–27/11/2026 |
| 5 phiên | LightGBM | 97.4322 | 119.8037 | 37 | 08/10–27/11/2026 |

Train/Validation: 131/42 mẫu cho 1 phiên; 127/38 mẫu cho 5 phiên. Đặc trưng cần 20 phiên khởi động. Loại 1 nhãn ở mỗi ranh giới Train/Validation cho mốc 1 phiên, 5 nhãn ở mỗi ranh giới cho mốc 5 phiên. Nhãn bằng đúng ranh giới cũng bị loại. Test chỉ chứa nhãn khả dụng đến snapshot as-of 28/11/2026 00:00 UTC.

Grid cố định: leaves 7/15 × rounds 50/100, learning_rate 0.03, min_data_in_leaf 30, seed 17. Cả hai mốc chọn leaves=7, rounds=50 bằng MAE Validation (59.4747 và 144.0438). Giữ nguyên mô hình học trên Train, không refit/tune bằng Test. Selection JSON được lưu trước khi chấm Test; model và checksum nằm cùng thư mục summary. Cửa sổ 5 phiên chồng lấn, không xem 37 mẫu là 37 quan sát độc lập; chưa kết luận ý nghĩa thống kê hoặc lợi nhuận giao dịch.

LSTM/GRU chưa chạy: quy ước thận trọng của thử nghiệm yêu cầu tối thiểu 500 mẫu Train trước khi tạo chuỗi; thực tế chỉ 131/127. Đây không phải định lý về đủ mẫu. Ensemble chưa triển khai. Không cài thêm torch trong lượt này.

Kiểm thử: **18 passed** (33.94 giây), gồm hai kiểm tra leakage yêu cầu trên cả mốc 1/5, kiểm tra nhãn đúng ranh giới, Test mutation không đổi lựa chọn Validation, kiểm tra cleaner/checksum và feature parity/model reload có sẵn. Các invariant test dùng fixture tổng hợp; bảng metrics dùng CSV người dùng. [JUnit](../backend/reports/ml-experiment-tests.xml). Editor không báo lỗi ở ba file Python thay đổi.

Lỗi/hạn chế: không có dòng bị cleaner loại; không có test thất bại. Metadata nguồn/timing chưa được xác minh, thiếu lịch sử 2020–2025 và mẫu recurrent. Cổng đánh giá đầy đủ 2020–2026 trong pipeline cũ giữ nguyên. Kết quả nghiên cứu không mở khóa API dự báo, thanh toán hoặc release gate. Kết quả frontend/backend toàn bộ ở bảng trên là từ lượt trước, không chạy lại trong lượt ML này.

Lệnh đã chạy (PowerShell, từ thư mục dự án):

```powershell
& ./.venv/Scripts/python.exe -m backend.data_pipeline --manifest data/manifest-2026-experiment.json --output data/clean --as-of 2026-11-28T00:00:00Z
& ./.venv/Scripts/python.exe -m backend.ml_experiment --snapshot data/clean/97f627158ae31cdc828b4471754d2e4a75217921c57d5c38de1f926ae18ba15b --output artifacts/research/2026-session-experiment
& ./.venv/Scripts/python.exe -m pytest backend/tests/test_data_ml.py backend/tests/test_ml_experiment.py -q --junitxml=backend/reports/ml-experiment-tests.xml
```

Cleaner và experiment từ chối ghi đè snapshot/run đã tồn tại; khi chạy lại hãy dùng output mới và đường dẫn snapshot tương ứng. Raw SHA256: `41e2e802ffb8c414c4c2ae3d6cba08ca8e5cdbaa7d53b01f5fca11e2a09d1a37`. Dataset version: `97f627158ae31cdc828b4471754d2e4a75217921c57d5c38de1f926ae18ba15b`.

## Trạng thái hiện tại — walk-forward bundle 2026-11-28

Run mới dùng `python -m backend.train_walkforward`, chính sách RMSE trước trên các fold mở rộng 2022–2025, khóa cấu hình trước Test 2026. Bundle local là `artifacts/walkforward-v1`; mỗi horizon có Naive, LightGBM, LSTM, GRU, Ensemble và file `.pkl`. 2026 là backtest hồi cứu; Close 20:00 UTC và khả dụng 21:00 UTC là giả định chưa xác minh.

Kết quả Test: 1 phiên Naive 60.6000/80.9961 (MAE/RMSE, n=236), LightGBM 61.1388/81.3461, LSTM 66.1266/86.3829, GRU 64.0394/83.7594, Ensemble 61.5234/81.7093; 5 phiên Naive 135.7804/177.1626 (n=232), LightGBM 136.6925/181.1767, LSTM 171.1040/216.6730, GRU 180.6381/222.5066, Ensemble 143.5538/187.7637. Không model nào vượt Naive theo RMSE.

Đã kiểm tra leakage, export `.pkl`, và cập nhật `scripts/serve-local.ps1` để dùng bundle mới. Tiếp theo là chạy lại browser với server mới và ghi tổng số kiểm thử cuối.

## Cập nhật sau kiểm tra cuối — 28/11/2026

Đã thêm adapter backend `GET /api/market/spot`: backend dùng Gold API, cache dùng chung 60 giây, giữ timestamp nguồn và trả trạng thái stale khi nguồn lỗi nhưng còn cache. Frontend dùng endpoint này khi chạy thật, vẫn giữ adapter public cho unit test; polling 60 giây, chống request chồng nhau, dừng khi rời trang và làm mới khi tab/focus quay lại. Lần kiểm tra giao diện nhận được 3.650,00 USD/troy oz lúc 20:28:56 ICT, nhãn `Có độ trễ`; khi nguồn tạm 503 giao diện giữ Close CSV riêng và báo chưa có báo giá, không tạo giá giả.

Admin đã kiểm tra trên web với tài khoản QA: đăng nhập Admin, ví 0 token, lịch sử dự báo có lượt phí 0, menu người dùng có Sửa tài khoản / Điều chỉnh ví / Khóa tài khoản / Xóa tài khoản. Backend vẫn chặn tự xóa, tự khóa, hạ quyền Admin cuối; xóa mềm thu hồi session và giữ sổ giao dịch.

Kiểm tra reload artifact: nạp hai tiến trình `ResearchInference` độc lập từ `artifacts/walkforward-v1`, cùng input cuối cho horizon 1 cho sai khác tối đa `0.0`; `pytest backend/tests/test_submission.py`: 6 passed. Frontend sau adapter: typecheck, 35 unit test và build đạt.

## Cập nhật kiểm định ML và bảo mật — 28/11/2026

- Bộ dữ liệu sạch vẫn dùng manifest `f424c17ff21e8ca815f0c1fa0a2566e1f2ff64d3d85a65489911d1b7a660b55a`: 7 CSV, 1.798/1.798 dòng hợp lệ, 0 dòng loại, phạm vi 2020-01-01 đến 2026-11-27; raw được giữ nguyên. Giả định Close khả dụng lúc 21:00 UTC cùng ngày; nguồn và giờ phiên chưa được xác minh độc lập.
- Chia Train 2020-2024, Validation 2025, đánh giá 2026. Bundle `artifacts/walkforward-v1` giữ cấu hình khóa trước khi chấm; kết quả 2026 được gắn đánh giá hồi cứu. Naive vẫn tốt hơn LightGBM/LSTM/GRU/Ensemble theo RMSE ở cả horizon 1 và 5.
- Bộ kiểm tra leakage và round-trip artifact/API đạt: đặc trưng không đổi khi sửa giá tương lai, nhãn vượt ranh giới bị loại, dữ liệu Test không đổi lựa chọn Validation, checksum sai bị từ chối, reload cùng input sai khác tối đa 0.0.
- Bổ sung test xóa mềm: thu hồi session, ẩn tài khoản khỏi danh sách và ghi Audit; test Admin không tự xóa. `backend/tests/test_admin.py backend/tests/test_api.py`: 22 passed. Toàn bộ backend sau cập nhật: 49 passed tại `backend/reports/final-tests.xml`; báo cáo bảo mật tập trung: `backend/reports/security-tests.xml`.
- Kiểm tra migration trực tiếp qua pytest migration isolation đạt; lệnh CLI `alembic` không có entrypoint trong PATH và repo không có `alembic.ini` ở root, nên không ghi nhận CLI migration độc lập.
- Blocker còn lại: chưa chạy staging/production với MySQL, HTTPS, CORS origin thật, nhà cung cấp thanh toán thật hoặc nguồn quote có SLA; browser full-run gần nhất có một ca bị rate-limit do QA lặp, còn run trước đó 7/7 và targeted rerun đạt. Không bật model/mốc dài chưa có artifact kiểm định riêng.

## Sửa cấu hình chạy local — 28/11/2026

- Bản build phục vụ cùng backend không đặt `VITE_USE_MOCKS`; frontend khi đó để `API_BASE_URL` rỗng và hiển thị “chưa kết nối API”. Đã sửa mặc định: khi không ở mock mode, API same-origin dùng `/api`; mock vẫn giữ URL rỗng.
- Đã chạy lại `npm run typecheck` và `npm run build`; mở `http://127.0.0.1:8010/` xác nhận Close CSV `2026-11-27 · 3.654,40 USD/oz`, dữ liệu biểu đồ từ backend, ví Admin 0 token và trạng thái live Gold API.
- `npm test` lần sửa này bị `ENOMEM` từ Node do tài nguyên hệ thống; các lần trước đã đạt 35/35. Backend vẫn đạt 49/49.

## Sửa màn hình chọn mốc dự báo — 28/11/2026

- Giao diện không còn trình bày 1–7 như thể tất cả đã được kiểm định. Danh sách phiên lấy trực tiếp từ catalog backend; bundle hiện chỉ bật 1 và 5 phiên. Mốc 2/3/4/6/7 và tuần/tháng/quý/năm vẫn khóa vì chưa có artifact/đánh giá riêng.
- Draft phiên cũ ngoài danh sách được tự đưa về mốc hợp lệ đầu tiên, tránh trạng thái nút Chạy bị khóa sau khi nâng cấp bundle.
- Đã xác nhận bằng browser: Admin chọn 5 phiên, chạy LightGBM, nhận kết quả snapshot và giữ số dư 0 token; Close 2026-11-27 hiển thị đúng.

## Mở rộng artifact phiên — 28/11/2026

- Đã chạy lại walk-forward bundle `artifacts/walkforward-v2` cho 1–7 phiên; mỗi mốc có LightGBM/LSTM/GRU/Ensemble/Naive, Validation selection và Test 2026 cùng cặp ngày gốc–đích. Các model vẫn được gắn nhãn thử nghiệm và không model nào vượt Naive theo RMSE trong các mốc đã kiểm tra.
- `scripts/serve-local.ps1` đã chuyển sang bundle v2. Cần dừng server cũ và khởi động lại để nạp artifact mới.
- Thử thêm mốc 22/66 phiên cho lịch tháng/quý: mốc 22 hoàn tất nhưng bundle v3 chưa chốt; mốc 66 thiếu mẫu ở fold phát triển. Vì vậy các nút lịch tháng/quý/năm chưa bật; không xuất artifact giả.
- Các nút lịch 1 tuần/1 tháng/3 tháng/1 năm nay đã mở để chọn trong giao diện; mốc chưa có artifact vẫn hiện cảnh báo và nút chạy bị khóa. Đã chạy typecheck/build sau thay đổi.

## Tách biểu đồ live và Close — 28/11/2026

- `SnapshotMarket` nay hiển thị thêm thẻ và đường giá báo giá live từ Gold API/backend polling 60 giây, với timestamp ICT và điểm nhận được khi trang mở.
- Biểu đồ Close CSV vẫn giữ riêng, có nhãn Snapshot và giả định Close 21:00 UTC; không dùng báo giá live để thay thế Close lịch sử.
- Google Search/Google Finance không có endpoint realtime công khai ổn định để backend gọi trực tiếp; nguồn live hiện tại là Gold API qua adapter backend `/api/market/spot`.
