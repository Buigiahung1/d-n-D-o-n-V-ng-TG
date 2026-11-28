import { useMarket } from "../app/market";
import { useStore } from "../app/store";
import { dateLabel, number } from "../services/config";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SnapshotMarket() {
  const { state } = useStore();
  const { quote, observations } = useMarket();
  const last = state.gold.at(-1);
  if (!last) return <p className="panel-note">Chưa có snapshot giá từ backend.</p>;
  return <>
    {quote && <section className="panel" aria-label="Báo giá XAU/USD trực tiếp">
      <h2>XAU/USD · Báo giá trực tiếp</h2>
      <p><strong>{number(quote.price, 2)} USD/troy oz</strong> · cập nhật {new Date(quote.updatedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} ICT</p>
      <p className="panel-note">Nguồn Gold API, backend polling mỗi 60 giây. Đây là chuỗi báo giá nhận được khi trang mở, không phải Close lịch sử.</p>
      {observations.length > 1 && <div style={{ height: 180, width: "100%" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={observations} margin={{ right: 20, left: 12 }}>
            <CartesianGrid stroke="var(--chart-grid)" />
            <XAxis dataKey="timestamp" minTickGap={60} tickFormatter={(v) => new Date(String(v)).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" })} />
            <YAxis domain={["auto", "auto"]} />
            <Tooltip labelFormatter={(v) => new Date(String(v)).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} />
            <Line dataKey="price" name="Spot (USD/troy oz)" stroke="#4ea5ff" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>}
    </section>}
    <section className="panel" aria-label="Lịch sử Close từ backend">
      <h2>Close XAU/USD · Snapshot đồ án</h2>
      <p>{dateLabel(last.date)} · <strong>{number(last.close, 2)} USD/troy oz</strong></p>
      <p className="panel-note">Dữ liệu CSV từ backend, không phải báo giá trực tiếp. Giả định Close khả dụng lúc 21:00 UTC. Model dùng snapshot này làm giá gốc.</p>
      <div style={{ height: 300, width: "100%" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={state.gold.slice(-237)} margin={{ right: 20, left: 12 }}>
            <CartesianGrid stroke="var(--chart-grid)" />
            <XAxis dataKey="date" minTickGap={60} tickFormatter={(v) => dateLabel(v)} />
            <YAxis domain={["auto", "auto"]} />
            <Tooltip labelFormatter={(v) => dateLabel(String(v))} />
            <Line dataKey="close" name="Close (USD/troy oz)" stroke="#b88a24" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  </>;
}
