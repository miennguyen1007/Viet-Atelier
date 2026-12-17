"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useEffect } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { isPhone } from "@/lib/contact-check";
import { deliveryChoices, roomChoices } from "@/lib/enquiry";
import { describeVariant, getProduct, getVariant, products } from "@/lib/products";

type FieldName = "name" | "phone" | "product" | "delivery" | "room";
type FieldError = "nameMissing" | "phoneMissing" | "phoneInvalid" | "productMissing" | "deliveryMissing" | "roomMissing";

// Shown by the website itself: the browser's own messages follow the browser language, not the VI/EN switch.
const errorText: Record<FieldError, { en: string; vi: string }> = {
  nameMissing: { en: "Please enter your name.", vi: "Vui lòng nhập họ và tên." },
  phoneMissing: { en: "Please enter your phone number.", vi: "Vui lòng nhập số điện thoại." },
  phoneInvalid: { en: "Please check your phone number.", vi: "Số điện thoại chưa đúng." },
  productMissing: { en: "Please tell us which piece you like.", vi: "Vui lòng cho biết tác phẩm bạn quan tâm." },
  deliveryMissing: { en: "Please choose where to deliver.", vi: "Vui lòng chọn nơi nhận hàng." },
  roomMissing: { en: "Please choose a room.", vi: "Vui lòng chọn phòng." },
};

const fieldNames: FieldName[] = ["name", "phone", "product", "delivery", "room"];

function checkForm(form: HTMLFormElement): Partial<Record<FieldName, FieldError>> {
  const data = new FormData(form);
  const value = (name: FieldName) => String(data.get(name) ?? "").trim();
  return {
    name: value("name") ? undefined : "nameMissing",
    phone: !value("phone") ? "phoneMissing" : !isPhone(value("phone")) ? "phoneInvalid" : undefined,
    product: value("product") ? undefined : "productMissing",
    delivery: value("delivery") ? undefined : "deliveryMissing",
    room: value("room") ? undefined : "roomMissing",
  };
}

export function QuotationForm() {
  const { locale } = useLanguage();
  const isVietnamese = locale === "vi";
  const [errors, setErrors] = useState<Partial<Record<FieldName, FieldError>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [product, setProduct] = useState("");
  const [room, setRoom] = useState("");

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const chosen = getProduct(search.get("product") ?? "");
    if (!chosen) return;
    const variant = getVariant(chosen, search.get("variant") ?? "");
    setProduct(variant ? `${chosen.name[locale]} ${describeVariant(chosen, variant, locale)}` : chosen.name[locale]);
  }, [locale]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const found = checkForm(form);
    setErrors(found);
    const firstWrong = fieldNames.find((name) => found[name]);
    if (firstWrong) {
      setStatus("idle");
      form.querySelector<HTMLInputElement>(`[name="${firstWrong}"]`)?.focus();
      return;
    }

    const formData = new FormData(form);
    setStatus("sending");

    try {
      const response = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          product: formData.get("product"),
          delivery: formData.get("delivery"),
          room: formData.get("room"),
          roomNote: formData.get("roomNote") || undefined,
          message: formData.get("message") || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Quotation request could not be sent");
      }

      setStatus("success");
      form.reset();
      setProduct("");
      setRoom("");
    } catch {
      setStatus("error");
    }
  }

  const notice = status === "success"
    ? (isVietnamese ? "Cảm ơn bạn. Lời nhắn đã được gửi đến VIET ATELIER." : "Thank you. Your message has been sent to VIET ATELIER.")
    : status === "error"
      ? (isVietnamese ? "Chưa gửi được lời nhắn. Vui lòng thử lại sau." : "Your message could not be sent. Please try again later.")
      : "";

  /** Links a field to its message and clears the message once the visitor answers. */
  const errorProps = (name: FieldName) => ({
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    "aria-invalid": Boolean(errors[name]),
    onInput: () => {
      if (errors[name]) setErrors({ ...errors, [name]: undefined });
    },
  });
  const errorMessage = (name: FieldName) => {
    const error = errors[name];
    return error && <span className="field-error" id={`${name}-error`}>{errorText[error][locale]}</span>;
  };

  const requiredMark = <span aria-hidden="true" className="required-mark"> *</span>;
  const choiceGroup = (name: FieldName, question: string, choices: typeof roomChoices, extra?: { onChoose: (id: string) => void; field: ReactNode }) => (
    <fieldset {...errorProps(name)} aria-required="true" className="choice-group" role="radiogroup">
      <legend>{question}{requiredMark}</legend>
      <div className="choices">
        {choices.map((choice) => (
          <label className="choice" key={choice.id}>
            <input name={name} onChange={() => extra?.onChoose(choice.id)} type="radio" value={choice.id} />
            <span>{choice.label[locale]}</span>
          </label>
        ))}
        {extra?.field}
      </div>
      {errorMessage(name)}
    </fieldset>
  );

  return (
    <form aria-busy={status === "sending"} className="quotation-form" noValidate onSubmit={handleSubmit}>
      <label>
        <span>{isVietnamese ? "Họ và tên" : "Your name"}{requiredMark}</span>
        <input {...errorProps("name")} autoComplete="name" maxLength={120} name="name" placeholder={isVietnamese ? "Tên của bạn" : "Your name"} required />
        {errorMessage("name")}
      </label>
      <label>
        <span>{isVietnamese ? "Điện thoại / Zalo" : "Phone / Zalo"}{requiredMark}</span>
        <input {...errorProps("phone")} autoComplete="tel" maxLength={30} name="phone" placeholder={isVietnamese ? "Số điện thoại của bạn" : "Your phone number"} required type="tel" />
        {errorMessage("phone")}
      </label>
      <label>
        <span>{isVietnamese ? "Tác phẩm quan tâm" : "Piece of interest"}{requiredMark}</span>
        <input {...errorProps("product")} autoComplete="off" list="product-names" maxLength={200} name="product" onChange={(event) => setProduct(event.target.value)} placeholder={isVietnamese ? "Tên tác phẩm bạn thích" : "The piece you like"} required value={product} />
        <datalist id="product-names">{products.map((item) => <option key={item.slug} value={item.name[locale]} />)}</datalist>
        {errorMessage("product")}
      </label>
      {choiceGroup("delivery", isVietnamese ? "Nhận hàng ở đâu" : "Where should we deliver", deliveryChoices)}
      <div className="form-wide">
        {choiceGroup("room", isVietnamese ? "Treo ở phòng nào" : "Which room is it for", roomChoices, {
          onChoose: setRoom,
          field: room === "other" && (
            <input
              aria-label={isVietnamese ? "Phòng hoặc không gian khác (không bắt buộc)" : "Another room or space (optional)"}
              className="room-note"
              maxLength={120}
              name="roomNote"
              placeholder={isVietnamese ? "Phòng nào? (không bắt buộc)" : "Which room? (optional)"}
            />
          ),
        })}
      </div>
      <label className="form-wide">
        {isVietnamese ? "Lời nhắn (không bắt buộc)" : "Message (optional)"}
        <textarea maxLength={5000} name="message" placeholder={isVietnamese ? "Gửi ảnh góc tường qua Zalo để mình ướm thử miễn phí" : "Send a photo of your wall on Zalo and we will mock it up for free"} rows={2} />
      </label>
      <p className="form-privacy">
        {isVietnamese
          ? "Thông tin của bạn chỉ dùng để phản hồi lời nhắn này."
          : "Your details are only used to reply to this message."}
      </p>
      <button className="button button-dark form-submit" disabled={status === "sending"} type="submit">
        {status === "sending"
          ? (isVietnamese ? "Đang gửi..." : "Sending...")
          : (isVietnamese ? "Gửi lời nhắn" : "Send message")} <span aria-hidden="true">↗</span>
      </button>
      {notice && <p aria-live={status === "error" ? "assertive" : "polite"} className="form-notice" role={status === "error" ? "alert" : "status"}>{notice}</p>}
    </form>
  );
}
