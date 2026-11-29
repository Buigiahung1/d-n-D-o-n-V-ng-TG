import { evaluationStats } from "../mocks/evaluation-runs";
import { api } from "./api";
import { API_BASE_URL, USE_MOCKS } from "./config";
import type { EvaluationRun, ModelId } from "./types";

let cachedRunsPromise: Promise<EvaluationRun[]> | null = null;

/** Shared cached fetch for `/api/models/evaluation` across Overview and Forecast views. */
export function fetchCachedEvaluations(): Promise<EvaluationRun[]> {
  if (USE_MOCKS || !API_BASE_URL) return Promise.resolve([]);
  if (!cachedRunsPromise) {
    cachedRunsPromise = api
      .get<EvaluationRun[]>("/models/evaluation")
      .then((runs) => (Array.isArray(runs) ? runs : []))
      .catch(() => {
        cachedRunsPromise = null;
        return [];
      });
  }
  return cachedRunsPromise;
}

/** Build a lookup map from session step (1..7) to per-model backtest RMSE. */
export function extractRmseByStep(
  runs: EvaluationRun[],
): Record<number, Partial<Record<ModelId, number>>> {
  const map: Record<number, Partial<Record<ModelId, number>>> = {};
  for (const run of runs) {
    if (run.instrument !== "XAU/USD") continue;
    const match = /^(\d+)\s+phiên$/.exec(run.horizon);
    if (!match) continue;
    const step = Number(match[1]);
    const perModel: Partial<Record<ModelId, number>> = {};
    for (const id of Object.keys(run.modelVersions) as ModelId[]) {
      const stats = evaluationStats(run, id);
      if (stats && Number.isFinite(stats.rmse)) perModel[id] = stats.rmse;
    }
    map[step] = perModel;
  }
  return map;
}
