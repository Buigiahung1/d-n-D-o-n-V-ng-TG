import { motion } from "motion/react";
import { Link } from "react-router";
import {
  ArrowDown,
  ArrowRight,
  BrainCircuit,
  Cpu,
  GitMerge,
  Layers3,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { MODEL_COLORS } from "../mocks/data";
import { evaluationStats } from "../mocks/evaluation-runs";
import { number } from "../services/config";
import { modelTokenCost } from "../services/forecast";
import type { EvaluationRun, GoldModel, ModelId, Role } from "../services/types";
import { Badge } from "./ui";

interface ModelSpec {
  id: ModelId;
  family: string;
  tagline: string;
  summary: string;
  inputSpec: string;
  archSpec: string;
  strength: string;
  accessNote: string;
  highlightGuest?: boolean;
  icon: typeof Zap;
}

const MODEL_SPECS: ModelSpec[] = [
  {
    id: "LightGBM",
    family: "Gradient Boosted Trees",
    tagline: "Cây quyết định tăng cường tốc độ cao",
    summary:
      "Xây dựng tuần tự các cây quyết định nông để học quan hệ phi tuyến từ biến động giá, biên độ nến và độ lệch chuẩn ngắn hạn mà không cần chuẩn hóa thang đo.",
    inputSpec: "Vector 10 đặc trưng nhân quả tại phiên gốc",
    archSpec: "Lưới 7–15 lá · 50–100 cây quyết định",
    strength: "Tốc độ suy luận nhanh nhất, ổn định và bám sát chuẩn cơ sở Naive.",
    accessNote: "Mở miễn phí 1 lượt/ngày cho Khách",
    highlightGuest: true,
    icon: Zap,
  },
  {
    id: "LSTM",
    family: "Long Short-Term Memory",
    tagline: "Mạng nơ-ron hồi tiếp ghi nhớ dài hạn",
    summary:
      "Sử dụng ba cổng điều tiết (quên, nạp, xuất) để duy trì trạng thái bộ nhớ qua chuỗi nhiều phiên liên tiếp, giúp nhận diện quán tính xu hướng và nhịp điều chỉnh.",
    inputSpec: "Chuỗi trượt 10 phiên × 10 đặc trưng (Z-score Train)",
    archSpec: "LSTM(10 → 16) + Linear(16 → 1) · Adam lr 0.003",
    strength: "Nắm bắt phụ thuộc chuỗi theo thời gian khi thị trường có xu hướng rõ.",
    accessNote: "Thành viên: 2 token / lượt · Admin: miễn phí",
    icon: BrainCircuit,
  },
  {
    id: "GRU",
    family: "Gated Recurrent Unit",
    tagline: "Mạng hồi tiếp có cổng gọn nhẹ, ít tham số",
    summary:
      "Rút gọn cấu trúc cổng của LSTM thành hai cổng cập nhật và đặt lại, giảm số lượng trọng số cần học trên tập dữ liệu phiên ngày nhằm hạn chế quá khớp (overfitting).",
    inputSpec: "Chuỗi trượt 10 phiên × 10 đặc trưng (Z-score Train)",
    archSpec: "GRU(10 → 16) + Linear(16 → 1) · GradClip 1.0",
    strength: "Cân bằng tốt giữa tốc độ huấn luyện, độ mượt và khả năng ghi nhớ chuỗi.",
    accessNote: "Thành viên: 2 token / lượt · Admin: miễn phí",
    icon: Cpu,
  },
  {
    id: "Ensemble",
    family: "Convex Validation Blend",
    tagline: "Tổ hợp trọng số tối ưu từ 3 mô hình",
    summary:
      "Kết hợp tuyến tính đầu ra của LightGBM, LSTM và GRU bằng bộ trọng số lồi dương được chọn trên tập Validation 2025 để trung hòa sai số cực đoan của từng mô hình đơn lẻ.",
    inputSpec: "Dự báo đồng thời của LightGBM + LSTM + GRU",
    archSpec: "Lưới trọng số dương bước 0.1 tối ưu RMSE Validation",
    strength: "Giảm phương sai dự báo, hạn chế rủi ro lệch hướng của một kiến trúc đơn.",
    accessNote: "Thành viên: 5 token / lượt · Admin: miễn phí",
    icon: GitMerge,
  },
];

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "10 đặc trưng nhân quả",
    detail: "Tỷ suất sinh lời trễ 1–20 phiên, biên độ nến (H−L)/C, thân nến (C−O)/C và độ biến động 20 phiên.",
    icon: Layers3,
  },
  {
    step: "02",
    title: "Walk-Forward 2020–2025",
    detail: "Huấn luyện mở rộng qua các fold 2022–2024, chọn siêu tham số & trọng số trên Validation 2025.",
    icon: Workflow,
  },
  {
    step: "03",
    title: "Chống rò rỉ dữ liệu",
    detail: "Loại bỏ các mẫu có nhãn vượt ranh giới tập chia; bộ chuẩn hóa Z-score chỉ fit trên tập Train.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Đối chiếu chuẩn Naive",
    detail: "Mọi mô hình đều chấm trên cùng cặp phiên gốc–đích năm 2026 cạnh đường chuẩn giữ nguyên giá gốc.",
    icon: Sparkles,
  },
];

export function ModelIntroSection({
  models,
  activeRun,
  role,
  onScrollToCompare,
}: {
  models: GoldModel[];
  activeRun?: EvaluationRun;
  role: Role;
  onScrollToCompare: () => void;
}) {
  const modelMap = new Map(models.map((m) => [m.id, m]));

  return (
    <section className="model-showcase" aria-label="Giới thiệu 4 mô hình dự báo">
      <div className="panel model-pipeline-panel">
        <div className="model-pipeline-header">
          <div>
            <span className="eyebrow">KIẾN TRÚC HỆ THỐNG DỰ BÁO</span>
            <h2>4 mô hình học máy & học sâu trên cùng đường ống dữ liệu</h2>
            <p>
              La Bàn Vàng kết hợp cây quyết định tăng cường, hai biến thể mạng nơ-ron hồi tiếp và mô
              hình tổ hợp trọng số để cung cấp nhiều góc nhìn độc lập cho mốc 1–7 phiên giao dịch.
            </p>
          </div>
          <button type="button" className="button button-outline" onClick={onScrollToCompare}>
            Xuống bảng so sánh
            <ArrowDown size={15} />
          </button>
        </div>

        <div className="model-pipeline-grid">
          {PIPELINE_STEPS.map(({ step, title, detail, icon: Icon }) => (
            <div key={step} className="model-pipeline-step">
              <div className="model-pipeline-step-top">
                <span className="model-pipeline-num">{step}</span>
                <Icon size={17} />
              </div>
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="model-intro-grid">
        {MODEL_SPECS.map((spec, idx) => {
          const catalogItem = modelMap.get(spec.id);
          const active = catalogItem ? catalogItem.active : true;
          const maxHorizon = catalogItem?.horizon || 7;
          const evalMetric = activeRun ? evaluationStats(activeRun, spec.id) : null;
          const rmse = evalMetric?.rmse ?? catalogItem?.rmse ?? null;
          const mae = evalMetric?.mae ?? catalogItem?.mae ?? null;
          const Icon = spec.icon;
          const color = MODEL_COLORS[spec.id];

          return (
            <motion.article
              key={spec.id}
              className="panel model-intro-card"
              style={{ "--model-accent": color } as React.CSSProperties}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.32, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
            >
              <div className="model-intro-card-head">
                <div className="model-intro-title-group">
                  <span
                    className="model-intro-icon"
                    style={{
                      color,
                      background: `color-mix(in srgb, ${color} 14%, var(--surface))`,
                      borderColor: `color-mix(in srgb, ${color} 35%, var(--border))`,
                    }}
                  >
                    <Icon size={19} />
                  </span>
                  <div>
                    <div className="model-intro-name-row">
                      <h3>{spec.id}</h3>
                      <span className="model-intro-family">{spec.family}</span>
                    </div>
                    <p className="model-intro-tagline">{spec.tagline}</p>
                  </div>
                </div>
                <Badge color={active ? "green" : "muted"}>
                  {active ? `1–${maxHorizon} phiên` : "Tạm ngưng"}
                </Badge>
              </div>

              <p className="model-intro-summary">{spec.summary}</p>

              <dl className="model-intro-specs">
                <div>
                  <dt>Đầu vào</dt>
                  <dd>{spec.inputSpec}</dd>
                </div>
                <div>
                  <dt>Cấu hình</dt>
                  <dd>{spec.archSpec}</dd>
                </div>
                <div>
                  <dt>Thế mạnh</dt>
                  <dd>{spec.strength}</dd>
                </div>
              </dl>

              <div className="model-intro-card-foot">
                <div className="model-intro-metric-chip">
                  {rmse != null ? (
                    <span>
                      RMSE ({activeRun?.horizon || "tham chiếu"}):{" "}
                      <b>{number(rmse, 2)} USD</b>
                      {mae != null && <small> · MAE {number(mae, 2)}</small>}
                    </span>
                  ) : (
                    <span>
                      Chi phí lượt chạy:{" "}
                      <b>{role === "admin" ? "0 token (Admin)" : `${modelTokenCost(spec.id)} token / lượt`}</b>
                    </span>
                  )}
                  <small className={spec.highlightGuest ? "model-guest-pill" : ""}>
                    {spec.accessNote}
                  </small>
                </div>

                <div className="model-intro-actions">
                  <button type="button" className="text-link" onClick={onScrollToCompare}>
                    Đối chiếu sai số
                    <ArrowDown size={14} />
                  </button>
                  <Link className="button button-outline button-small" to={`/du-doan?model=${spec.id}`}>
                    Dự báo với {spec.id}
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
