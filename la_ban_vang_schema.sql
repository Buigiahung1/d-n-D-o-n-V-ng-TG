-- ============================================================================
-- HỆ THỐNG THEO DÕI VÀ DỰ ĐOÁN GIÁ VÀNG — LA BÀN VÀNG
-- Tệp lược đồ cơ sở dữ liệu chuẩn hóa (DDL Schema - 9 bảng nghiệp vụ)
-- Tương thích: MySQL 8.0+ (InnoDB, utf8mb4, READ COMMITTED) & SQLite 3.35+
-- Nguồn đồng bộ: backend/db.py & Alembic migrations (0001_initial, 0002_user_deleted)
-- ============================================================================

-- Cấu hình phiên làm việc cho MySQL 8.0+ (bỏ qua dòng SET NAMES nếu chạy trên SQLite)
SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. Bảng users: Lưu thông tin tài khoản, vai trò, số dư ví token và cờ xóa mềm
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(32) NOT NULL,
    email VARCHAR(254) NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'user',
    balance INTEGER NOT NULL DEFAULT 0,
    locked BOOLEAN NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT 0,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT balance_nonnegative CHECK (balance >= 0),
    CONSTRAINT valid_role CHECK (role IN ('user', 'admin'))
);

-- ----------------------------------------------------------------------------
-- 2. Bảng sessions: Lưu mã băm SHA-256 của cookie phiên HttpOnly và CSRF token
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
    token_hash VARCHAR(64) NOT NULL,
    user_id VARCHAR(32) NOT NULL,
    csrf_hash VARCHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    CONSTRAINT pk_sessions PRIMARY KEY (token_hash),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE INDEX ix_sessions_user_id ON sessions (user_id);

-- ----------------------------------------------------------------------------
-- 3. Bảng rate_buckets: Giới hạn tần suất đăng nhập/đăng ký theo IP và tài khoản
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rate_buckets (
    `key` VARCHAR(64) NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    expires_at DATETIME NOT NULL,
    CONSTRAINT pk_rate_buckets PRIMARY KEY (`key`)
);

-- ----------------------------------------------------------------------------
-- 4. Bảng orders: Quản lý đơn nạp token (5.000 VNĐ = 1 token, tối thiểu 20.000 VNĐ)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(32) NOT NULL,
    user_id VARCHAR(32) NOT NULL,
    amount INTEGER NOT NULL,
    tokens INTEGER NOT NULL,
    method VARCHAR(10) NOT NULL,
    status VARCHAR(12) NOT NULL DEFAULT 'pending',
    created_at DATETIME NOT NULL,
    CONSTRAINT pk_orders PRIMARY KEY (id),
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT ck_orders_amount CHECK (amount >= 20000 AND amount <= 10000000 AND amount % 5000 = 0),
    CONSTRAINT ck_orders_method CHECK (method IN ('bank', 'momo')),
    CONSTRAINT ck_orders_status CHECK (status IN ('pending', 'paid', 'failed', 'cancelled', 'expired'))
);

CREATE INDEX ix_orders_user_id ON orders (user_id);

-- ----------------------------------------------------------------------------
-- 5. Bảng predictions: Lưu kết quả dự báo giá vàng JSON theo chủ sở hữu (user/guest)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS predictions (
    id VARCHAR(32) NOT NULL,
    owner VARCHAR(80) NOT NULL,
    payload JSON NOT NULL,
    CONSTRAINT pk_predictions PRIMARY KEY (id)
);

CREATE INDEX ix_predictions_owner ON predictions (owner);

-- ----------------------------------------------------------------------------
-- 6. Bảng idempotency: Chống xử lý trùng lặp / trừ token 2 lần khi gửi lại request
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 7. Bảng guest_quotas: Kiểm soát hạn mức dùng thử miễn phí 1 lượt/ngày theo IP
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS guest_quotas (
    id VARCHAR(96) NOT NULL,
    CONSTRAINT pk_guest_quotas PRIMARY KEY (id)
);

-- ----------------------------------------------------------------------------
-- 8. Bảng ledger: Sổ cái bất biến ghi nhận mọi biến động cộng/trừ số dư token
-- ----------------------------------------------------------------------------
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

CREATE INDEX ix_ledger_user_id ON ledger (user_id);

-- ----------------------------------------------------------------------------
-- 9. Bảng audit: Nhật ký kiểm toán bảo mật và thao tác quản trị hệ thống
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit (
    id VARCHAR(32) NOT NULL,
    actor VARCHAR(80) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details JSON NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT pk_audit PRIMARY KEY (id)
);

-- ----------------------------------------------------------------------------
-- Bảng quản lý phiên bản Alembic Migration
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alembic_version (
    version_num VARCHAR(32) NOT NULL,
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

INSERT INTO alembic_version (version_num) VALUES ('0002');
