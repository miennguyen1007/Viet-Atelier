"use client";

import { useState } from "react";
import type { FormEvent } from "react";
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
  productMissing: { en: "Please choose a piece.", vi: "Vui lòng chọn tác phẩm." },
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
  const [selectedProductSlug, setSelectedProductSlug] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const product = getProduct(search.get("product") ?? "");
    if (!product) return;
    setSelectedProductSlug(product.slug);
    setSelectedVariantId(getVariant(product, search.get("variant") ?? "")?.id ?? "");
  }, []);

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
          variant: formData.get("variant") || undefined,
          delivery: formData.get("delivery"),
          room: formData.get("room"),
          message: formData.get("message") || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Quotation request could not be sent");
      }

      setStatus("success");
      form.reset();
      setSelectedProductSlug("");
      setSelectedVariantId("");
    } catch {
      setStatus("error");
    }
  }

  const selectedProduct = selectedProductSlug ? getProduct(selectedProductSlug) : undefined;
  const selectedVariant = selectedProduct ? getVariant(selectedProduct, selectedVariantId) : undefined;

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
  const choiceGroup = (name: FieldName, question: string, choices: { id: string; label: { en: string; vi: string } }[], selected?: { value: string; onSelect: (id: string) => void }) => (
    <fieldset {...errorProps(name)} aria-required="true" className="choice-group" role="radiogroup">
      <legend>{question}{requiredMark}</legend>
      <div className="choices">
        {choices.map((choice) => (
          <label className="choice" key={choice.id}>
            <input
              name={name}
              type="radio"
              value={choice.id}
              {...(selected && { checked: selected.value === choice.id, onChange: () => selected.onSelect(choice.id) })}
            />
            <span>{choice.label[locale]}</span>
          </label>
        ))}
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
      <div className="form-wide choice-row">
        {choiceGroup(
          "product",
          isVietnamese ? "Tác phẩm quan tâm" : "Piece of interest",
          products.map((product) => ({ id: product.slug, label: product.name })),
          // The size and colour came with the piece from its page, so another piece drops them.
          { value: selectedProductSlug, onSelect: (slug) => { setSelectedProductSlug(slug); setSelectedVariantId(""); } },
        )}
        {choiceGroup("delivery", isVietnamese ? "Nhận hàng ở đâu" : "Where should we deliver", deliveryChoices)}
      </div>
      {selectedProduct && selectedVariant && <>
        <p className="selected-product">{isVietnamese ? "Lựa chọn của bạn:" : "Your selection:"} <strong>{describeVariant(selectedProduct, selectedVariant, locale)}</strong></p>
        <input name="variant" type="hidden" value={selectedVariant.id} />
      </>}
      {choiceGroup("room", isVietnamese ? "Treo ở phòng nào" : "Which room is it for", roomChoices)}
      <button className="button button-dark form-submit" disabled={status === "sending"} type="submit">
        {status === "sending"
          ? (isVietnamese ? "Đang gửi..." : "Sending...")
          : (isVietnamese ? "Gửi lời nhắn" : "Send message")} <span aria-hidden="true">↗</span>
      </button>
      {notice && <p aria-live={status === "error" ? "assertive" : "polite"} className="form-notice" role={status === "error" ? "alert" : "status"}>{notice}</p>}
      <label className="form-wide">
        {isVietnamese ? "Lời nhắn (không bắt buộc)" : "Message (optional)"}
        <textarea maxLength={5000} name="message" placeholder={isVietnamese ? "Gửi ảnh góc tường qua Zalo để mình ướm thử miễn phí" : "Send a photo of your wall on Zalo and we will mock it up for free"} rows={2} />
      </label>
      <p className="form-privacy">
        {isVietnamese
          ? "Thông tin của bạn chỉ dùng để phản hồi lời nhắn này."
          : "Your details are only used to reply to this message."}
      </p>
    </form>
  );
}
