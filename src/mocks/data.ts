import type { DemoState, GoldRecord, GoldModel, ModelId, Prediction } from "../services/types";
import { DEMO_DATE, uid } from "../services/config";
import { evaluationData, evaluationMetrics } from "./evaluation";

export const MODEL_COLORS: Record<ModelId, string> = {
  LightGBM: "#bc9145",
  LSTM: "#7f83ca",
  GRU: "#47a596",
  Ensemble: "#527eb7",
};
export const DEMO_MODELS: GoldModel[] = [
  {
    id: "LightGBM",
    version: "v2.1.0",
    active: true,
    horizon: 7,
    description: "Học máy tăng cường, xử lý nhanh và hiệu quả với dữ liệu chuỗi thời gian.",
    mae: 18.42,
    rmse: 24.65,
    mape: 0.58,
    r2: 0.962,
  },
  {
    id: "LSTM",
    version: "v1.3.0",
    active: true,
    horizon: 7,
    description: "Mạng nơ-ron ghi nhớ dài hạn, nhận diện các xu hướng trong lịch sử giá.",
    mae: 21.36,
    rmse: 28.91,
    mape: 0.67,
    r2: 0.948,
  },
  {
    id: "GRU",
    version: "v1.2.0",
    active: true,
    horizon: 7,
    description: "Mạng hồi tiếp có cổng, cân bằng giữa tốc độ và khả năng ghi nhớ.",
    mae: 20.14,
    rmse: 27.32,
    mape: 0.63,
    r2: 0.954,
  },
  {
    id: "Ensemble",
    version: "v1.0.0",
    active: true,
    horizon: 7,
    description: "Kết hợp đầu ra của LightGBM, LSTM và GRU bằng trọng số đánh giá.",
    mae: 17.85,
    rmse: 23.78,
    mape: 0.56,
    r2: 0.965,
  },
];

export function makeGold(): GoldRecord[] {
  const records: GoldRecord[] = [];
  const end = new Date(`${DEMO_DATE}T12:00:00Z`);
  for (let i = 365; i >= 0; i--) {
    const date = new Date(end);
    date.setUTCDate(date.getUTCDate() - i);
    if ([0, 6].includes(date.getUTCDay())) continue;
    const t = 365 - i;
    const close = +(
      2310 +
      t * 2.83 +
      Math.sin(t * 0.075) * 83 +
      Math.cos(t * 0.34) * 27 +
      Math.sin(t * 1.32) * 12
    ).toFixed(2);
    records.push({
      date: date.toISOString().slice(0, 10),
      open: +(close - Math.sin(t) * 14).toFixed(2),
      close,
      high: +(close + 17.4).toFixed(2),
      low: +(close - 21.8).toFixed(2),
      volume: 120000 + Math.round(Math.abs(Math.sin(t)) * 93000),
    });
  }
  // Keep complete date–price records together, including the final two sessions.
  records[records.length - 2] = {
    date: "2025-06-17",
    open: 3358.2,
    high: 3392.4,
    low: 3345.7,
    close: 3371.1,
    volume: 183420,
  };
  records[records.length - 1] = {
    date: DEMO_DATE,
    open: 3373.5,
    high: 3421.4,
    low: 3361.2,
    close: 3412.5,
    volume: 201630,
  };
  return records.sort((a, b) => a.date.localeCompare(b.date));
}

export function initialState(): DemoState {
  const gold = makeGold();
  const evaluation = evaluationData(gold);
  return {
    accounts: [
      {
        id: "demo-user",
        name: "Nguyễn Minh Anh",
        email: "minhanh@example.test",
        role: "user",
        balance: 0,
      },
      {
        id: "demo-admin",
        name: "Quản trị viên",
        email: "admin@example.test",
        role: "admin",
        balance: 0,
      },
    ],
    currentId: null,
    models: DEMO_MODELS.map((m) => ({ ...m, ...evaluationMetrics(evaluation, m.id) })),
    gold,
    predictions: [],
    orders: [],
    transactions: [],
    guestDay: null,
    audit: [],
  };
}

export function makePrediction(
  userId: string,
  modelIds: ModelId[],
  horizon: number,
  gold: GoldRecord[],
  cost: number,
  models: GoldModel[],
): Prediction {
  const last = [...gold].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
  const dates: string[] = [];
  const date = new Date(`${last.date}T12:00:00Z`);
  while (dates.length < horizon) {
    date.setUTCDate(date.getUTCDate() + 1);
    // Illustrative COMEX calendar: weekends and Juneteenth excluded.
    const iso = date.toISOString().slice(0, 10);
    if (![0, 6].includes(date.getUTCDay()) && iso !== "2025-06-19") dates.push(iso);
  }
  return {
    id: uid("DB"),
    userId,
    createdAt: new Date().toISOString(),
    modelIds,
    horizon,
    cost,
    lastClose: last.close,
    lastDate: last.date,
    versions: Object.fromEntries(
      modelIds.map((id) => [id, models.find((m) => m.id === id)?.version || "v1.0.0"]),
    ),
    points: dates.map((date, index) => ({
      date,
      values: Object.fromEntries(
        modelIds.map((id, mi) => [
          id,
          +(last.close + (index + 1) * (11 + mi * 3.8) + Math.sin(index * 1.6 + mi) * 8).toFixed(2),
        ]),
      ),
    })),
  };
}
