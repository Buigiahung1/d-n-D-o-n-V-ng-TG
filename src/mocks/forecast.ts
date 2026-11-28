import type { ForecastOptions, GoldModel, Prediction } from "../services/types";
import { uid } from "../services/config";
import { forecastPlan } from "../services/forecast";

export function makeFuturePrediction(
  userId: string,
  options: ForecastOptions,
  models: GoldModel[],
  cost: number,
  issued = new Date(),
): Prediction {
  if (!options.anchor || !Number.isFinite(options.anchor.price) || options.anchor.price <= 0)
    throw new Error("Chưa có giá gốc hợp lệ.");
  const requestedHorizon = options.requestedHorizon || "sessions";
  const plan = forecastPlan(requestedHorizon, options.sessions || options.horizon, issued);
  const dates = requestedHorizon === "sessions" ? plan.dates : [plan.targetDate];
  return {
    id: uid("DB"),
    userId,
    modelIds: options.modelIds,
    versions: Object.fromEntries(
      options.modelIds.map((id) => [id, models.find((m) => m.id === id)?.version]),
    ),
    horizon: plan.steps,
    cost,
    createdAt: issued.toISOString(),
    issuedAt: issued.toISOString(),
    runDate: plan.runDate,
    instrument: options.instrument || "XAU/USD",
    lastClose: options.anchor.price,
    lastDate: options.anchor.date,
    anchorAsOf: options.anchor.asOf,
    anchorKind: options.anchor.kind,
    requestedHorizon,
    calendarTargetDate: plan.calendarTargetDate,
    targetDate: plan.targetDate,
    pointOnly: requestedHorizon !== "sessions",
    demonstration: true,
    fx: options.fx,
    points: dates.map((date, i) => ({
      date,
      values: Object.fromEntries(
        options.modelIds.map((id, mi) => [
          id,
          +(
            options.anchor!.price *
            (1 + 0.0018 * (requestedHorizon === "sessions" ? i + 1 : plan.steps) + mi * 0.0006)
          ).toFixed(2),
        ]),
      ),
    })),
  };
}
