import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Layers3 } from "lucide-react";
import { useStore } from "../../app/store";
import { evaluationStats } from "../../mocks/evaluation-runs";
import { fetchCachedEvaluations } from "../../services/evaluations";
import { number } from "../../services/config";
import type { EvaluationRun, ModelId } from "../../services/types";
import { Badge } from "../ui";

export function ModelHealthCard() {
  const { state } = useStore();
  const [runs, setRuns] = useState<EvaluationRun[]>([]);

  useEffect(() => {
    let active = true;
    void fetchCachedEvaluations().then((res) => {
      if (active) setRuns(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeCount = state.models.filter((m) => m.active).length;
  const maxSessions = Math.max(0, ...state.models.map((m) => m.horizon || 0));

  // Find 1-session XAU/USD evaluation run if available
  const run1 = runs.find((r) => r.instrument === "XAU/USD" && r.horizon === "1 phiên");
  let bestModel: { id: ModelId; rmse: number; mae: number } | null = null;
  let naiveRmse: number | null = null;

  if (run1) {
    const nStats = evaluationStats(run1, "Naive");
    if (nStats) naiveRmse = nStats.rmse;
    for (const id of Object.keys(run1.modelVersions) as ModelId[]) {
      const st = evaluationStats(run1, id);
      if (st && (!bestModel || st.rmse < bestModel.rmse)) {
        bestModel = { id, rmse: st.rmse, mae: st.mae };
      }
    }
  } else if (state.models.length) {
    const withRmse = state.models.filter((m) => typeof m.rmse === "number" && m.rmse > 0);
    if (withRmse.length) {
      const sorted = [...withRmse].sort((a, b) => (a.rmse || 999) - (b.rmse || 999));
      bestModel = {
        id: sorted[0].id,
        rmse: sorted[0].rmse!,
        mae: sorted[0].mae || 0,
      };
    }
  }

  const beatsNaive =
    bestModel != null && naiveRmse != null ? bestModel.rmse <= naiveRmse : null;

  return (
    <article className="panel overview-insight-card" aria-label="Sức khỏe mô hình">
      <div className="overview-card-head">
        <div className="overview-card-title">
          <span className="overview-card-icon">
            <Layers3 size={18} />
          </span>
          <div>
            <h2>Sức khỏe mô hình</h2>
            <p>Đối chiếu hồi cứu trên cùng tập kiểm tra</p>
          </div>
        </div>
        <Badge color={activeCount > 0 ? "green" : "muted"}>
          {activeCount}/{state.models.length || 4} khả dụng
        </Badge>
      </div>

      <dl className="overview-metric-list">
        <div>
          <dt>Phạm vi mốc hỗ trợ</dt>
          <dd>{maxSessions > 0 ? `1–${maxSessions} phiên giao dịch` : "Chưa sẵn sàng"}</dd>
        </div>
        <div>
          <dt>Mô hình sai số thấp nhất (1 phiên)</dt>
          <dd>
            {bestModel ? (
              <>
                <b>{bestModel.id}</b> · RMSE {number(bestModel.rmse, 2)} USD
              </>
            ) : (
              "Xem tại trang Mô hình"
            )}
          </dd>
        </div>
        {naiveRmse != null && (
          <div>
            <dt>Chuẩn cơ sở Naive (1 phiên)</dt>
            <dd>RMSE {number(naiveRmse, 2)} USD</dd>
          </div>
        )}
        <div>
          <dt>Đánh giá so với Naive</dt>
          <dd>
            {beatsNaive === null
              ? "Cần đối chiếu theo từng mốc phiên"
              : beatsNaive
                ? "Vượt hoặc ngang chuẩn Naive"
                : `Chưa vượt Naive (+${number(bestModel!.rmse - naiveRmse!, 2)} USD)`}
          </dd>
        </div>
      </dl>

      <div className="overview-card-foot">
        <Link className="text-link" to="/mo-hinh">
          Xem bảng so sánh & kiến trúc 4 mô hình
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
