# La Bàn Vàng

Ứng dụng React/Vite + FastAPI cho dữ liệu XAU/USD, dự báo theo phiên, đánh giá model, ví token và quản trị tài khoản. Bản hiện tại phục vụ **backtest thử nghiệm**; các kết quả và trạng thái model phải được đọc cùng metadata trong bundle.

## Yêu cầu

- Windows PowerShell 5.1+
- Python 3.11+
- Node.js >= 22.12 và Corepack/pnpm 10.34.3 (hoặc npm)
- Git
- *(Tuỳ chọn)* MySQL Server 8.x nếu muốn lưu dữ liệu trên MySQL thay vì SQLite mặc định

## Cài đặt ban đầu

Chạy tại thư mục gốc dự án:

```powershell
git clone https://github.com/Buigiahung1/d-n-D-o-n-V-ng-TG.git
Set-Location .\d-n-D-o-n-V-ng-TG

python -m venv .venv
& ".\.venv\Scripts\python.exe" -m pip install --upgrade pip
& ".\.venv\Scripts\python.exe" -m pip install -r backend/requirements-recurrent.txt

corepack enable
pnpm install --frozen-lockfile
```

Nếu máy không dùng pnpm, có thể dùng `npm install` thay cho `pnpm install`.

## Chuẩn bị dữ liệu raw & huấn luyện model

Đặt bảy file CSV cùng nguồn vào `data/raw/` với tên:

```text
xauusd-daily-2020.csv ... xauusd-daily-2026.csv
```

Raw CSV không được ghi đè và không được commit theo `.gitignore`. Pipeline sắp xếp ngày, loại bản ghi trùng/thiếu/OHLC không hợp lệ, lưu metadata và dùng cách chia thời gian: Train 2020–2024, Validation 2025, đánh giá 2026. Giá Close được giả định khả dụng sau khi phiên ngày hoàn tất; đây là giả định của dữ liệu ngày, không phải feed intraday.

Nếu thư mục `artifacts/walkforward-v2` chưa có sẵn trên máy, chạy lệnh train:

```powershell
& ".\.venv\Scripts\python.exe" -m backend.train_walkforward --output artifacts/walkforward-v2
```

Bundle hiện dùng cho local là `artifacts/walkforward-v2`, gồm Naive, LightGBM, LSTM, GRU và Ensemble cho mốc 1–7 phiên, kèm selection, scaler/metadata và evaluation. Artifact và raw data bị loại khỏi Git để repo nhẹ và tránh đóng gói dữ liệu nguồn; hãy chạy lệnh train sau khi copy CSV. Mốc tháng/quý/năm chưa có artifact kiểm định riêng nên giao diện giữ trạng thái chưa sẵn sàng.

## Cách launch dự án từ máy local

### Bước 1: Chọn cấu hình Database (`MySQL` hoặc `SQLite`)

- **Cách A — Dùng MySQL qua `backend/.env` (khuyên dùng khi làm việc với DB MySQL thật):**
  Tạo file `backend/.env` (đã được `.gitignore` loại trừ sẵn khỏi Git) dựa theo [backend/.env.example](backend/.env.example):

  ```env
  APP_ENV=local
  DATABASE_URL=mysql+pymysql://USER:PASSWORD@127.0.0.1:3306/TEN_DB
  ALLOWED_ORIGINS=http://127.0.0.1:8010,http://localhost:8010
  COOKIE_SECURE=false
  SESSION_HOURS=12
  PAYMENTS_ENABLED=false
  RESEARCH_BUNDLE=artifacts/walkforward-v2
  SERVE_FRONTEND=true
  ```

  [backend/settings.py](backend/settings.py) sẽ tự động nạp `backend/.env` khi chạy local (các biến `$env:*` đặt trực tiếp trong PowerShell sẽ luôn được ưu tiên nếu tồn tại).

- **Cách B — Dùng SQLite mặc định (`backend/local.db`):**
  Không cần tạo `backend/.env`. Script [scripts/serve-local.ps1](scripts/serve-local.ps1) sẽ tự thiết lập SQLite local, `artifacts/walkforward-v2` và `SERVE_FRONTEND=true`.

### Bước 2: Khởi tạo bảng & tài khoản Admin (chạy 1 lần cho DB mới)

```powershell
# Tạo / cập nhật schema bảng (đọc DATABASE_URL từ backend/.env hoặc biến môi trường)
& ".\.venv\Scripts\python.exe" -m alembic -c backend/alembic.ini upgrade head

# Tạo tài khoản quản trị; lệnh sẽ yêu cầu nhập mật khẩu (>= 12 ký tự) trong terminal
& ".\.venv\Scripts\python.exe" -m backend.manage create-admin `
  --email "admin@example.test" --name "Local Admin"
```

### Bước 3: Build frontend production

Mỗi khi thay đổi mã nguồn `src/` hoặc `index.html`, build lại bản production vào `dist/` để backend phục vụ:

```powershell
$env:VITE_USE_MOCKS = "false"
$env:VITE_API_BASE_URL = "/api"
npm run typecheck
npm run build
node scripts/check-production.mjs
```

### Bước 4: Khởi chạy server local (`http://localhost:8010`)

Chạy một cổng chung cả API lẫn giao diện `dist/`:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\serve-local.ps1 -Port 8010
```

Hoặc nếu đã tạo `backend/.env` và muốn chạy thẳng `uvicorn` (kèm xóa biến cũ nếu trước đó từng set trong terminal):

```powershell
Remove-Item Env:APP_ENV, Env:DATABASE_URL, Env:RESEARCH_BUNDLE, Env:SERVE_FRONTEND, Env:ALLOWED_ORIGINS -ErrorAction SilentlyContinue
& ".\.venv\Scripts\python.exe" -m uvicorn backend.app:app --host 127.0.0.1 --port 8010
```

Mở trình duyệt tại **[http://localhost:8010/](http://localhost:8010/)** hoặc **[http://127.0.0.1:8010/](http://127.0.0.1:8010/)**. Dừng server bằng `Ctrl + C`.

> **Lưu ý về trình duyệt & cookie:** Cookie đăng nhập (`lbv_session`) gắn riêng theo hostname. Nếu bạn đăng nhập trên `http://localhost:8010/` rồi mở `http://127.0.0.1:8010/` (hoặc ngược lại), trình duyệt sẽ không tự mang cookie qua và cần đăng nhập lại trên địa chỉ đó.

### Chế độ dev UI nhanh (tuỳ chọn)

Nếu chỉ chỉnh sửa giao diện với dữ liệu minh họa (không cần kết nối backend):

```powershell
npm run dev
```

Vite dev server mặc định chạy ở `http://localhost:8443`.

## Nguồn giá

`GET /api/market/spot` lấy XAU spot từ Gold API (`api.gold-api.com/price/XAU`), cache dùng chung 60 giây và giữ timestamp nguồn. Frontend polling khi trang mở, hiển thị trạng thái Trực tiếp/Có độ trễ/Dữ liệu cũ. Biểu đồ **Close CSV** là lịch sử phiên riêng, không bị thay bằng báo giá live. Google Search/Finance không cung cấp endpoint realtime công khai ổn định để gọi trực tiếp.

## Chính sách tài khoản

- Admin: 0 token, không giới hạn lượt với model/mốc khả dụng; vẫn lưu lịch sử.
- User: 2 token cho một model, 6 token cho ba model; thiếu số dư thì bị chặn trước khi chạy.
- Guest: một lượt LightGBM thành công mỗi ngày.
- Admin có thể sửa/khóa/xóa mềm tài khoản; backend chặn tự xóa, tự hạ quyền và xóa Admin hoạt động cuối.

## Kiểm thử

Chạy tại thư mục gốc dự án:

```powershell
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

Không đưa `.env`, mật khẩu, token GitHub, database local, `node_modules`, `.venv`, raw CSV, log hoặc artifact thử nghiệm chưa kiểm định vào Git. Dùng [.env.example](.env.example) và [backend/.env.example](backend/.env.example) làm mẫu cấu hình và cấp secret qua môi trường triển khai.
