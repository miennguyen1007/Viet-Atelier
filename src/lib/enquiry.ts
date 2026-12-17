import type { LocalizedText } from "@/lib/products";

type Choice = { id: string; label: LocalizedText };

/** Where the piece is delivered. Shared by the form and the API, which only accepts these ids. */
export const deliveryChoices: Choice[] = [
  { id: "hcm", label: { en: "HCM City", vi: "TP.HCM" } },
  { id: "other", label: { en: "Other province", vi: "Tỉnh khác" } },
];

/** The room the piece is meant for. */
export const roomChoices: Choice[] = [
  { id: "living", label: { en: "Living", vi: "Khách" } },
  { id: "bedroom", label: { en: "Bedroom", vi: "Ngủ" } },
  { id: "office", label: { en: "Office", vi: "Làm việc" } },
  { id: "dining", label: { en: "Dining", vi: "Ăn" } },
  { id: "other", label: { en: "Other", vi: "Khác" } },
];
