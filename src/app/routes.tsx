import { Suspense, lazy, type ReactNode } from "react";
import { createBrowserRouter } from "react-router";
import Layout from "../components/Layout";
import Dashboard from "../pages/Dashboard";
import { Protected } from "../pages/ProtectedRoute";
import { Spinner } from "../components/ui";

const GoldPrices = lazy(() => import("../pages/GoldPrices"));
const Forecast = lazy(() => import("../pages/Forecast"));
const PredictionHistory = lazy(() =>
  import("../pages/Forecast").then((m) => ({ default: m.PredictionHistory })),
);
const PredictionDetail = lazy(() =>
  import("../pages/Forecast").then((m) => ({ default: m.PredictionDetail })),
);
const Models = lazy(() => import("../pages/Models"));
const WalletPage = lazy(() => import("../pages/Wallet"));
const Checkout = lazy(() =>
  import("../pages/Wallet").then((m) => ({ default: m.Checkout })),
);
const Account = lazy(() => import("../pages/Account"));
const Auth = lazy(() =>
  import("../pages/Account").then((m) => ({ default: m.Auth })),
);
const Guide = lazy(() => import("../pages/Information"));
const About = lazy(() =>
  import("../pages/Information").then((m) => ({ default: m.About })),
);
const NotFound = lazy(() =>
  import("../pages/Information").then((m) => ({ default: m.NotFound })),
);
const Admin = lazy(() => import("../pages/Admin"));

function PageLoader({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="empty">
          <Spinner />
          <p>Đang tải không gian làm việc…</p>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "gia-vang", element: <PageLoader><GoldPrices /></PageLoader> },
      { path: "du-doan", element: <PageLoader><Forecast /></PageLoader> },
      { path: "mo-hinh", element: <PageLoader><Models /></PageLoader> },
      { path: "huong-dan", element: <PageLoader><Guide /></PageLoader> },
      { path: "gioi-thieu", element: <PageLoader><About /></PageLoader> },
      { path: "dang-nhap", element: <PageLoader><Auth /></PageLoader> },
      { path: "dang-nhap-admin", element: <PageLoader><Auth adminMode /></PageLoader> },
      { path: "dang-ky", element: <PageLoader><Auth register /></PageLoader> },
      {
        path: "tai-khoan",
        element: (
          <Protected>
            <PageLoader>
              <Account />
            </PageLoader>
          </Protected>
        ),
      },
      {
        path: "lich-su-du-doan",
        element: (
          <Protected>
            <PageLoader>
              <PredictionHistory />
            </PageLoader>
          </Protected>
        ),
      },
      {
        path: "lich-su-du-doan/:id",
        element: (
          <Protected>
            <PageLoader>
              <PredictionDetail />
            </PageLoader>
          </Protected>
        ),
      },
      {
        path: "token",
        element: (
          <Protected>
            <PageLoader>
              <WalletPage />
            </PageLoader>
          </Protected>
        ),
      },
      {
        path: "token/thanh-toan",
        element: (
          <Protected>
            <PageLoader>
              <Checkout />
            </PageLoader>
          </Protected>
        ),
      },
      {
        path: "token/don-nap/:id",
        element: (
          <Protected>
            <PageLoader>
              <Checkout />
            </PageLoader>
          </Protected>
        ),
      },
      ...[
        "admin",
        "admin/users",
        "admin/data",
        "admin/models",
        "admin/predictions",
        "admin/topups",
      ].map((path) => ({
        path,
        element: (
          <Protected admin>
            <PageLoader>
              <Admin />
            </PageLoader>
          </Protected>
        ),
      })),
      { path: "*", element: <PageLoader><NotFound /></PageLoader> },
    ],
  },
]);
