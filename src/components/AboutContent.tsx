"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { ScreenScroll } from "@/components/ScreenScroll";
import { localHref } from "@/lib/locale";

/** The Vietnamese copy is the company's own brand identity text; keep it word for word. */
const copy = {
  vi: {
    who: "Chúng tôi là ai?",
    whoText: " chế tác các sản phẩm trang trí mang tinh thần Việt. Chúng tôi chuyển hóa cảm hứng từ thiên nhiên, văn hóa và con người Việt Nam thành những sản phẩm decor mang ngôn ngữ thiết kế đương đại. Mỗi thiết kế được phát triển với sự kết hợp giữa thủ công và công nghệ, kỹ thuật và mỹ thuật, cùng sự chọn lọc kỹ lưỡng về chất liệu, màu sắc và tỷ lệ để mang đến những sản phẩm có giá trị lâu dài cho không gian sống.",
    imageAlt: "Tranh treo tường nổi khối Dòng sông trong phòng khách — phối cảnh minh hoạ",
    imageTag: "Phối cảnh minh hoạ",
    pillars: [
      ["Tầm nhìn", "Trở thành thương hiệu decor mang bản sắc Việt, được khách hàng lựa chọn vì gu thẩm mỹ, chất lượng và giá trị cảm xúc trong từng sản phẩm."],
      ["Sứ mệnh", "Đưa tinh thần Việt vào không gian sống hiện đại thông qua những sản phẩm được chế tác để sử dụng và gìn giữ lâu dài."],
      ["Điều khác biệt", "Chúng tôi không chạy theo xu hướng và không cố gắng làm hài lòng mọi sở thích. VIET ATELIER theo đuổi một ngôn ngữ thẩm mỹ nhất quán, nơi mỗi sản phẩm đều phản ánh cùng một tinh thần và triết lý. Khách hàng lựa chọn VIET ATELIER vì họ đồng điệu với gu của thương hiệu."],
    ],
    slogan: "“Cho những ngày muốn trở về.”",
    logo: "Ý nghĩa logo",
    logoParts: [
      ["Biểu tượng chữ A", "Lấy cảm hứng từ chữ A trong Atelier, biểu tượng thể hiện sự sáng tạo, chỉn chu và tinh thần không ngừng hoàn thiện."],
      ["Nét cọ đỏ", "Đại diện cho dấu ấn thủ công, niềm đam mê sáng tạo."],
    ],
    values: "Giá trị cốt lõi",
    valueList: [
      ["Gu thẩm mỹ", "Tinh tế, hài hòa và dễ ứng dụng."],
      ["Chế tác", "Chỉn chu trong từng chi tiết."],
      ["Bản sắc Việt", "Cảm hứng từ thiên nhiên, văn hóa và con người Việt Nam."],
      ["Luôn cải tiến", "Không ngừng hoàn thiện sản phẩm và trải nghiệm."],
    ],
    style: "Phong cách thương hiệu",
    styleLines: ["Tinh tế trong hình thức.", "Tiết chế trong ngôn từ.", "Chỉn chu trong từng chi tiết."],
    products: "Khám phá sản phẩm",
  },
  en: {
    who: "Who we are",
    whoText: " crafts decorative objects with a Vietnamese spirit. We turn inspiration from the nature, culture and people of Vietnam into decor with a contemporary design language. Each design brings together handcraft and technology, technique and art, with materials, colours and proportions chosen carefully to give lasting value to the spaces people live in.",
    imageAlt: "Dòng sông sculptural wall art in a living room — illustrative setting",
    imageTag: "Illustrative setting",
    pillars: [
      ["Vision", "To become a decor brand with a Vietnamese identity, chosen for its taste, its quality and the feeling in every piece."],
      ["Mission", "To bring a Vietnamese spirit into modern living through objects crafted to be used and kept for a long time."],
      ["What sets us apart", "We do not chase trends, or try to please every taste. VIET ATELIER follows one consistent aesthetic, where every piece reflects the same spirit and philosophy. People choose VIET ATELIER because its taste is in tune with their own."],
    ],
    slogan: "“For the days you long to come home.”",
    logo: "The meaning of our logo",
    logoParts: [
      ["The letter A", "Inspired by the A in Atelier, it stands for creativity, care and a spirit of constant refinement."],
      ["The red brush stroke", "It represents the mark of the hand and a passion for creating."],
    ],
    values: "What guides us",
    valueList: [
      ["A clear point of view", "Refined, harmonious and easy to live with."],
      ["Made with care", "Attention to detail in every finish."],
      ["A Vietnamese spirit", "Inspired by the nature, culture and people of Vietnam."],
      ["Always evolving", "An ongoing care for our objects and experience."],
    ],
    style: "Our style",
    styleLines: ["Refined in form.", "Restrained in words.", "Careful in every detail."],
    products: "Explore products",
  },
};

export function AboutContent() {
  const { locale } = useLanguage();
  const text = copy[locale];

  return (
    <>
      <ScreenScroll />
      <section className="screen editorial-section about-intro">
        <div className="editorial-copy">
          <h1 className="block-title">{text.who}</h1>
          <p className="block-text"><strong>VIET ATELIER</strong>{text.whoText}</p>
        </div>
        <div className="editorial-image">
          <Image alt={text.imageAlt} fill priority sizes="(max-width: 800px) 100vw, 50vw" src="/images/products/dong-song/living-day.webp" />
          <span className="image-reference-tag">{text.imageTag}</span>
        </div>
      </section>

      <section className="screen about-purpose">
        <div className="about-pillars">
          {text.pillars.map(([title, description]) => <div key={title}><h2 className="block-title">{title}</h2><p className="block-text">{description}</p></div>)}
        </div>
        <p className="about-slogan">{text.slogan}</p>
      </section>

      <section className="screen about-logo">
        <Image alt="VIET ATELIER" height={320} src="/brand/viet-atelier-logo-clean.png" width={420} />
        <div>
          <h2 className="block-title">{text.logo}</h2>
          <dl>
            {text.logoParts.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="screen services-section about-values">
        <div className="service-list">
          <h2 className="block-title">{text.values}</h2>
          {text.valueList.map(([title, description], index) => <div className="service-row" key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p></div>)}
        </div>
        <div className="about-style">
          <h2 className="block-title">{text.style}</h2>
          <p className="block-text">{text.styleLines.map((line) => <span key={line}>{line} </span>)}</p>
          <Link className="text-link" href={localHref(locale, "/products")}>{text.products} <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  );
}
