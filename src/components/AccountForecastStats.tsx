import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, BarChart3, Clock, Coins, Layers3 } from "lucide-react";
import { useStore } from "../app/store";
import { MODEL_COLORS } from "../mocks/data";
import { dateLabel, number } from "../services/config";
import { summarizeUserForecasts } from "../services/overview";
import { Badge, Empty } from "../components/ui";

export function AccountForecastStats() {
  const { state, user, role } = useStore();
  const userPredictions = useMemo(
    () => (user ? state.predictions.filter((p) => p.userId === user.id) : []),
    [state.predictions, user],
  );
  const stats = useMemo(
    () => summarizeUserForecasts(userPredictions, state.gold),
    [userPredictions, state.gold],
  );

  if (!user) return null;

  const maxHorizonCount = Math.max(
    1,
    ...stats.horizonDistribution.map((item) => item.count),
  );

  return (
    <section className="panel account-stats-panel" aria-label="Thống kê dự báo và sử dụng mô hình">
      <div className="panel-heading">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <BarChart3 size={18} style={{ color: "var(--gold)" }} />
            <h2>Thống kê hoạt động dự báo & sử dụng mô hình</h2>
          </div>
          <p>
            Tổng hợp toàn bộ lịch sử chạy mô hình, chi phí token và tần suất lựa chọn mốc phiên của{" "}
            {user.name}.
          </p>
        </div>
        <div className="account-stats-header-actions">
          <Link className="button button-outline button-small" to="/lich-su-du-doan">
            Lịch sử chi tiết
          </Link>
          <Link className="button button-gold button-small" to="/du-doan">
            Chạy dự báo mới
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {stats.totalRuns === 0 ? (
        <Empty
          title="Chưa có dữ liệu thống kê dự báo"
          description="Khi bạn chạy lượt dự báo đầu tiên, thống kê số lượt dùng từng mô hình và chi phí token sẽ xuất hiện tại đây."
          action={
            <Link className="button button-gold" to="/du-doan">
              Tạo dự báo đầu tiên
              <ArrowRight size={15} />
            </Link>
          }
        />
      ) : (
        <>
          <div className="account-stats-kpis">
            <div className="account-kpi-box">
              <span>
                <Layers3 size={14} /> Tổng lượt dự báo
              </span>
              <strong>{number(stats.totalRuns)} lượt</strong>
              <small>
                {number(stats.singleModelRuns)} lượt 1 mô hình · {number(stats.multiModelRuns)} lượt
                nhiều mô hình
              </small>
            </div>

            <div className="account-kpi-box">
              <span>
                <Coins size={14} /> Token đã dùng cho dự báo
              </span>
              <strong>{number(stats.totalTokensSpent)} token</strong>
              <small>
                Số dư hiện tại: <b>{number(user.balance)} token</b>{" "}
                {role === "admin" ? "(Admin miễn phí)" : "(2 token / mô hình · Ensemble 5 token)"}
              </small>
            </div>

            <div className="account-kpi-box">
              <span>
                <Clock size={14} /> Mốc phiên phổ biến
              </span>
              <strong>
                {stats.mostUsedHorizon
                  ? `${stats.mostUsedHorizon.horizon} phiên`
                  : "—"}
              </strong>
              <small>
                {stats.mostUsedHorizon
                  ? `${number(stats.mostUsedHorizon.count)} lượt · Trung bình ${number(stats.avgHorizon, 1)} phiên/lượt`
                  : "Chưa có dữ liệu"}
              </small>
            </div>

            <div className="account-kpi-box">
              <span>Lượt dự báo gần nhất</span>
              {stats.latestPrediction ? (
                <>
                  <strong>
                    {stats.latestPredictedPrice != null
                      ? `${number(stats.latestPredictedPrice, 2)} USD`
                      : "—"}
                  </strong>
                  <small>
                    {stats.latestPrediction.modelIds.join(", ")} ·{" "}
                    {stats.latestPrediction.horizon} phiên
                    {stats.latestTargetDate ? ` (Đích ${dateLabel(stats.latestTargetDate)})` : ""}
                    {stats.latestRealizedPrice != null
                      ? ` · Thực tế ${number(stats.latestRealizedPrice, 2)}`
                      : ""}
                  </small>
                </>
              ) : (
                <strong>—</strong>
              )}
            </div>
          </div>

          <div className="account-stats-breakdown">
            <div className="account-breakdown-card">
              <div className="account-breakdown-head">
                <h3>Số lượt dùng theo mô hình</h3>
                <Badge color="muted">{number(stats.totalRuns)} lượt</Badge>
              </div>
              <div className="model-usage-list">
                {stats.modelUsage.map((item) => (
                  <div key={item.id} className="model-usage-row">
                    <div className="model-usage-label">
                      <span>
                        <i
                          className="legend-dot"
                          style={{ background: MODEL_COLORS[item.id] }}
                        />
                        <b>{item.id}</b>
                      </span>
                      <span className="model-usage-count">
                        <b>{number(item.runs)} lượt</b> ({number(item.sharePct, 0)}%)
                      </span>
                    </div>
                    <div className="model-usage-track" aria-hidden="true">
                      <div
                        className="model-usage-fill"
                        style={{
                          width: `${Math.max(item.runs > 0 ? 4 : 0, Math.min(100, item.sharePct))}%`,
                          background: MODEL_COLORS[item.id],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="account-breakdown-card">
              <div className="account-breakdown-head">
                <h3>Phân bổ theo số phiên dự báo</h3>
                <Badge color="muted">
                  {stats.realizedEvaluated
                    ? `${stats.realizedEvaluated.count} lượt đã có Close`
                    : "1–7 phiên"}
                </Badge>
              </div>
              <div className="horizon-usage-list">
                {stats.horizonDistribution.map((item) => {
                  const pct = (item.count / maxHorizonCount) * 100;
                  return (
                    <div key={item.horizon} className="horizon-usage-row">
                      <span className="horizon-usage-name">{item.horizon} phiên</span>
                      <div className="model-usage-track" aria-hidden="true">
                        <div
                          className="model-usage-fill"
                          style={{
                            width: `${Math.max(6, pct)}%`,
                            background: "var(--gold)",
                          }}
                        />
                      </div>
                      <span className="horizon-usage-val">{number(item.count)} lượt</span>
                    </div>
                  );
                })}
              </div>

              <div className="account-stats-note">
                {stats.realizedEvaluated ? (
                  <span>
                    Sai số tuyệt đối trung bình (MAE) trên{" "}
                    <b>{number(stats.realizedEvaluated.count)} lượt</b> đã đóng phiên đích:{" "}
                    <b>{number(stats.realizedEvaluated.meanAbsError, 2)} USD</b>.
                  </span>
                ) : (
                  <span>
                    Các lượt có ngày đích đã qua và có Close trong snapshot sẽ tự động hiển thị MAE
                    đối chiếu tại đây.
                  </span>
                )}
                {stats.latestPrediction && (
                  <Link
                    className="text-link"
                    to={`/lich-su-du-doan/${stats.latestPrediction.id}`}
                  >
                    Mở chi tiết lượt gần nhất
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
