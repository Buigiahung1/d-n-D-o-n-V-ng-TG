import { useEffect, useState } from "react";
import { api } from "../services/api";
import { number, USE_MOCKS } from "../services/config";
export function LatestClose() {
  const [data, setData] = useState<{ date: string; close: number; available_at: string; source: string }>();
  const [error, setError] = useState("");
  async function refresh() { try { setData(await api.get("/gold/latest-close")); setError(""); } catch(e) { setError((e as Error).message); } }
  useEffect(() => { if (!USE_MOCKS) void refresh(); }, []);
  return <span>Close phiên gần nhất trong CSV: <b>{data ? `${data.date} · ${number(data.close,2)} USD/oz` : error || "Đang đọc nguồn backend…"}</b>
    {data && <small> · Khả dụng giả định {data.available_at} · {data.source}</small>}
    {!USE_MOCKS && <button className="text-link" onClick={refresh}>Cập nhật Close</button>}
  </span>;
}
