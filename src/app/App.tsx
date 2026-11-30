import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router";
import { StoreProvider } from "./store";
import { router } from "./routes";
import { MarketProvider } from "./market";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <MarketProvider>
          <RouterProvider router={router} />
        </MarketProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
