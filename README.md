# La Bàn Vàng

Ứng dụng React/Vite + FastAPI cho dữ liệu XAU/USD, dự báo theo phiên, đánh giá model, ví token và quản trị tài khoản. Bản hiện tại phục vụ **backtest thử nghiệm**; các kết quả và trạng thái model phải được đọc cùng metadata trong bundle.

## Yêu cầu

- Windows PowerShell 5.1+
- Python 3.11+
- Node.js >= 22.12 và Corepack/pnpm 10.34.3
- Git

## Cài đặt từ GitHub

```powershell
Set-Location "$HOME\Downloads"
git clone https://github.com/Buigiahung1/d-n-D-o-n-V-ng-TG.git "Review Attached Content"
Set-Location ".\Review Attached Content"

py -3.11 -m venv .venv
& ".\.venv\Scripts\python.exe" -m pip install --upgrade pip
& ".\.venv\Scripts\python.exe" -m pip install -r backend/requirements-recurrent.txt

corepack enable
pnpm install --frozen-lockfile
```

Nếu máy không dùng pnpm, có thể dùng `npm install` thay cho `pnpm install`.

## Chuẩn bị dữ liệu raw

Đặt bảy file CSV cùng nguồn vào `data/raw/` với tên:

```text
xauusd-daily-2020.csv ... xauusd-daily-2026.csv
```

Raw CSV không được ghi đè và không được commit theo `.gitignore`. Pipeline sắp xếp ngày, loại bản ghi trùng/thiếu/OHLC không hợp lệ, lưu metadata và dùng cách chia thời gian: Train 2020–2024, Validation 2025, đánh giá 2026. Giá Close được giả định khả dụng sau khi phiên ngày hoàn tất; đây là giả định của dữ liệu ngày, không phải feed intraday.

## Huấn luyện bundle model

```powershell
Set-Location "C:\Users\ADMIN\Downloads\Review Attached Content"
$env:APP_ENV = "local"
$env:DATABASE_URL = "sqlite:///./backend/local.db"
& ".\.venv\Scripts\python.exe" -m backend.train_walkforward --output artifacts/walkforward-v2
```

Bundle hiện dùng cho local là `artifacts/walkforward-v2`, gồm Naive, LightGBM, LSTM, GRU và Ensemble cho mốc 1–7 phiên, kèm selection, scaler/metadata và evaluation. Artifact và raw data bị loại khỏi Git để repo nhẹ và tránh đóng gói dữ liệu nguồn; hãy chạy lệnh train sau khi copy CSV. Mốc tháng/quý/năm chưa có artifact kiểm định riêng nên giao diện giữ trạng thái chưa sẵn sàng.

## Tạo Admin và chạy ứng dụng

```powershell
Set-Location "C:\Users\ADMIN\Downloads\Review Attached Content"

# Tạo tài khoản quản trị; lệnh sẽ yêu cầu mật khẩu trong terminal.
& ".\.venv\Scripts\python.exe" -m backend.manage create-admin `
  --email "admin@example.test" --name "Local Admin"

# Build frontend và kiểm tra bundle production.
$env:VITE_USE_MOCKS = "false"
$env:VITE_API_BASE_URL = "/api"
npm run typecheck
npm run build
node scripts/check-production.mjs

# Backend phục vụ API và build frontend cùng origin.
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
& ".\scripts\serve-local.ps1" -Port 8010
```

Mở [http://127.0.0.1:8010/](http://127.0.0.1:8010/). Dừng server bằng `Ctrl+C`. `serve-local.ps1` tự đặt `DATABASE_URL`, `RESEARCH_BUNDLE=artifacts/walkforward-v2`, CORS local và chế độ phục vụ frontend.

## Nguồn giá

`GET /api/market/spot` lấy XAU spot từ Gold API (`api.gold-api.com/price/XAU`), cache dùng chung 60 giây và giữ timestamp nguồn. Frontend polling khi trang mở, hiển thị trạng thái Trực tiếp/Có độ trễ/Dữ liệu cũ. Biểu đồ **Close CSV** là lịch sử phiên riêng, không bị thay bằng báo giá live. Google Search/Finance không cung cấp endpoint realtime công khai ổn định để gọi trực tiếp.

## Chính sách tài khoản

- Admin: 0 token, không giới hạn lượt với model/mốc khả dụng; vẫn lưu lịch sử.
- User: 2 token cho một model, 6 token cho ba model; thiếu số dư thì bị chặn trước khi chạy.
- Guest: một lượt LightGBM thành công mỗi ngày.
- Admin có thể sửa/khóa/xóa mềm tài khoản; backend chặn tự xóa, tự hạ quyền và xóa Admin hoạt động cuối.

## Kiểm thử

```powershell
Set-Location "C:\Users\ADMIN\Downloads\Review Attached Content"
& ".\.venv\Scripts\python.exe" -m pytest backend/tests -q --junitxml=backend/reports/final-tests.xml
& ".\.venv\Scripts\python.exe" -m pytest backend/tests/test_admin.py backend/tests/test_api.py -q --junitxml=backend/reports/security-tests.xml
npm run typecheck
npm test
npm run build
node scripts/check-production.mjs
```

Các test backend bao phủ quyền sở hữu, Admin/User/Guest, token, replay request, admin cuối, artifact/parity và leakage. Frontend test bao phủ horizon, quote/live history, token và dữ liệu biểu đồ. Build có thể cảnh báo chunk JavaScript lớn hơn 500 kB nhưng vẫn hoàn tất.

## Trạng thái ML hiện tại

Kết quả 2026 là đánh giá hồi cứu vì dữ liệu 2026 đã được dùng trong các vòng phát triển trước. Model được chấm trên cùng cặp phiên gốc–đích; trong các mốc đã kiểm tra, model học máy chưa vượt Naive theo RMSE. Không bật các mốc dài nếu chưa có artifact và evaluation tương ứng. Chi tiết dataset, leakage test, lệnh và hạn chế nằm trong [docs/implementation-state.md](docs/implementation-state.md) và [docs/submission-report.md](docs/submission-report.md).

## Không commit secret

Không đưa `.env`, mật khẩu, token GitHub, database local, `node_modules`, `.venv`, raw CSV, log hoặc artifact thử nghiệm chưa kiểm định vào Git. Dùng `.env.example` làm mẫu cấu hình và cấp secret qua môi trường triển khai.
