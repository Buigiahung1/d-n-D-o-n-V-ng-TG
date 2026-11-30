import { Link } from "react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { useStore } from "../app/store";
import { MarketChart, MarketSummary } from "../components/Market";
import { DataFreshness } from "../components/overview/DataFreshness";
import { RevealSection } from "../components/MotionPrimitives";
import { GoldCalculator } from "../components/overview/GoldCalculator";
import { ModelHealthCard } from "../components/overview/ModelHealthCard";
import { MonthlyHeatmap } from "../components/overview/MonthlyHeatmap";
import { PeriodPerformance } from "../components/overview/PeriodPerformance";
import { SessionKpiStrip } from "../components/overview/SessionKpiStrip";
import { TechnicalCard } from "../components/overview/TechnicalCard";
import { USE_MOCKS } from "../services/config";

export default function Dashboard() {
  const { state, user } = useStore();
  const hasUserPredictions = Boolean(
    user && state.predictions.some((p) => p.userId === user.id),
  );
  const showOnboarding = !user || !hasUserPredictions;

  return (
    <div className="dashboard-page">
      <div className="overview-hero-group">
        <MarketSummary
          primary
          action={
            <Link className="button button-gold" to="/du-doan">
              {user ? "Dự báo ngay" : "Dùng thử dự báo"}
              <ArrowRight size={17} />
            </Link>
          }
        />
        <SessionKpiStrip />
      </div>

      <RevealSection delay={0.03}>
        <PeriodPerformance />
      </RevealSection>

      <RevealSection delay={0.06}>
        <MarketChart />
      </RevealSection>

      <RevealSection delay={0.08} className="overview-insights-grid">
        <TechnicalCard />
        <ModelHealthCard />
      </RevealSection>

      <RevealSection delay={0.1}>
        <MonthlyHeatmap />
      </RevealSection>

      <RevealSection delay={0.12}>
        <GoldCalculator />
      </RevealSection>

      <RevealSection delay={0.14}>
        <DataFreshness />
      </RevealSection>

      {showOnboarding && (
        <>
          <div className="home-links">
            <div>
              <h2>Chất lượng mô hình</h2>
              <p>Đối chiếu sai số trên cùng tập kiểm tra.</p>
              <Link className="text-link" to="/mo-hinh">
                So sánh mô hình
                <ArrowRight size={16} />
              </Link>
            </div>
            <div>
              <h2>Hướng dẫn sử dụng</h2>
              <p>Cách đọc giá, chạy dự báo và sử dụng token.</p>
              <Link className="text-link" to="/huong-dan">
                <BookOpen size={16} />
                Mở hướng dẫn
              </Link>
            </div>
          </div>
          <nav className="getting-started" aria-label="Bắt đầu trong 4 bước">
            {[
              { n: "01", label: "Xem giá", to: "/gia-vang" },
              {
                n: "02",
                label: user ? "Nạp token" : "Dùng thử / đăng nhập",
                to: user ? "/token" : "/dang-nhap",
              },
              { n: "03", label: "Chọn mô hình & mốc", to: "/du-doan" },
              { n: "04", label: "Đọc kết quả", to: "/huong-dan#doc-ket-qua" },
            ].map((step) => (
              <Link key={step.n} to={step.to}>
                <span>{step.n}</span>
                {step.label}
                <ArrowRight size={14} />
              </Link>
            ))}
          </nav>
        </>
      )}

      {USE_MOCKS && (
        <p className="demo-disclaimer">
          Giá giao ngay theo nguồn công khai. Tài khoản và dự báo vẫn là bản demo.
        </p>
      )}
    </div>
  );
}
