import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  appendObservation,
  fetchExchangeRate,
  fetchSpotQuote,
  MARKET_REFRESH_MS,
  sourceIsStale,
  type ExchangeRate,
  type MarketObservation,
  type SpotQuote,
} from "../services/market";

interface MarketState {
  quote: SpotQuote | null;
  fx: ExchangeRate | null;
  observations: MarketObservation[];
  loading: boolean;
  quoteError: string;
  fxError: string;
  quoteStale: boolean;
  fxStale: boolean;
  refresh: () => void;
}
const MarketContext = createContext<MarketState>(null!);

export function MarketProvider({ children }: { children: ReactNode }) {
  const [quote, setQuote] = useState<SpotQuote | null>(null);
  const [fx, setFx] = useState<ExchangeRate | null>(null);
  const [observations, setObservations] = useState<MarketObservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [quoteError, setQuoteError] = useState("");
  const [fxError, setFxError] = useState("");
  const [now, setNow] = useState(Date.now());
  const refreshRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let active = true;
    let running = false;
    let currentFx: ExchangeRate | null = null;
    let controller: AbortController | null = null;
    async function refresh(forceFx = false) {
      if (!active || running) return;
      running = true;
      controller = new AbortController();
      const signal = controller.signal;
      setLoading(true);
      const needsFx = forceFx || !currentFx || Date.now() >= Date.parse(currentFx.nextUpdateAt);
      const quoteRequest = fetchSpotQuote(signal)
        .then((next) => {
          if (!active) return;
          setQuote((previous) =>
            previous && Date.parse(previous.updatedAt) > Date.parse(next.updatedAt)
              ? previous
              : next,
          );
          setObservations((previous) => appendObservation(previous, next));
          setQuoteError("");
        })
        .catch(() => {
          if (active)
            setQuoteError(
              "Không cập nhật được XAU/USD. Không thay bằng giá demo; nếu có giá cũ, mốc nguồn vẫn được giữ nguyên.",
            );
        });
      const fxRequest = needsFx
        ? fetchExchangeRate(signal)
            .then((next) => {
              if (active) {
                currentFx = next;
                setFx(next);
                setFxError("");
              }
            })
            .catch(() => {
              if (active)
                setFxError(
                  "Chưa cập nhật được tỷ giá. Không dùng tỷ giá cố định thay cho nguồn hiện tại.",
                );
            })
        : Promise.resolve();
      await Promise.all([quoteRequest, fxRequest]);
      if (active) {
        setNow(Date.now());
        setLoading(false);
      }
      running = false;
    }
    refreshRef.current = () => {
      void refresh(true);
    };
    void refresh();
    const interval = setInterval(() => {
      setNow(Date.now());
      if (document.visibilityState === "visible") void refresh();
    }, MARKET_REFRESH_MS);
    const resume = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("focus", resume);
    return () => {
      active = false;
      controller?.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("focus", resume);
      refreshRef.current = null;
    };
  }, []);

  return (
    <MarketContext.Provider
      value={{
        quote,
        fx,
        observations,
        loading,
        quoteError,
        fxError,
        quoteStale: !!quote && sourceIsStale(quote.updatedAt, now),
        fxStale: !!fx && sourceIsStale(fx.updatedAt, now, 48),
        refresh: () => refreshRef.current?.(),
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}
export const useMarket = () => useContext(MarketContext);
