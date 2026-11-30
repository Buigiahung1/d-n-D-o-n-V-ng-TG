import { useState } from "react";
import { Calculator } from "lucide-react";
import { useAnimatedValue } from "../../hooks/useMotionReady";
import { useMarket } from "../../app/market";
import { useStore } from "../../app/store";
import { FX_RATE, number } from "../../services/config";
import { convertGold, type GoldUnit } from "../../services/overview";

const UNIT_LABELS: Record<GoldUnit, string> = {
  luong: "Lượng (cây · 37,5g)",
  chi: "Chỉ (3,75g)",
  oz: "Troy ounce (31,1035g)",
  gram: "Gram (g)",
};

const PRESETS: { label: string; amount: string; unit: GoldUnit }[] = [
  { label: "1 chỉ", amount: "1", unit: "chi" },
  { label: "5 chỉ", amount: "5", unit: "chi" },
  { label: "1 lượng", amount: "1", unit: "luong" },
  { label: "5 lượng", amount: "5", unit: "luong" },
  { label: "1 troy oz", amount: "1", unit: "oz" },
];

export function GoldCalculator() {
  const { state } = useStore();
  const { quote, fx } = useMarket();
  const [amountInput, setAmountInput] = useState("1");
  const [unit, setUnit] = useState<GoldUnit>("luong");

  const lastClose = state.gold.at(-1)?.close;
  const spotUsd = quote?.price || lastClose || 0;
  const usdVnd = fx?.usdVnd || FX_RATE;
  const trimmed = amountInput.trim();
  const parsedAmount = trimmed === "" ? NaN : Number(trimmed.replace(",", "."));
  const result = spotUsd > 0 ? convertGold(parsedAmount, unit, spotUsd, usdVnd) : null;
  const animatedVndTotal = useAnimatedValue(result?.vndTotal ?? null, 300);
  const animatedUsdTotal = useAnimatedValue(result?.usdTotal ?? null, 300);

  return (
    <section className="panel overview-calc-panel" aria-label="Máy tính quy đổi giá trị vàng">
      <div className="panel-heading">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Calculator size={18} style={{ color: "var(--gold)" }} />
            <h2>Máy tính quy đổi vàng tham khảo</h2>
          </div>
          <p>
            Quy đổi nhanh giữa Lượng, Chỉ, Troy Ounce và Gram theo{" "}
            {quote ? "báo giá giao ngay Gold API" : "giá đóng cửa gần nhất"} ({number(spotUsd, 2)}{" "}
            USD/oz) và tỷ giá {number(usdVnd, 2)} VND/USD.
          </p>
        </div>
      </div>

      <div className="calc-body">
        <div className="calc-inputs">
          <label>
            Số lượng
            <input
              type="number"
              min="0"
              step="0.1"
              aria-label="Số lượng vàng cần quy đổi"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
            />
          </label>
          <label>
            Đơn vị khối lượng
            <select
              aria-label="Đơn vị vàng"
              value={unit}
              onChange={(e) => setUnit(e.target.value as GoldUnit)}
            >
              {(Object.keys(UNIT_LABELS) as GoldUnit[]).map((k) => (
                <option key={k} value={k}>
                  {UNIT_LABELS[k]}
                </option>
              ))}
            </select>
          </label>
          <div className="calc-presets" role="group" aria-label="Mức khối lượng mẫu">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className={
                  amountInput === p.amount && unit === p.unit
                    ? "calc-preset-chip active"
                    : "calc-preset-chip"
                }
                onClick={() => {
                  setAmountInput(p.amount);
                  setUnit(p.unit);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="calc-results">
          <div className="calc-result-main">
            <span>Giá trị quy đổi (VND)</span>
            <strong>
              {animatedVndTotal != null ? `${number(animatedVndTotal, 0)} ₫` : "—"}
            </strong>
            <small>
              {animatedVndTotal != null
                ? `≈ ${number(animatedVndTotal / 1_000_000, 2)} triệu VND`
                : "Nhập số lượng hợp lệ"}
            </small>
          </div>
          <div className="calc-result-sub">
            <div>
              <span>Giá trị quốc tế (USD)</span>
              <b>{animatedUsdTotal != null ? `${number(animatedUsdTotal, 2)} USD` : "—"}</b>
            </div>
            <div>
              <span>Tương đương khối lượng</span>
              <b>
                {result
                  ? `${number(result.luong, 3)} lượng · ${number(result.ounces, 3)} oz · ${number(result.grams, 2)}g`
                  : "—"}
              </b>
            </div>
          </div>
        </div>
      </div>
      <p className="panel-note">
        Giá trị quy đổi lý thuyết theo công thức 1 lượng = 37,5g và 1 troy oz = 31,1034768g; chưa
        bao gồm thuế, phí gia công và chênh lệch thương hiệu nội địa (SJC/PNJ).
      </p>
    </section>
  );
}
