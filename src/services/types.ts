export type Role = "guest" | "user" | "admin";
export type ModelId = "LightGBM" | "LSTM" | "GRU" | "Ensemble";
export type Instrument = "XAU/USD" | "GC=F";
export type ForecastHorizon = "sessions" | "week" | "month" | "quarter" | "year";
export type OrderStatus = "pending" | "paid" | "failed" | "cancelled" | "expired";
export interface Account {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  balance: number;
  locked?: boolean;
}
export interface GoldRecord {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}
export interface GoldModel {
  supportedSessions?: number[];
  research?: boolean;
  id: ModelId;
  version: string;
  active: boolean;
  horizon: number;
  description: string;
  mae: number | null;
  rmse: number | null;
  mape: number | null;
  r2: number | null;
  instruments?: Instrument[];
  supportedHorizons?: ForecastHorizon[];
}
export interface ForecastPoint {
  date: string;
  values: Partial<Record<ModelId, number>>;
}
export interface Prediction {
  research?: boolean;
  label?: string;
  calendarAssumption?: string;
  evaluation_run_id?: string;
  id: string;
  userId: string;
  createdAt: string;
  modelIds: ModelId[];
  versions: Partial<Record<ModelId, string>>;
  horizon: number;
  cost: number;
  lastClose: number;
  lastDate: string;
  points: ForecastPoint[];
  instrument?: Instrument;
  issuedAt?: string;
  runDate?: string;
  requestedHorizon?: ForecastHorizon;
  calendarTargetDate?: string;
  targetDate?: string;
  anchorAsOf?: string;
  anchorKind?: "quote" | "close";
  pointOnly?: boolean;
  demonstration?: boolean;
  fx?: { rate: number; updatedAt: string };
  rmseByDate?: Record<string, Partial<Record<ModelId, number>>>;
  bandLabel?: string;
}
export interface Order {
  environment?: "local-simulator";
  id: string;
  userId: string;
  amount: number;
  tokens: number;
  method: "bank" | "momo";
  status: OrderStatus;
  createdAt: string;
}
export interface Transaction {
  id: string;
  userId: string;
  delta: number;
  reason: string;
  createdAt: string;
  reference?: string;
}
export interface Audit {
  id: string;
  actor: string;
  action: string;
  createdAt: string;
}
export interface DemoState {
  accounts: Account[];
  currentId: string | null;
  models: GoldModel[];
  gold: GoldRecord[];
  predictions: Prediction[];
  orders: Order[];
  transactions: Transaction[];
  guestDay: string | null;
  audit: Audit[];
}
export interface ForecastOptions {
  modelIds: ModelId[];
  horizon: number;
  failure?: boolean;
  instrument?: Instrument;
  requestedHorizon?: ForecastHorizon;
  sessions?: number;
  anchor?: { price: number; date: string; asOf: string; kind: "quote" | "close" };
  fx?: { rate: number; updatedAt: string };
}

export interface EvaluationRun {
  research?: boolean;
  label?: string;
  evaluation_run_id?: string;
  id: string;
  instrument: Instrument;
  unit: "USD/troy oz";
  horizon: string;
  testStart: string;
  testEnd: string;
  datasetVersion: string;
  demonstration: boolean;
  modelVersions: Partial<Record<ModelId, string>>;
  points: {
    date: string;
    anchorDate?: string;
    actual: number;
    values: Partial<Record<ModelId | "Naive", number>>;
  }[];
}
