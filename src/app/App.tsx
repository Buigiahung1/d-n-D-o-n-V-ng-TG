import { RouterProvider } from "react-router";
import { StoreProvider } from "./store";
import { router } from "./routes";
import { MarketProvider } from "./market";

export default function App() {
  return (
    <StoreProvider>
      <MarketProvider>
        <RouterProvider router={router} />
      </MarketProvider>
    </StoreProvider>
  );
}
