"""Initial accounts, sessions, wallet, audit and idempotency schema."""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("users", sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("email", sa.String(254), nullable=False, unique=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.String(10), nullable=False),
        sa.Column("balance", sa.Integer, nullable=False),
        sa.Column("locked", sa.Boolean, nullable=False),
        sa.CheckConstraint("balance >= 0", name="balance_nonnegative"),
        sa.CheckConstraint("role IN ('user', 'admin')", name="valid_role"))
    op.create_table("sessions", sa.Column("token_hash", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(32), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("csrf_hash", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime, nullable=False))
    op.create_table("rate_buckets", sa.Column("key", sa.String(64), primary_key=True),
        sa.Column("count", sa.Integer, nullable=False), sa.Column("expires_at", sa.DateTime, nullable=False))
    op.create_table("orders", sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("user_id", sa.String(32), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("amount", sa.Integer, nullable=False), sa.Column("tokens", sa.Integer, nullable=False),
        sa.Column("method", sa.String(10), nullable=False), sa.Column("status", sa.String(12), nullable=False),
        sa.Column("created_at", sa.DateTime, nullable=False))
    op.create_table("predictions", sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("owner", sa.String(80), nullable=False, index=True), sa.Column("payload", sa.JSON, nullable=False))
    op.create_table("idempotency", sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("owner", sa.String(80), nullable=False), sa.Column("operation", sa.String(20), nullable=False),
        sa.Column("key", sa.String(128), nullable=False), sa.Column("fingerprint", sa.String(64), nullable=False),
        sa.Column("result_id", sa.String(32), nullable=False),
        sa.UniqueConstraint("owner", "operation", "key", name="uq_request"))
    op.create_table("guest_quotas", sa.Column("id", sa.String(96), primary_key=True))
    op.create_table("ledger", sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("user_id", sa.String(32), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("delta", sa.Integer, nullable=False), sa.Column("reason", sa.String(100), nullable=False),
        sa.Column("reference", sa.String(64), nullable=False, unique=True), sa.Column("created_at", sa.DateTime, nullable=False))
    op.create_table("audit", sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("actor", sa.String(80), nullable=False), sa.Column("action", sa.String(100), nullable=False),
        sa.Column("details", sa.JSON, nullable=False), sa.Column("created_at", sa.DateTime, nullable=False))


def downgrade():
    for table in ("audit", "ledger", "guest_quotas", "idempotency", "predictions", "orders", "rate_buckets", "sessions", "users"):
        op.drop_table(table)
