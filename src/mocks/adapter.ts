import type { DemoState, OrderStatus, Prediction } from "../services/types";
import { MIN_TOPUP, MODEL_COST, TOKEN_PRICE, uid } from "../services/config";

export function validateTopup(amount: number) {
  if (!Number.isSafeInteger(amount) || amount < MIN_TOPUP || amount % TOKEN_PRICE) {
    throw new Error("Nạp tối thiểu 20.000đ, theo bội số 5.000đ.");
  }
}

// Browser-only demo transitions. Real balance/ownership/idempotency belong to the server.
export function completeOrder(
  state: DemoState,
  id: string,
  actorId: string,
  status: OrderStatus,
): DemoState {
  const order = state.orders.find((o) => o.id === id && o.userId === actorId);
  if (!order || order.status !== "pending" || status === "pending") return state;
  return {
    ...state,
    orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    accounts:
      status === "paid"
        ? state.accounts.map((a) =>
            a.id === order.userId ? { ...a, balance: a.balance + order.tokens } : a,
          )
        : state.accounts,
    transactions:
      status === "paid"
        ? [
            {
              id: uid("TX"),
              userId: order.userId,
              delta: order.tokens,
              reason: `Nạp qua ${order.method === "bank" ? "ngân hàng" : "MoMo"}`,
              createdAt: new Date().toISOString(),
              reference: id,
            },
            ...state.transactions,
          ]
        : state.transactions,
  };
}

export function completePrediction(
  state: DemoState,
  result: Prediction,
  guestDay: string,
): DemoState {
  if (state.predictions.some((p) => p.id === result.id)) return state;
  const account = state.accounts.find((a) => a.id === result.userId);
  if (
    result.modelIds.some(
      (id) => !state.models.some((m) => m.id === id && m.active && m.horizon >= result.horizon),
    )
  ) {
    throw new Error("Mô hình vừa thay đổi trạng thái. Không trừ token; vui lòng chọn lại.");
  }
  if (result.userId === "guest") {
    if (state.guestDay === guestDay) throw new Error("Bạn đã dùng hết lượt miễn phí hôm nay.");
    return { ...state, guestDay };
  }
  if (!account || account.locked) throw new Error("Tài khoản không còn khả dụng. Không trừ token.");
  const cost = account.role === "admin" ? 0 : result.modelIds.length * MODEL_COST;
  if (account.balance < cost) throw new Error(`Bạn còn thiếu ${cost - account.balance} token.`);
  return {
    ...state,
    predictions: [{ ...result, cost }, ...state.predictions],
    accounts: state.accounts.map((a) =>
      a.id === account.id ? { ...a, balance: a.balance - cost } : a,
    ),
    transactions: cost
      ? [
          {
            id: uid("TX"),
            userId: account.id,
            delta: -cost,
            reason: `Dự báo ${result.modelIds.join(", ")}`,
            createdAt: result.createdAt,
            reference: result.id,
          },
          ...state.transactions,
        ]
      : state.transactions,
  };
}
