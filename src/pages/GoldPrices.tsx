import { MarketChart, MarketSources, MarketSummary } from "../components/Market";
import { PageTitle, TextLink } from "../components/ui";

export default function GoldPrices() {
  return (
    <>
      <PageTitle
        title="Giá vàng thế giới"
        description="Giá giao ngay XAU/USD, biểu đồ lịch sử và cập nhật từ nhà cung cấp."
        action={<TextLink to="/huong-dan#gia-vang">Nguồn và đơn vị giá</TextLink>}
      />
      <div id="spot-content" className="spot-prices-page">
        <MarketSummary />
        <MarketChart showIntraday />
        <MarketSources />
      </div>
    </>
  );
}
