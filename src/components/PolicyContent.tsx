"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { localHref } from "@/lib/locale";

type Section = { title: string; text: string };

/** Agreed with the owner. Shop prices outside the city, delivery and hanging costs and payment QR codes are deliberately left out. */
const sections: Record<"vi" | "en", Section[]> = {
  vi: [
    { title: "Ướm thử miễn phí", text: "Trước khi đặt, bạn gửi chúng tôi một tấm ảnh bức tường và một kích thước thật (chiều cao trần, cửa hoặc sofa). Chúng tôi ghép thử tranh đúng tỉ lệ, gửi bạn bản ban ngày và bản buổi tối lên đèn. Miễn phí, chưa cần đặt cọc." },
    { title: "Đặt hàng và thời gian làm", text: "Mỗi bức được làm tay sau khi bạn đặt. Thời gian làm 3–5 ngày sau khi nhận cọc; Mảnh ghép bản 120 × 80 cm là 5–7 ngày. Vào dịp lễ, Tết hoặc khi nhiều đơn, thời gian có thể dài hơn; chúng tôi báo ngày giao cụ thể trước khi bạn đặt cọc. Mỗi đợt xưởng chỉ nhận một số lượng nhỏ để làm chu đáo." },
    { title: "Đặt cọc và thanh toán", text: "Bạn đặt cọc trước để chúng tôi bắt đầu làm; số tiền cọc báo khi tư vấn. Tranh xong, chúng tôi gửi ảnh và clip bức tranh của bạn. Bạn xem ưng rồi chuyển phần còn lại, sau đó chúng tôi giao hàng. Tiền tranh được thanh toán đủ trước khi giao (phí vận chuyển xem mục Giao hàng). Chuyển khoản vào tài khoản đứng tên hộ kinh doanh Viet Atelier Studio; số tài khoản chỉ gửi trong tin nhắn riêng. Mỗi đơn có phiếu xác nhận ghi rõ tranh, kích thước, màu, giá, ngày giao và bảo hành." },
    { title: "Giao hàng và treo tranh", text: "Chúng tôi giao hàng toàn quốc. Mỗi bức tranh được đóng thùng carton cứng, bọc kỹ bốn góc, kèm móc treo, vít, tắc kê và hướng dẫn treo để bạn tự treo dễ dàng. Một số khu vực có dịch vụ giao và treo tận nơi; chúng tôi báo khi tư vấn. Phí vận chuyển được báo khi lên đơn; bạn có thể trả trước cùng tiền tranh hoặc trả cho người giao khi nhận hàng." },
    { title: "Chất liệu vách treo", text: "Nếu vách treo tranh bằng thạch cao hoặc gỗ, hãy báo trước khi đặt. Chúng tôi sẽ gửi kèm hoặc mang theo phụ kiện treo phù hợp để tranh được treo chắc chắn." },
    { title: "Khi nhận hàng", text: "Bạn vui lòng quay video lúc mở thùng. Nếu tranh hư hỏng do vận chuyển, chúng tôi làm lại hoặc sửa tuỳ hiện trạng." },
    { title: "Bảo hành 12 tháng", text: "Bảo hành các lỗi do làm: bong mảnh, bong quả, cong vênh, bong bề mặt. Không bảo hành khi tranh bị va đập, dính nước trực tiếp hoặc treo nơi nắng gắt." },
    { title: "Đổi trả", text: "Mỗi bức được làm riêng sau khi đặt nên chúng tôi không nhận đổi trả. Vì vậy, chúng tôi luôn mời bạn ướm thử miễn phí trước khi đặt cọc." },
    { title: "Làm theo kích thước, màu riêng", text: "Bạn gửi số đo mảng tường và ảnh nội thất; chúng tôi ướm thử rồi báo giá và thời gian làm riêng." },
    { title: "Mua lại hoặc giới thiệu bạn bè", text: "Giảm 5% cho lần mua tiếp theo hoặc cho người bạn giới thiệu, trong vòng 6 tháng kể từ ngày nhận tranh." },
  ],
  en: [
    { title: "Free mock-up", text: "Before you order, send us a photo of your wall and one real measurement (ceiling height, a door or the sofa). We place the piece on it to scale and send you a daytime version and an evening version with the lights on. Free of charge, no deposit needed." },
    { title: "Ordering and production time", text: "Each piece is made by hand after you order. Production takes 3–5 days after we receive the deposit; the 120 × 80 cm Mảnh ghép takes 5–7 days. Around holidays, Tết or when there are many orders, it may take longer; we confirm the delivery date before you pay the deposit. The workshop only takes a small number of orders at a time, so that each one gets proper care." },
    { title: "Deposit and payment", text: "You pay a deposit so that we can start; the amount is given when we discuss your order. When the piece is finished, we send you photos and a clip of it. Once you are happy, you pay the rest and we deliver. The piece is paid in full before delivery (for delivery costs, see Delivery). Payment is by bank transfer to the account of the household business Viet Atelier Studio; the account number is only sent in a private message. Each order comes with a confirmation stating the piece, size, colour, price, delivery date and warranty." },
    { title: "Delivery and hanging", text: "We deliver anywhere in Vietnam. Each piece is packed in a rigid carton with all four corners protected, together with hooks, screws, wall plugs and hanging instructions so you can hang it yourself. Delivery with hanging is available in some areas; we let you know when we discuss your order. The delivery cost is given when the order is placed; you can pay it together with the piece or to the courier on delivery." },
    { title: "Wall material", text: "If the wall is plasterboard or wood, please tell us before you order. We will include or bring suitable fixings so the piece hangs securely." },
    { title: "On delivery", text: "Please film a video while you open the box. If the piece was damaged in transport, we will remake or repair it depending on the damage." },
    { title: "12-month warranty", text: "The warranty covers workmanship faults: pieces or spheres coming loose, warping and the surface peeling. It does not cover knocks, direct contact with water or hanging in harsh sunlight." },
    { title: "Returns", text: "Each piece is made individually after you order, so we do not accept returns or exchanges. That is why we always offer a free mock-up before you pay the deposit." },
    { title: "Custom sizes and colours", text: "Send us the measurements of the wall and photos of the room; we prepare a mock-up and give you a separate price and production time." },
    { title: "Buying again or recommending a friend", text: "5% off your next purchase, or for a friend you recommend, within 6 months of receiving your piece." },
  ],
};

export function PolicyContent() {
  const { locale } = useLanguage();
  const isVietnamese = locale === "vi";
  return (
    <div className="news-page policy-page">
      <article className="news-article">
        <header>
          <Link className="detail-back" href={localHref(locale, "/products")}>← {isVietnamese ? "Xem sản phẩm" : "See the pieces"}</Link>
          <h1>{isVietnamese ? "Chính sách bán hàng" : "Sales policy"}</h1>
        </header>
        <div className="news-text">
          {sections[locale].map((section) => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}
          <p><a className="text-link" href={localHref(locale, "/#contact")}>{isVietnamese ? "Gửi lời nhắn để được tư vấn" : "Send us a message"} <span aria-hidden="true">↗</span></a></p>
        </div>
      </article>
    </div>
  );
}
