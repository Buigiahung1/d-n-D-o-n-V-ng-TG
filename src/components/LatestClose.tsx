import { useCallback, useEffect, useState } from "react";
import { api, friendlyError } from "../services/api";
import { number, USE_MOCKS } from "../services/config";

export function LatestClose() {
  const [data, setData] = useState<{
    date: string;
    close: number;
    available_at: string;
    source: string;
  }>();
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setData(await api.get("/gold/latest-close"));
      setError("");
    } catch (e) {
      setError(friendlyError(e));
    }
  }, []);

  useEffect(() => {
    if (USE_MOCKS) return;
    void refresh();
    const onRefresh = () => {
      void refresh();
    };
    window.addEventListener("lbv:refresh-close", onRefresh);
    return () => window.removeEventListener("lbv:refresh-close", onRefresh);
  }, [refresh]);

  return (
    <span>
      Close phiên gần nhất trong CSV:{" "}
      <b>
        {data
          ? `${data.date} · ${number(data.close, 2)} USD/oz`
          : error || "Đang đọc nguồn backend…"}
      </b>
      {data && (
        <small>
          {" "}
          · Khả dụng giả định {data.available_at} · {data.source}
        </small>
      )}
    </span>
  );
}
