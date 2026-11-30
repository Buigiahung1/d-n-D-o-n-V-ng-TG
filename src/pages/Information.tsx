import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Coins,
  Database,
  GraduationCap,
  Layers3,
  Lightbulb,
  ShieldCheck,
  ChartNoAxesCombined,
  Target,
  TrendingUp,
} from "lucide-react";
import { Badge, Notice, PageTitle, TextLink } from "../components/ui";
import { number, toVnd, USE_MOCKS } from "../services/config";

const sections = [
  { id: "bat-dau", label: "Bắt đầu với La Bàn Vàng", icon: BookOpen },
  { id: "gia-vang", label: "Hiểu dữ liệu giá vàng", icon: TrendingUp },
  { id: "du-bao", label: "Tạo dự báo đầu tiên", icon: ChartNoAxesCombined },
  { id: "token", label: "Ví token & thanh toán", icon: Coins },
  { id: "doc-ket-qua", label: "Đọc kết quả & so sánh", icon: Layers3 },
  { id: "cau-hoi", label: "Câu hỏi thường gặp", icon: Lightbulb },
];
export default function Guide() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [location.hash]);
  return (
    <>
      <PageTitle
        eyebrow="CÙNG BẠN TRÊN MỖI BƯỚC"
        title="Góc nhìn tốt bắt đầu từ hiểu biết."
        description="Tất cả những gì bạn cần để khám phá La Bàn Vàng một cách tự tin."
      />
      <div className="guide-layout">
        <aside className="panel guide-toc">
          <span className="eyebrow">TRONG HƯỚNG DẪN NÀY</span>
          {sections.map(({ id, label, icon: Icon }) => (
            <Link key={id} to={`#${id}`} className={location.hash === `#${id}` ? "active" : ""}>
              <Icon size={16} />
              {label}
            </Link>
          ))}
          <div className="guide-help">
            <ShieldCheck size={23} />
            <p>
              Hiểu giới hạn trước khi
              <br />
              sử dụng dự báo.
            </p>
            <TextLink to="/gioi-thieu">Về dự án</TextLink>
          </div>
        </aside>
        <div className="guide-content">
          <section id="bat-dau" className="panel guide-section">
            <Badge>01 · BẮT ĐẦU</Badge>
            <h2>Chào mừng đến với La Bàn Vàng</h2>
            <p>
              La Bàn Vàng giúp bạn theo dõi giá vàng giao ngay và tìm hiểu các mô hình dự báo.
              Đây không phải công cụ tư vấn đầu tư cá nhân.
            </p>
            <div className="guide-step-list">
              {[
                "Xem diễn biến và giá đóng cửa gần nhất.",
                "Thử LightGBM miễn phí, hoặc đăng nhập và nạp token.",
                "Chọn 1 hoặc 3 mô hình, tối đa 7 phiên.",
                "Đọc kết quả và đối chiếu nhiều góc nhìn.",
              ].map((text, i) => (
                <div key={i}>
                  <span>{i + 1}</span>
                  {text}
                </div>
              ))}
            </div>
            <Link to="/du-doan" className="button button-gold">
              Thử dự báo đầu tiên
              <ChartNoAxesCombined size={15} />
            </Link>
          </section>
          <section id="gia-vang" className="panel guide-section">
            <Badge>02 · GIÁ VÀNG</Badge>
            <h2>Đúng nguồn. Đúng đơn vị.</h2>
            <p>
              Trang Tổng quan và trang Giá vàng lấy báo giá giao ngay từ Gold API, tự kiểm tra lại
              mỗi 60 giây khi trang đang mở. Tỷ giá USD/VND tham chiếu lấy từ ExchangeRate-API, theo
              lịch cập nhật của nhà cung cấp; không phải tỷ giá bán ra của ngân hàng.
            </p>
            <p>
              Ngày giờ báo giá là mốc nguồn Gold API. Biểu đồ vàng dùng lịch sử bình quân tháng
              World Bank qua DataHub; điểm giá giao ngay gần nhất được đánh dấu riêng, không nối
              thành giá bình quân hoặc nến ngày. Các tháng thiếu dữ liệu giữ khoảng trống. Nguồn
              lịch sử và báo giá hiện tại có thời điểm, cách tổng hợp khác nhau.
            </p>
            <p>
              <b>Close</b> là giá đóng cửa của một phiên, không phải giá giao ngay đang được báo
              hoặc giá bán ra tại cửa hàng. GC=F là vàng kỳ hạn COMEX, XAU/USD là vàng giao ngay;
              SJC/PNJ có thị trường và nguồn giá riêng.
            </p>
            <div className="guide-example">
              <span>VÍ DỤ TÍNH TOÁN · SỐ LIỆU BẠN CUNG CẤP, KHÔNG PHẢI BÁO GIÁ HIỆN TẠI</span>
              <div>
                <strong>
                  3.653,98<small> USD/troy oz</small>
                </strong>
                <ArrowRight size={20} />
                <strong>
                  {number(toVnd(3653.98, 26030) / 1000000, 2)}
                  <small> triệu VND/lượng</small>
                </strong>
              </div>
              <p>
                Ví dụ dùng 26.030 VND/USD: tương đương {number((3653.98 * 26030) / 1000000, 2)}{" "}
                triệu VND/troy oz. 1 lượng = 37,5g; 1 troy oz = 31,1034768g. Không bao gồm phí và
                chênh lệch thị trường nội địa.
              </p>
            </div>
            <p>
              Dùng bộ lọc 1/3/6 tháng, 1 năm hoặc khoảng tùy chọn. Đổi đơn vị sẽ cập nhật cả biểu đồ
              và bảng. Dữ liệu thiếu được hiển thị “—”, không tự điền thành dữ liệu thật.
            </p>
            <TextLink to="/gia-vang">Khám phá lịch sử giá</TextLink>
          </section>
          <section id="du-bao" className="panel guide-section">
            <Badge>03 · DỰ BÁO</Badge>
            <h2>Góc nhìn của bạn, thiết lập của bạn.</h2>
            <p>
              <b>Khách:</b> thử LightGBM 1 phiên, tối đa 1 lượt thành công mỗi ngày theo giờ Việt
              Nam. Thất bại không mất lượt. Không có ví hoặc lịch sử cá nhân.
            </p>
            <p>
              <b>Thành viên:</b> tài khoản mới có 0 token. Chạy 1 mô hình đơn lẻ (LightGBM, LSTM,
              GRU) tốn 2 token, riêng Ensemble tốn 5 token; chạy 3 mô hình khác nhau tốn tổng phí
              của 3 mô hình (6 hoặc 9 token). Số phiên tối đa 7 tùy khả năng mô hình, không làm đổi
              mức phí của một lượt.
            </p>
            <Notice>
              Mô hình phải đang hoạt động và hỗ trợ chuỗi giá, số phiên đã chọn. Có token không tự
              động mở được mô hình tạm ngưng.
            </Notice>
            <p>
              Với User, chỉ trừ phí một lần khi toàn bộ lượt hoàn thành. Admin không bị trừ token.
              Nếu một trong ba mô hình lỗi, không trừ phí. Khi chưa biết kết quả sau mất mạng, cần
              kiểm tra yêu cầu cũ trước khi tạo yêu cầu mới.
            </p>
            <TextLink to="/du-doan">Thiết lập dự báo</TextLink>
          </section>
          <section id="token" className="panel guide-section">
            <Badge>04 · VÍ TOKEN</Badge>
            <h2>Nạp rõ ràng. Sử dụng minh bạch.</h2>
            <p>
              Xem số dư ở header hoặc trang Ví token. Tỷ lệ duy nhất: <b>5.000đ = 1 token</b>. Nạp
              tối thiểu 20.000đ và theo bội số 5.000đ.
            </p>
            <div className="guide-token-grid">
              {[
                [20000, 4],
                [50000, 10],
                [100000, 20],
                [200000, 40],
              ].map(([v, t]) => (
                <div key={v}>
                  <strong>
                    {t}
                    <small> token</small>
                  </strong>
                  <span>{v.toLocaleString("vi-VN")}đ</span>
                </div>
              ))}
            </div>
            <h3>Ngân hàng hoặc MoMo</h3>
            <p>
              Chọn gói → chọn phương thức → xác nhận tóm tắt → thanh toán → kiểm tra trạng thái.
              Chuyển khoản cần đúng số tiền và nội dung mã đơn. MoMo đi qua luồng của nhà cung cấp;
              website không yêu cầu OTP, PIN hay mật khẩu ngân hàng.
            </p>
            <Notice>
              Trong demo, QR không dùng để thanh toán. Chỉ nút “Thành công” giả lập mới cộng token
              demo, một lần duy nhất. Đơn chờ, hủy, thất bại hoặc hết hạn không cộng token.
            </Notice>
            <p>
              Khi dùng hệ thống thật, chỉ xác nhận server đã kiểm chứng mới cộng token. Nút “Kiểm
              tra trạng thái”, query URL hoặc ảnh biên lai không phải bằng chứng thanh toán. Nếu chờ
              lâu, mở lại đơn từ lịch sử và liên hệ bộ phận đối soát; không nạp lại cùng một đơn.
            </p>
            <TextLink to="/token">Mở ví token</TextLink>
          </section>
          <section id="doc-ket-qua" className="panel guide-section">
            <Badge>05 · ĐỌC KẾT QUẢ</Badge>
            <h2>Hiểu từng đường giá.</h2>
            <p>
              Đường liền là Close trong lịch sử; đường đứt là dự báo. Dự báo nối từ Close cuối,
              nhưng điểm nối không tính một phiên. Các phiên tiếp theo bỏ qua cuối tuần và phiên
              nghỉ theo lịch giao dịch.
            </p>
            <p>
              Với ba mô hình, nhấn chú giải để ẩn/hiện từng đường. Bảng phía dưới chứa đúng ngày và
              giá của biểu đồ. Tại trang Lịch sử dự báo, chọn “Xem lại” để mở kết quả đã lưu của
              chính bạn.
            </p>
            <h3>So sánh sai số thế nào?</h3>
            <p>
              <b>MAE, MSE, RMSE, MAPE:</b> thấp hơn là tốt hơn trên cùng tập kiểm tra. <b>R²:</b>{" "}
              cao hơn thường là tốt hơn. Naive giữ nguyên Close cuối là mốc so sánh, không phải mô
              hình trả phí. Chỉ so sánh khi cùng chuỗi giá, đơn vị, phiên và tập test.
            </p>
            <TextLink to="/mo-hinh">Tìm hiểu các mô hình</TextLink>
          </section>
          <section id="cau-hoi" className="panel guide-section">
            <Badge>06 · GIẢI ĐÁP</Badge>
            <h2>Có thể bạn đang thắc mắc.</h2>
            {[
              [
                "Vì sao một mô hình bị khóa?",
                "Bạn chưa đăng nhập, mô hình đang tạm ngưng, hoặc lựa chọn chuỗi giá/số phiên không được hỗ trợ. Hãy xem lý do ngay trên ô mô hình.",
              ],
              [
                "Vì sao ngày dự báo không liên tiếp?",
                "Dự báo theo phiên giao dịch, không theo ngày lịch. Demo bỏ qua cuối tuần và 19/06/2025. Backend thật cần cung cấp lịch COMEX chính xác.",
              ],
              [
                "Khi nào token bị trừ?",
                "Chỉ khi toàn bộ lượt dự báo hoàn thành. Một mô hình lỗi trong lượt ba mô hình thì cả lượt không trừ phí.",
              ],
              [
                "Đơn nạp đang chờ quá lâu thì làm gì?",
                "Mở lại đơn từ ví token, kiểm tra trạng thái và liên hệ hỗ trợ với mã đơn. Không gửi OTP, mật khẩu, không coi ảnh chuyển khoản là xác nhận. Trong demo, chọn kết quả giả lập để tiếp tục.",
              ],
              [
                "Ensemble có luôn chính xác hơn không?",
                "Không. Ensemble kết hợp LightGBM, LSTM và GRU nhưng hiệu quả phụ thuộc dữ liệu và cách chọn trọng số trên validation. Tập test theo thời gian phải được giữ riêng.",
              ],
              [
                "Dữ liệu của tôi có được lưu thật không?",
                "Bản demo chỉ lưu dữ liệu giả không nhạy cảm trong trình duyệt. Đổi thiết bị sẽ không đồng bộ. Backend FastAPI/MySQL, xác thực và thanh toán thật chưa được tích hợp.",
              ],
            ].map(([q, a]) => (
              <details className="faq" key={q}>
                <summary>
                  {q}
                  <ChevronDown size={17} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
export function About() {
  return (
    <>
      <PageTitle
        eyebrow="VỀ DỰ ÁN"
        title="Dữ liệu là khởi đầu. Hiểu biết là đích đến."
        description="La Bàn Vàng — không gian theo dõi và khám phá dự báo giá vàng thế giới."
      />
      <section className="about-hero panel">
        <div>
          <Badge>ĐƯỢC TẠO RA ĐỂ HỌC HỎI</Badge>
          <h2>
            Một thị trường lâu đời.
            <br />
            <span className="serif-accent">Một góc nhìn mới.</span>
          </h2>
          <p>
            Chúng tôi kết nối trực quan hóa dữ liệu tài chính và học máy để làm cho việc tìm hiểu
            thị trường vàng trở nên rõ ràng, dễ tiếp cận hơn.
          </p>
          <Link to="/du-doan" className="button button-gold">
            <ChartNoAxesCombined size={16} />
            Khám phá La Bàn Vàng
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="about-art" aria-hidden="true">
          <div className="gold-bar gold-bar-1" />
          <div className="gold-bar gold-bar-2" />
          <div className="gold-bar gold-bar-3" />
          <span>
            LA BÀN VÀNG
            <br />
            <small>KNOWLEDGE IS GOLD.</small>
          </span>
        </div>
      </section>
      <div className="about-values">
        {[
          {
            icon: Target,
            title: "Mục tiêu",
            text: "Xây dựng frontend độc lập cho đồ án, giúp tìm hiểu dữ liệu, dự báo và các luồng giao dịch token minh bạch.",
          },
          {
            icon: Database,
            title: "Dữ liệu",
            text: "Giá giao ngay XAU/USD từ Gold API, tỷ giá tham chiếu ExchangeRate-API. COMEX lịch sử mô phỏng nằm riêng; quy đổi không phải giá mua/bán nội địa.",
          },
          {
            icon: Layers3,
            title: "Phương pháp",
            text: "LightGBM, LSTM, GRU và Ensemble. Validation chọn model/trọng số; test theo thời gian độc lập để đánh giá cuối.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <section className="panel about-value" key={title}>
            <Icon size={23} />
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <section className="panel guide-section">
        <h2>Minh bạch về giới hạn</h2>
        <p>
          {USE_MOCKS
            ? "Giá XAU/USD và tỷ giá được lấy từ nguồn công khai, có mốc cập nhật và có thể trễ. Tài khoản, lịch sử COMEX năm 2025, đánh giá mô hình, dự báo và thanh toán vẫn là demo, không phải kết quả model thật."
            : "Giá XAU/USD và tỷ giá dùng nguồn công khai riêng. Backend tài khoản, mô hình, lịch sử và thanh toán cần được cấu hình, kiểm chứng trước khi sử dụng thật."}
        </p>
        <p>
          Dự báo không phải lời khuyên đầu tư, cam kết lợi nhuận hay bảo đảm về tương lai. Tin tức,
          rủi ro thanh khoản và thay đổi chế độ thị trường có thể khiến mô hình sai lệch.
        </p>
        <Notice>
          Phần còn chờ tích hợp: FastAPI, MySQL, xác thực và phân quyền server, hạn mức Guest,
          artifact ML, sổ giao dịch bền vững, lịch giao dịch, xác minh thanh toán và đối soát. Chưa
          có báo cáo Lighthouse hoặc chứng nhận bảo mật.
        </Notice>
        <div className="about-team">
          <GraduationCap size={25} />
          <div>
            <h3>Thông tin dự án</h3>
            <p>
              Frontend React + TypeScript + Vite. Sẵn sàng bàn giao mã nguồn để nhóm tiếp tục tích
              hợp.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
export function NotFound() {
  return (
    <div className="panel not-found">
      <span>404</span>
      <h1>Góc nhìn này chưa tồn tại.</h1>
      <p>Đường dẫn có thể đã thay đổi. Hãy bắt đầu lại từ trang tổng quan.</p>
      <Link to="/" className="button button-gold">
        Về trang chủ
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
