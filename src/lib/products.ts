export type ProductCategory = "lighting" | "wall-art";
export type LocalizedText = { en: string; vi: string };

export const categoryLabels: Record<ProductCategory, LocalizedText> = {
  lighting: { en: "Decorative lighting", vi: "Đèn trang trí" },
  "wall-art": { en: "Wall art", vi: "Tranh treo tường" },
};

/** The full name of what is sold, for headings, picture descriptions and search engines. */
export const categoryTitles: Record<ProductCategory, LocalizedText> = {
  lighting: { en: "Decorative lighting", vi: "Đèn trang trí" },
  "wall-art": { en: "Sculptural 3D wall art", vi: "Tranh 3D treo tường nổi khối" },
};

export type ProductMedia = {
  id: string;
  kind: "artwork" | "space" | "video";
  src: string;
  /** Evening version of the same scene. Enables the day/night switch. */
  nightSrc?: string;
  poster?: string;
  label: LocalizedText;
  /** Only show this item when these options are selected, e.g. { color: "cream-moss" }. */
  when?: Record<string, string>;
};

export type ProductOptionValue = {
  id: string;
  label: LocalizedText;
  /** Colours making up a finish, shown as a split dot. */
  swatch?: string[];
};

/**
 * A group with one value is shown as plain information.
 * Adding a second value turns it into a selector.
 */
export type ProductOptionGroup = {
  id: string;
  label: LocalizedText;
  values: ProductOptionValue[];
};

export type VariantStatus = "available" | "made-to-order" | "coming-soon";

/** Only combinations listed as variants can be requested. */
export type ProductVariant = {
  id: string;
  options: Record<string, string>;
  status: VariantStatus;
  /** Millimetres, as hung on the wall. */
  size: { width: number; height: number; depth: number };
  leadTime: LocalizedText;
};

export type Product = {
  slug: string;
  category: ProductCategory;
  name: LocalizedText;
  description: LocalizedText;
  /** The opening lines, always visible. */
  story: LocalizedText;
  /** Shown after "Đọc tiếp". */
  storyMore: LocalizedText;
  material: LocalizedText;
  frame: LocalizedText;
  warranty: LocalizedText;
  cardImage: string;
  cardHoverImage: string;
  media: ProductMedia[];
  options: ProductOptionGroup[];
  variants: ProductVariant[];
};

export const statusLabels: Record<VariantStatus, LocalizedText> = {
  available: { en: "Available", vi: "Có sẵn mẫu" },
  "made-to-order": { en: "Made to order", vi: "Đặt riêng" },
  "coming-soon": { en: "Coming soon", vi: "Sắp ra mắt" },
};

const warranty12: LocalizedText = { en: "12 months", vi: "12 tháng" };
const afterDeposit = (days: string): LocalizedText => ({
  en: `${days} days after deposit`,
  vi: `${days} ngày sau khi nhận đặt cọc`,
});

const image = (slug: string, file: string) => `/images/products/${slug}/${file}.webp`;

const roomLabels = {
  living: { en: "Living room", vi: "Phòng khách" },
  sofa: { en: "Above the sofa", vi: "Trên ghế sofa" },
  lounge: { en: "Lounge", vi: "Không gian sinh hoạt" },
  bedroom: { en: "Bedroom", vi: "Phòng ngủ" },
  dining: { en: "Dining room", vi: "Phòng ăn" },
  office: { en: "Workspace", vi: "Phòng làm việc" },
  study: { en: "Study corner", vi: "Góc làm việc" },
} satisfies Record<string, LocalizedText>;

function space(slug: string, room: keyof typeof roomLabels, light: "both" | "day" | "night" = "both"): ProductMedia {
  return {
    id: room,
    kind: "space",
    src: image(slug, `${room}-${light === "night" ? "night" : "day"}`),
    nightSrc: light === "both" ? image(slug, `${room}-night`) : undefined,
    label: roomLabels[room],
  };
}

function artwork(slug: string, file: string, label: LocalizedText): ProductMedia {
  return { id: file, kind: "artwork", src: image(slug, file), label };
}

function video(slug: string): ProductMedia {
  return { id: "video", kind: "video", src: `/videos/${slug}.mp4`, poster: `/videos/${slug}.jpg`, label: { en: "Video", vi: "Video" } };
}

export const products: Product[] = [
  {
    slug: "dong-song",
    category: "wall-art",
    name: { en: "Dòng sông", vi: "Dòng sông" },
    description: {
      en: "“The River”: a river of home, carved through the colour of silt.",
      vi: "Dòng sông quê hương, chảy qua sắc nâu của phù sa.",
    },
    story: {
      en: "Everyone has a river from home, where we swam as children. It has two seasons: one of hope, for sowing, and one of fulfilment, for harvest.",
      vi: "Ai cũng có một dòng sông quê hương, thuở nhỏ vẫn tắm mát ở đó. Dòng sông ấy cũng có hai mùa, mùa của hi vọng - mùa gieo trồng và mùa của thành tựu - mùa thu hoạch.",
    },
    storyMore: {
      en: "True. Close. Remembering it always brings a sense of peace, like the days close to our parents and our roots. Living far away means more when there is a place to remember, and a place to strive for. After all, if not for earning a living, how many of us would choose to leave?",
      vi: "Chân thực. Gần gũi. Mỗi khi nhớ về luôn cảm giác bình yên. Hệt như những ngày ở quê, gần cha, gần mẹ, gần nơi máu thịt. Cuộc sống xa quê có ý nghĩa hơn khi ta có một nơi để nhớ về, một nơi để cố gắng. Suy cho cùng, nếu không vì cơm áo gạo tiền, mấy ai chọn xa quê.",
    },
    material: { en: "Wooden frame, treated moisture-resistant MDF", vi: "Khung gỗ, ván MDF chống ẩm được xử lý kỹ" },
    frame: { en: "Matches the artwork", vi: "Cùng màu với tranh" },
    warranty: warranty12,
    cardImage: image("dong-song", "card"),
    cardHoverImage: image("dong-song", "study-day"),
    media: [
      artwork("dong-song", "angle-right", { en: "Angled view, right", vi: "Góc nghiêng phải" }),
      artwork("dong-song", "angle-left", { en: "Angled view, left", vi: "Góc nghiêng trái" }),
      artwork("dong-song", "angle-wide", { en: "In daylight", vi: "Dưới ánh sáng ngày" }),
      artwork("dong-song", "detail", { en: "Close-up", vi: "Cận cảnh" }),
      space("dong-song", "living"),
      space("dong-song", "bedroom"),
      space("dong-song", "office"),
      space("dong-song", "study", "day"),
      space("dong-song", "dining", "night"),
      video("dong-song"),
    ],
    options: [
      { id: "size", label: { en: "Size", vi: "Kích thước" }, values: [{ id: "900", label: { en: "900 × 600 mm", vi: "900 × 600 mm" } }] },
      {
        id: "color",
        label: { en: "Colour", vi: "Màu sắc" },
        values: [{ id: "silt", label: { en: "Silt brown", vi: "Nâu phù sa" }, swatch: ["#8d7661", "#2b2c28"] }],
      },
    ],
    variants: [
      { id: "900-silt", options: { size: "900", color: "silt" }, status: "available", size: { width: 900, height: 600, depth: 35 }, leadTime: afterDeposit("3–5") },
    ],
  },
  {
    slug: "manh-ghep",
    category: "wall-art",
    name: { en: "Mảnh ghép", vi: "Mảnh ghép" },
    description: {
      en: "“Fragments”: 48 half-circles, each facing its own way, held in balance within one frame.",
      vi: "48 mảnh bán nguyệt, mỗi mảnh một hướng, cùng tìm thấy sự cân bằng trong một khung tranh.",
    },
    story: {
      en: "Some pieces lie flat, some stand upright; some face one way, some the other. Life does not always go as we wish.",
      vi: "Những mảnh ghép gỗ, có mảnh nằm ngang, có mảnh nằm dọc, có mảnh ngược, mảnh xuôi. Cuộc sống không phải lúc nào cũng thuận lợi, như ý.",
    },
    storyMore: {
      en: "Yet we can always choose how we meet it. A little stillness, a little retreat or a little balance may be all we need to feel at ease.",
      vi: "Tuy nhiên, chúng ta luôn có quyền lựa chọn đối xử thế nào với cuộc sống. Một chút tĩnh lặng, thu mình hoặc một chút cân bằng sẽ làm bản thân mình ổn hơn chăng.",
    },
    material: { en: "Natural wood pieces, wooden frame, textured paint", vi: "Mảnh ghép gỗ tự nhiên, khung gỗ, sơn hiệu ứng" },
    frame: { en: "Matte black", vi: "Đen mờ" },
    warranty: warranty12,
    cardImage: image("manh-ghep", "front"),
    cardHoverImage: image("manh-ghep", "sofa-day"),
    media: [
      artwork("manh-ghep", "front", { en: "Front view", vi: "Chính diện" }),
      artwork("manh-ghep", "angle", { en: "Angled view", vi: "Góc nghiêng" }),
      artwork("manh-ghep", "straight", { en: "On the wall", vi: "Trên tường" }),
      space("manh-ghep", "sofa"),
      space("manh-ghep", "living"),
      space("manh-ghep", "bedroom"),
      space("manh-ghep", "dining"),
      space("manh-ghep", "lounge", "night"),
      video("manh-ghep"),
    ],
    options: [
      {
        id: "size",
        label: { en: "Size", vi: "Kích thước" },
        values: [
          { id: "m", label: { en: "900 × 600 mm", vi: "900 × 600 mm" } },
          { id: "l", label: { en: "1200 × 800 mm", vi: "1200 × 800 mm" } },
        ],
      },
      {
        id: "color",
        label: { en: "Colour", vi: "Màu sắc" },
        values: [{ id: "cream-moss", label: { en: "Cream + moss green", vi: "Kem + xanh rêu" }, swatch: ["#d8c9ae", "#45432f"] }],
      },
    ],
    variants: [
      { id: "m-cream-moss", options: { size: "m", color: "cream-moss" }, status: "available", size: { width: 900, height: 600, depth: 35 }, leadTime: { en: "3 days", vi: "3 ngày" } },
      { id: "l-cream-moss", options: { size: "l", color: "cream-moss" }, status: "made-to-order", size: { width: 1200, height: 800, depth: 35 }, leadTime: afterDeposit("5–7") },
    ],
  },
  {
    slug: "diem-nhan",
    category: "wall-art",
    name: { en: "Điểm nhấn", vi: "Điểm nhấn" },
    description: {
      en: "“Accents”: 64 wooden half-spheres. All round, yet no two quite alike.",
      vi: "64 bán cầu gỗ. Cũng là hình tròn, nhưng không quả nào hoàn toàn giống nhau.",
    },
    story: {
      en: "They are all round, but no two are necessarily the same. Each sphere has a character of its own, and that is what makes life more interesting.",
      vi: "Cũng là hình tròn nhưng chưa chắc quả nào cũng giống nhau. Mỗi quả cầu có một nét vẻ riêng. Điều đó làm cho cuộc sống trở nên thú vị hơn hẳn.",
    },
    storyMore: {
      en: "Look at the piece and think of your own story: everyone has something imperfect, a reason to be kinder, first of all to ourselves.",
      vi: "Nhìn bức tranh để nghĩ chuyện của chính mình, ai cũng có chỗ chưa hoàn hảo để bao dung hơn, mà trước hết là bao dung cho bản thân.",
    },
    material: { en: "Natural wood half-spheres, wooden frame, textured paint", vi: "Quả bán cầu gỗ tự nhiên, khung gỗ, sơn hiệu ứng" },
    frame: { en: "Matte white", vi: "Trắng mờ" },
    warranty: warranty12,
    cardImage: image("diem-nhan", "front"),
    cardHoverImage: image("diem-nhan", "living-day"),
    media: [
      artwork("diem-nhan", "front", { en: "Front view", vi: "Chính diện" }),
      artwork("diem-nhan", "angle-left", { en: "Angled view, left", vi: "Góc nghiêng trái" }),
      artwork("diem-nhan", "angle-right", { en: "Angled view, right", vi: "Góc nghiêng phải" }),
      artwork("diem-nhan", "detail", { en: "Close-up", vi: "Cận cảnh" }),
      space("diem-nhan", "living"),
      space("diem-nhan", "office"),
      space("diem-nhan", "dining"),
      space("diem-nhan", "bedroom"),
      space("diem-nhan", "lounge"),
      video("diem-nhan"),
    ],
    options: [
      { id: "size", label: { en: "Size", vi: "Kích thước" }, values: [{ id: "800", label: { en: "800 × 800 mm", vi: "800 × 800 mm" } }] },
      {
        id: "color",
        label: { en: "Colour", vi: "Màu sắc" },
        values: [{ id: "cream-white-brown", label: { en: "Cream + white + brown", vi: "Kem + trắng + nâu" }, swatch: ["#c3b49c", "#f4f1ea", "#5b4335"] }],
      },
    ],
    variants: [
      { id: "800-cream-white-brown", options: { size: "800", color: "cream-white-brown" }, status: "available", size: { width: 800, height: 800, depth: 35 }, leadTime: afterDeposit("3–5") },
    ],
  },
];

/** Categories that currently have products, in display order. */
export const activeCategories = (Object.keys(categoryLabels) as ProductCategory[])
  .filter((category) => products.some((product) => product.category === category));

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getVariant(product: Product, variantId: string): ProductVariant | undefined {
  return product.variants.find((variant) => variant.id === variantId);
}

/**
 * Resolves a click on one option to a variant that is actually made. When the
 * exact combination does not exist, picks the closest one with the chosen value.
 */
export function selectOption(product: Product, current: ProductVariant, groupId: string, valueId: string): ProductVariant {
  const sharedOptions = (variant: ProductVariant) =>
    Object.entries(variant.options).filter(([group, value]) => current.options[group] === value).length;
  return product.variants
    .filter((variant) => variant.options[groupId] === valueId)
    .sort((a, b) => sharedOptions(b) - sharedOptions(a))[0] ?? current;
}

export function describeVariant(product: Product, variant: ProductVariant, locale: keyof LocalizedText): string {
  return product.options
    .map((group) => group.values.find((value) => value.id === variant.options[group.id])?.label[locale])
    .filter(Boolean)
    .join(" · ");
}

export function formatSize({ width, height, depth }: ProductVariant["size"]): string {
  return `${width} × ${height} × ${depth} mm`;
}
