import { evaluationData } from "./evaluation";
import type { EvaluationRun, GoldModel, GoldRecord, ModelId } from "../services/types";

export function demoEvaluationRuns(gold: GoldRecord[], models: GoldModel[]): EvaluationRun[] {
  const source = evaluationData(gold);
  let hash = 2166136261;
  for (const char of JSON.stringify([source, models.map((m) => [m.id, m.version])]))
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const snapshot = (hash >>> 0).toString(16);
  return [
    { key: "2025-q1", from: "2025-01-01", to: "2025-03-31" },
    { key: "2025-apr-may", from: "2025-04-01", to: "2025-05-30" },
  ].flatMap((period) => {
    const points = source.filter((p) => p.date >= period.from && p.date <= period.to);
    if (!points.length) return [];
    return [
      {
        id: `demo-comex-${period.key}-${snapshot}`,
        instrument: "GC=F",
        horizon: "1 phiên",
        unit: "USD/troy oz",
        testStart: points[0].date,
        testEnd: points.at(-1)!.date,
        datasetVersion: `comex-demo-${snapshot}`,
        demonstration: true,
        modelVersions: Object.fromEntries(models.map((m) => [m.id, m.version])),
        points: points.map((p) => ({
          date: p.date,
          actual: p.actual,
          values: {
            LightGBM: p.LightGBM,
            LSTM: p.LSTM,
            GRU: p.GRU,
            Ensemble: p.Ensemble,
            Naive: p.Naive,
          },
        })),
      } as EvaluationRun,
    ];
  });
}
export function evaluationStats(run: EvaluationRun, id: ModelId | "Naive") {
  const ids = Object.keys(run.modelVersions) as ModelId[];
  const points = run.points.filter(
    (p) =>
      Number.isFinite(p.actual) &&
      p.actual > 0 &&
      ids.every((model) => Number.isFinite(p.values[model])) &&
      Number.isFinite(p.values[id]),
  );
  if (!points.length) return null;
  const mean = points.reduce((sum, p) => sum + p.actual, 0) / points.length;
  const mse = points.reduce((sum, p) => sum + (p.values[id]! - p.actual) ** 2, 0) / points.length;
  const sst = points.reduce((sum, p) => sum + (p.actual - mean) ** 2, 0);
  return {
    n: points.length,
    mae: points.reduce((sum, p) => sum + Math.abs(p.values[id]! - p.actual), 0) / points.length,
    mse,
    rmse: Math.sqrt(mse),
    mape:
      (points.reduce((sum, p) => sum + Math.abs((p.values[id]! - p.actual) / p.actual), 0) /
        points.length) *
      100,
    r2: sst ? 1 - (mse * points.length) / sst : 0,
  };
}
