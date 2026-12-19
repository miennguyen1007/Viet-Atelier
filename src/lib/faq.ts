import { company } from "@/lib/company";
import type { Locale } from "@/lib/locale";
import { formatPrice, products, type Product } from "@/lib/products";


/** One entry per size, with the size's own label, e.g. "500 × 700 mm, tranh đứng (16 quả)". */
function bySize(product: Product) {
  const sizes = product.options.find((group) => group.id === "size")?.values ?? [];
  return sizes.map((value) => ({ label: value.label, variant: product.variants.find((variant) => variant.options.size === value.id)! })).filter((entry) => entry.variant);
}

const cm = ({ width, height }: { width: number; height: number }) => `${width / 10} × ${height / 10} cm`;

/** Answers are built from the product data, so they always match the product pages. */
export function getFaq(locale: Locale): { question: string; answer: string }[] {
  const vi = locale === "vi";
  const materials = products.map((product) => `${product.name[locale]}: ${product.material[locale].replace(/^./, (letter) => letter.toLowerCase())}.`).join(" ");
  const sizes = products.map((product) => `${product.name[locale]}: ${bySize(product).map(({ label }) => label[locale]).join(vi ? " hoặc " : " or ")}.`).join(" ");
  const times = products.flatMap((product) => {
    const entries = bySize(product);
    return entries.map(({ label, variant }) => `${product.name[locale]}${entries.length > 1 ? ` ${label[locale]}` : ""}: ${variant.leadTime[locale]}.`);
  }).join(" ");
  // Same order as the owner's price list.
  const priceOrder = ["manh-ghep", "diem-nhan", "dong-song"];
  const prices = [...products].sort((a, b) => priceOrder.indexOf(a.slug) - priceOrder.indexOf(b.slug)).map((product) => `${product.name[locale]} ${bySize(product).map(({ variant }) => `${cm(variant.size)}: ${formatPrice(variant.price, locale)}`).join("; ")}.`).join(" ");
  const warranties = [...new Set(products.map((product) => product.warranty[locale]))].join(", ");
  const depths = products.flatMap((product) => product.variants.map((variant) => variant.size.depth));
  const depth = Math.min(...depths) === Math.max(...depths) ? `${depths[0]} mm` : `${Math.min(...depths)}–${Math.max(...depths)} mm ${vi ? "tuỳ mẫu" : "depending on the piece"}`;

  return [
    {
      question: vi ? "Tranh 3D của VIET ATELIER là tranh in hay tranh nổi khối?" : "Is your 3D wall art printed or sculptural?",
      answer: vi
        ? `Đây là tranh nổi khối, có chiều sâu thật ${depth}, không phải tranh in hay tranh dán tường 3D.`
        : `It is sculptural, with a real depth of ${depth}. It is not a 3D print-effect poster or wallpaper.`,
    },
    { question: vi ? "Tranh được làm từ chất liệu gì?" : "What are the pieces made of?", answer: materials },
    { question: vi ? "Tranh có những kích thước nào?" : "Which sizes are there?", answer: sizes },
    {
      question: vi ? "Giá tranh bao nhiêu?" : "How much does a piece cost?",
      answer: `${prices} ${vi ? "Đặt trực tiếp qua website, Zalo hoặc fanpage để nhận thêm ưu đãi." : "Order directly through the website, Zalo or our fanpage for an extra offer."}`,
    },
    {
      question: vi ? "Có ướm thử tranh lên tường nhà mình được không?" : "Can I see how a piece would look on my own wall?",
      answer: vi
        ? "Có. Bạn gửi một tấm ảnh bức tường và một kích thước thật (chiều cao trần, cửa hoặc sofa), chúng tôi ghép thử tranh đúng tỉ lệ, cả ban ngày lẫn buổi tối, miễn phí."
        : "Yes. Send us a photo of the wall and one real measurement (ceiling height, a door or the sofa), and we will place the piece on it to scale, by day and in the evening, free of charge.",
    },
    { question: vi ? "Thời gian thực hiện bao lâu?" : "How long does a piece take?", answer: times },
    { question: vi ? "VIET ATELIER giao hàng ở đâu?" : "Where do you deliver?", answer: vi ? "VIET ATELIER giao hàng toàn quốc." : "VIET ATELIER delivers anywhere in Vietnam." },
    { question: vi ? "Tranh được bảo hành bao lâu?" : "How long is the warranty?", answer: vi ? `Thời gian bảo hành là ${warranties}.` : `The warranty is ${warranties}.` },
    {
      question: vi ? "Làm sao để hỏi giá hoặc đặt tranh?" : "How do I ask about prices or order?",
      answer: vi
        ? `Bạn gửi lời nhắn trên website, gọi điện hoặc nhắn Zalo số ${company.phone}.`
        : `Send a message on this website, or call or message us on Zalo at ${company.phoneInternational}.`,
    },
  ];
}
