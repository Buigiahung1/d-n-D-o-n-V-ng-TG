import { useEffect, useState } from "react";
import { api, friendlyError } from "../services/api";
import { API_BASE_URL, USE_MOCKS } from "../services/config";
import { useStore } from "../app/store";
type Dataset = { dataset_version: string; raw_files: { name: string; rows: number; first: string; last: string; sha256: string }[];
  split: Record<string, string>; report?: { rows_before: number; rows_after: number; missing_years: number[]; weekday_gaps_not_verified_holidays: string[] } };
export function DatasetPanel() {
  const { role } = useStore();
  const [data, setData] = useState<Dataset>();
  const [error, setError] = useState("");
  useEffect(() => { if (!USE_MOCKS) api.get<Dataset>("/models/dataset").then(setData).catch((e) => setError(friendlyError(e))); }, []);
  if (USE_MOCKS) return null;
  return <section className="panel" style={{ padding: 24, marginBottom: 24 }} aria-label="Raw data và cách chia tập">
    <h2>Raw data & Train / Validation / Test</h2>
    {error && <p role="alert">{error}</p>}
    {data && <>
      <p>{Object.entries(data.split).map(([k,v]) => `${k}: ${v}`).join(" · ")}</p>
      <p>Walk-forward phát triển: Train mở rộng → các fold 2022, 2023, 2024; Validation 2025. Ưu tiên RMSE, sau đó MAE và cải thiện so với Naive. Không fit scaler trên Validation/Test.</p>
      <p>2026 là đánh giá hồi cứu. Mẫu có nhãn vượt ranh giới bị loại; không tạo giá cho ngày thiếu.</p>
      {data.report && <p>{data.report.rows_before} dòng raw → {data.report.rows_after} dòng sạch · {data.report.rows_before-data.report.rows_after} dòng loại · Năm thiếu: {data.report.missing_years.join(", ") || "Không"}.</p>}
      <div className="table-scroll"><table><thead><tr><th>File raw</th><th>Số dòng</th><th>Ngày đầu</th><th>Ngày cuối</th><th /></tr></thead>
        <tbody>{data.raw_files.map((r) => <tr key={r.name}><td>{r.name}</td><td>{r.rows}</td><td>{r.first}</td><td>{r.last}</td><td>{role === "admin" && <a href={`${API_BASE_URL}/admin/data/raw/${encodeURIComponent(r.name)}`} download>Tải CSV raw</a>}</td></tr>)}</tbody></table></div>
      <details><summary>Phiên bản và ngày thiếu</summary><p style={{overflowWrap:"anywhere"}}>{data.dataset_version}</p><p>{data.report?.weekday_gaps_not_verified_holidays.join(", ")}</p><p>Giờ khả dụng Close giả định 21:00 UTC. Dữ liệu raw giữ nguyên; chưa xác minh lịch nghỉ nguồn.</p></details>
    </>}
  </section>;
}
