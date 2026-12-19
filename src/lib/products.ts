export type ProductCategory = "lighting" | "wall-art";
export type LocalizedText = { en: string; vi: string };

export const categoryLabels: Record<ProductCategory, LocalizedText> = {
  lighting: { en: "Decorative lighting", vi: "Đèn trang trí" },
  "wall-art": { en: "Wall art", vi: "Tranh treo tường" },
};

/** The full name of what is sold, for headings, picture descriptions and search engines. */
export const categoryTitles: Record<ProductCategory, LocalizedText> = {
  lighting: { en: "Decorative lighting", vi: "Đèn trang trí" },
  "wall-art": { en: "Sculptural 3D wall art", vi: "Tranh gỗ nổi khối" },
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
  /** Vietnamese đồng, as agreed with the owner. */
  price: number;
  /** Only when it differs from the product's frame. */
  frame?: LocalizedText;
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
  /** "Hợp với không gian nào": where the piece fits. */
  fitsSpace: LocalizedText;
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

function space(slug: string, room: keyof typeof roomLabels, light: "both" | "day" | "night" = "both", when?: Record<string, string>): ProductMedia {
  return {
    when,
    id: room,
    kind: "space",
    src: image(slug, `${room}-${light === "night" ? "night" : "day"}`),
    nightSrc: light === "both" ? image(slug, `${room}-night`) : undefined,
    label: roomLabels[room],
  };
}

const roomInText = {
  living: { en: "a living room", vi: "phòng khách" },
  sofa: { en: "a living room, above the sofa", vi: "phòng khách, phía trên sofa" },
  lounge: { en: "a lounge", vi: "không gian sinh hoạt" },
  bedroom: { en: "a bedroom", vi: "phòng ngủ" },
  dining: { en: "a dining room", vi: "phòng ăn" },
  office: { en: "a workspace", vi: "phòng làm việc" },
  study: { en: "a study corner", vi: "góc làm việc" },
} satisfies Record<keyof typeof roomLabels, LocalizedText>;

/** Picture description for a room scene, e.g. "Tranh gỗ nổi khối Mảnh ghép trong phòng ngủ, ban đêm – phối cảnh minh hoạ". */
export function sceneAlt(product: Product, room: string, night: boolean, locale: keyof LocalizedText): string {
  const place = roomInText[room as keyof typeof roomInText]?.[locale] ?? roomInText.living[locale];
  const title = categoryTitles[product.category][locale];
  return locale === "vi"
    ? `${title} ${product.name.vi} trong ${place}, ban ${night ? "đêm" : "ngày"} – phối cảnh minh hoạ`
    : `${title} ${product.name.en} in ${place}, ${night ? "at night" : "by day"} – illustrative setting`;
}

/** The room and light of a scene picture, read from its file name such as "sofa-day.webp". */
export function sceneOf(src: string): { room: string; night: boolean } | undefined {
  const match = src.match(/\/([a-z]+)-(day|night)\.webp$/);
  return match && match[1] in roomInText ? { room: match[1], night: match[2] === "night" } : undefined;
}

export function formatPrice(price: number, locale: keyof LocalizedText): string {
  return locale === "vi" ? `${price.toLocaleString("vi-VN")}đ` : `${price.toLocaleString("en-US")} VND`;
}

function artwork(slug: string, file: string, label: LocalizedText, when?: Record<string, string>): ProductMedia {
  return { id: file, kind: "artwork", src: image(slug, file), label, when };
}

function video(slug: string, when?: Record<string, string>): ProductMedia {
  return { id: "video", kind: "video", src: `/videos/${slug}.mp4`, poster: `/videos/${slug}.jpg`, label: { en: "Video", vi: "Video" }, when };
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
    material: { en: "Wooden frame; base and river in moisture-resistant MDF; hand-finished surface", vi: "Khung gỗ, nền và dòng sông bằng ván MDF chống ẩm, bề mặt hoàn thiện thủ công" },
    frame: { en: "Matches the artwork", vi: "Cùng màu với tranh" },
    fitsSpace: {
      vi: "Dòng sông hợp với nơi mình muốn chậm lại: phòng khách, phòng đọc sách, góc trà hay đầu giường. Bản 90 × 60 cm vừa với sofa hoặc giường đôi. Màu nâu phù sa hợp tường kem, be và đồ gỗ trầm; màu xanh cây cỏ hợp nhà nhiều cây xanh, ánh sáng tự nhiên. Khung cùng màu tranh nên bức tranh liền một khối, nhìn gọn, hợp nhà tối giản. Với người xa quê, đây là một góc nhỏ để mỗi tối về nhà nhìn lên là nhớ một dòng sông.",
      en: "Dòng sông suits the places where you want to slow down: the living room, a reading room, a tea corner or above the bed. The 90 × 60 cm piece fits above a sofa or a double bed. Silt brown goes with cream or beige walls and dark wood; grass green goes with homes full of plants and natural light. The frame matches the artwork, so the piece reads as one block, neat and at home in a minimal interior. For anyone living far from home, it is a small corner to look up at each evening and remember a river.",
    },
    warranty: warranty12,
    cardImage: image("dong-song", "card"),
    cardHoverImage: image("dong-song", "study-day"),
    media: [
      artwork("dong-song", "angle-right", { en: "Angled view, right", vi: "Góc nghiêng phải" }, { color: "silt" }),
      artwork("dong-song", "angle-left", { en: "Angled view, left", vi: "Góc nghiêng trái" }, { color: "silt" }),
      artwork("dong-song", "angle-wide", { en: "In daylight", vi: "Dưới ánh sáng ngày" }, { color: "silt" }),
      artwork("dong-song", "detail", { en: "Close-up", vi: "Cận cảnh" }, { color: "silt" }),
      space("dong-song", "living", "both", { color: "silt" }),
      space("dong-song", "bedroom", "both", { color: "silt" }),
      space("dong-song", "office", "both", { color: "silt" }),
      space("dong-song", "study", "day", { color: "silt" }),
      space("dong-song", "dining", "night", { color: "silt" }),
      video("dong-song", { color: "silt" }),
    ],
    options: [
      { id: "size", label: { en: "Size", vi: "Kích thước" }, values: [{ id: "900", label: { en: "900 × 600 mm", vi: "900 × 600 mm" } }] },
      {
        id: "color",
        label: { en: "Colour", vi: "Màu sắc" },
        values: [
          { id: "silt", label: { en: "Silt brown", vi: "Nâu phù sa" }, swatch: ["#8d7661", "#2b2c28"] },
          { id: "grass", label: { en: "Grass green", vi: "Xanh cây cỏ" }, swatch: ["#7f8a5c", "#2f3a24"] },
        ],
      },
    ],
    variants: [
      { id: "900-silt", options: { size: "900", color: "silt" }, status: "available", size: { width: 900, height: 600, depth: 30 }, leadTime: afterDeposit("3–5"), price: 1_890_000 },
      { id: "900-grass", options: { size: "900", color: "grass" }, status: "made-to-order", size: { width: 900, height: 600, depth: 30 }, leadTime: afterDeposit("3–5"), price: 1_890_000 },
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
    material: { en: "48 natural wood pieces, wooden frame, hand-finished surface", vi: "48 mảnh gỗ tự nhiên, khung gỗ, bề mặt hoàn thiện thủ công" },
    frame: { en: "Wood, matte black", vi: "Gỗ, đen mờ" },
    fitsSpace: {
      vi: "Mảnh ghép hợp với một mảng tường trơn: phía trên sofa, sau kệ tivi hoặc đầu giường. Bản 90 × 60 cm vừa với sofa dài khoảng 1,4–1,8 m; bản 120 × 80 cm hợp tường rộng, trần cao hoặc sofa từ 2 m trở lên. Tường màu sáng như trắng, kem, xám nhạt giúp các mảnh bán nguyệt nổi khối rõ hơn. Màu kem và xanh rêu hợp nhà nhiều gỗ sáng, cây xanh; màu kem và socola hợp gỗ trầm, sofa nâu. Buổi tối có đèn rọi từ trên xuống, mỗi mảnh đổ một bóng riêng, bức tranh ấm hơn hẳn ban ngày.",
      en: "Mảnh ghép suits a plain stretch of wall: above the sofa, behind the TV unit or above the bed. The 90 × 60 cm piece fits a sofa of about 1.4–1.8 m; the 120 × 80 cm piece suits a wide wall, a high ceiling or a sofa of 2 m or more. Light walls in white, cream or pale grey make the half-circles stand out more. Cream and moss green go with light wood and plants; cream and chocolate go with dark wood and a brown sofa. In the evening, with a light shining down, each piece casts its own shadow and the artwork feels much warmer than by day.",
    },
    warranty: warranty12,
    cardImage: image("manh-ghep", "front"),
    cardHoverImage: image("manh-ghep", "sofa-day"),
    media: [
      artwork("manh-ghep", "front", { en: "Front view", vi: "Chính diện" }, { color: "cream-moss" }),
      artwork("manh-ghep", "angle", { en: "Angled view", vi: "Góc nghiêng" }, { color: "cream-moss" }),
      artwork("manh-ghep", "straight", { en: "On the wall", vi: "Trên tường" }, { color: "cream-moss" }),
      space("manh-ghep", "sofa", "both", { color: "cream-moss" }),
      space("manh-ghep", "living", "both", { color: "cream-moss" }),
      space("manh-ghep", "bedroom", "both", { color: "cream-moss" }),
      space("manh-ghep", "dining", "both", { color: "cream-moss" }),
      space("manh-ghep", "lounge", "night", { color: "cream-moss" }),
      video("manh-ghep", { color: "cream-moss" }),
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
        values: [
          { id: "cream-moss", label: { en: "Cream + moss green", vi: "Kem + xanh rêu" }, swatch: ["#d8c9ae", "#45432f"] },
          { id: "cream-choco", label: { en: "Cream + chocolate", vi: "Kem + socola" }, swatch: ["#d8c9ae", "#4a3228"] },
        ],
      },
    ],
    variants: [
      { id: "m-cream-moss", options: { size: "m", color: "cream-moss" }, status: "available", size: { width: 900, height: 600, depth: 35 }, leadTime: afterDeposit("3–5"), price: 2_790_000 },
      { id: "l-cream-moss", options: { size: "l", color: "cream-moss" }, status: "made-to-order", size: { width: 1200, height: 800, depth: 35 }, leadTime: afterDeposit("5–7"), price: 4_490_000 },
      { id: "m-cream-choco", options: { size: "m", color: "cream-choco" }, status: "made-to-order", size: { width: 900, height: 600, depth: 35 }, leadTime: afterDeposit("3–5"), price: 2_790_000 },
      { id: "l-cream-choco", options: { size: "l", color: "cream-choco" }, status: "made-to-order", size: { width: 1200, height: 800, depth: 35 }, leadTime: afterDeposit("5–7"), price: 4_490_000 },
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
    material: { en: "Hand-placed natural wood half-spheres, hand-finished surface (wooden frame on the 800 × 800 mm piece)", vi: "Quả bán cầu gỗ tự nhiên xếp tay, bề mặt hoàn thiện thủ công (bản 800 × 800 có khung gỗ)" },
    frame: { en: "Wood, matte white", vi: "Gỗ, trắng mờ" },
    fitsSpace: {
      vi: "Bản vuông 80 × 80 cm hợp những góc cần một điểm để mắt dừng lại: góc làm việc, phòng ăn, phòng khách nhỏ hoặc lối vào. Bản đứng 50 × 70 cm hợp hành lang, đầu cầu thang, cạnh tủ hoặc phòng ngủ. Khung trắng mờ đứng yên trên tường sáng; hai mảng trắng và nâu tạo điểm nhấn mà không làm phòng rối. Dưới đèn vàng, 64 quả bán cầu đổ 64 bóng tròn, càng về tối càng có chiều sâu.",
      en: "The square 80 × 80 cm piece suits corners that need a point for the eye to rest: a workspace, a dining room, a small living room or an entrance. The upright 50 × 70 cm piece suits a hallway, the top of the stairs, the side of a cabinet or a bedroom. The matte white frame sits quietly on a light wall; the white and brown halves create an accent without cluttering the room. Under warm light, the 64 half-spheres cast 64 round shadows, gaining depth as the evening goes on.",
    },
    warranty: warranty12,
    cardImage: image("diem-nhan", "front"),
    cardHoverImage: image("diem-nhan", "living-day"),
    media: [
      artwork("diem-nhan", "front", { en: "Front view", vi: "Chính diện" }, { size: "800" }),
      artwork("diem-nhan", "angle-left", { en: "Angled view, left", vi: "Góc nghiêng trái" }, { size: "800" }),
      artwork("diem-nhan", "angle-right", { en: "Angled view, right", vi: "Góc nghiêng phải" }, { size: "800" }),
      artwork("diem-nhan", "detail", { en: "Close-up", vi: "Cận cảnh" }, { size: "800" }),
      space("diem-nhan", "living", "both", { size: "800" }),
      space("diem-nhan", "office", "both", { size: "800" }),
      space("diem-nhan", "dining", "both", { size: "800" }),
      space("diem-nhan", "bedroom", "both", { size: "800" }),
      space("diem-nhan", "lounge", "both", { size: "800" }),
      video("diem-nhan", { size: "800" }),
    ],
    options: [
      {
        id: "size",
        label: { en: "Size", vi: "Kích thước" },
        values: [
          { id: "800", label: { en: "800 × 800 mm (64 spheres)", vi: "800 × 800 mm (64 quả)" } },
          { id: "500", label: { en: "500 × 700 mm, portrait (16 spheres)", vi: "500 × 700 mm, tranh đứng (16 quả)" } },
        ],
      },
      {
        id: "color",
        label: { en: "Colour", vi: "Màu sắc" },
        values: [
          { id: "cream-white-brown", label: { en: "Cream + white + brown", vi: "Kem + trắng + nâu" }, swatch: ["#c3b49c", "#f4f1ea", "#5b4335"] },
          { id: "cream-white-moss", label: { en: "Cream + white + moss green", vi: "Kem + trắng + xanh rêu" }, swatch: ["#c3b49c", "#f4f1ea", "#45432f"] },
        ],
      },
    ],
    variants: [
      { id: "800-cream-white-brown", options: { size: "800", color: "cream-white-brown" }, status: "available", size: { width: 800, height: 800, depth: 35 }, leadTime: afterDeposit("3–5"), price: 2_590_000 },
      // Depth of the 500 × 700 piece not yet confirmed by the owner: same as the 800 × 800 piece until then.
      { id: "500-cream-white-brown", options: { size: "500", color: "cream-white-brown" }, status: "made-to-order", size: { width: 500, height: 700, depth: 35 }, leadTime: afterDeposit("3–5"), price: 1_699_000, frame: { en: "No frame", vi: "Không khung" } },
      { id: "500-cream-white-moss", options: { size: "500", color: "cream-white-moss" }, status: "made-to-order", size: { width: 500, height: 700, depth: 35 }, leadTime: afterDeposit("3–5"), price: 1_699_000, frame: { en: "No frame", vi: "Không khung" } },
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
