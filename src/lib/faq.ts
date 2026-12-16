import { company } from "@/lib/company";
import type { Locale } from "@/lib/locale";
import { products } from "@/lib/products";

const size = ({ width, height }: { width: number; height: number }) => `${width} × ${height} mm`;

/** Answers are built from the product data, so they always match the product pages. */
export function getFaq(locale: Locale): { question: string; answer: string }[] {
  const vi = locale === "vi";
  const materials = products.map((product) => `${product.name[locale]}: ${product.material[locale].replace(/^./, (letter) => letter.toLowerCase())}.`).join(" ");
  const sizes = products.map((product) => `${product.name[locale]}: ${product.variants.map((variant) => size(variant.size)).join(vi ? " hoặc " : " or ")}.`).join(" ");
  const times = products.flatMap((product) => product.variants.map((variant) =>
    `${product.name[locale]}${product.variants.length > 1 ? ` ${size(variant.size)}` : ""}: ${variant.leadTime[locale]}.`)).join(" ");
  const warranties = [...new Set(products.map((product) => product.warranty[locale]))].join(", ");

  return [
    { question: vi ? "Tranh được làm từ chất liệu gì?" : "What are the pieces made of?", answer: materials },
    { question: vi ? "Tranh có những kích thước nào?" : "Which sizes are there?", answer: sizes },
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
