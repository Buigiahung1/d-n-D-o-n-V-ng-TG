import { createBrowserRouter } from "react-router";
import Layout from "../components/Layout";
import Dashboard from "../pages/Dashboard";
import GoldPrices from "../pages/GoldPrices";
import Forecast, { PredictionDetail, PredictionHistory } from "../pages/Forecast";
import Models from "../pages/Models";
import WalletPage, { Checkout } from "../pages/Wallet";
import Account, { Auth, Protected } from "../pages/Account";
import Guide, { About, NotFound } from "../pages/Information";
import Admin from "../pages/Admin";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "gia-vang", Component: GoldPrices },
      { path: "du-doan", Component: Forecast },
      { path: "mo-hinh", Component: Models },
      { path: "huong-dan", Component: Guide },
      { path: "gioi-thieu", Component: About },
      { path: "dang-nhap", element: <Auth /> },
      { path: "dang-nhap-admin", element: <Auth adminMode /> },
      { path: "dang-ky", element: <Auth register /> },
      {
        path: "tai-khoan",
        element: (
          <Protected>
            <Account />
          </Protected>
        ),
      },
      {
        path: "lich-su-du-doan",
        element: (
          <Protected>
            <PredictionHistory />
          </Protected>
        ),
      },
      {
        path: "lich-su-du-doan/:id",
        element: (
          <Protected>
            <PredictionDetail />
          </Protected>
        ),
      },
      {
        path: "token",
        element: (
          <Protected>
            <WalletPage />
          </Protected>
        ),
      },
      {
        path: "token/thanh-toan",
        element: (
          <Protected>
            <Checkout />
          </Protected>
        ),
      },
      {
        path: "token/don-nap/:id",
        element: (
          <Protected>
            <Checkout />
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
            <Admin />
          </Protected>
        ),
      })),
      { path: "*", Component: NotFound },
    ],
  },
]);
