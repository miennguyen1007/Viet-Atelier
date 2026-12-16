"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useEffect } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { isEmail, isPhone } from "@/lib/contact-check";
import { describeVariant, getProduct, getVariant } from "@/lib/products";

type FieldName = "name" | "phone" | "email" | "message";
type FieldError = "nameMissing" | "contactMissing" | "phoneInvalid" | "emailInvalid" | "messageMissing";

// Shown by the website itself: the browser's own messages follow the browser language, not the VI/EN switch.
const errorText: Record<FieldError, { en: string; vi: string }> = {
  nameMissing: { en: "Please enter your name.", vi: "Vui lòng nhập họ và tên." },
  contactMissing: { en: "Please leave a phone number or an email.", vi: "Vui lòng để lại số điện thoại hoặc email." },
  phoneInvalid: { en: "Please check your phone number.", vi: "Số điện thoại chưa đúng." },
  emailInvalid: { en: "Please check your email, for example name@example.com.", vi: "Email chưa đúng, ví dụ: name@example.com." },
  messageMissing: { en: "Please tell us what you are looking for.", vi: "Vui lòng cho biết bạn đang tìm kiếm điều gì." },
};

const fieldNames: FieldName[] = ["name", "phone", "email", "message"];

/** One way to reply is enough: a phone number or an email. */
function checkForm(form: HTMLFormElement): Partial<Record<FieldName, FieldError>> {
  const field = (name: FieldName) => form.elements.namedItem(name) as HTMLInputElement;
  const value = (name: FieldName) => field(name).value.trim();
  return {
    name: value("name") ? undefined : "nameMissing",
    phone: !value("phone") && !value("email") ? "contactMissing" : value("phone") && !isPhone(value("phone")) ? "phoneInvalid" : undefined,
    email: value("email") && !isEmail(value("email")) ? "emailInvalid" : undefined,
    message: value("message") ? undefined : "messageMissing",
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
      (form.elements.namedItem(firstWrong) as HTMLElement).focus();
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
          email: formData.get("email") || undefined,
          phone: formData.get("phone") || undefined,
          message: formData.get("message"),
          product: formData.get("product") || undefined,
          variant: formData.get("variant") || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Quotation request could not be sent");
      }

      setStatus("success");
      form.reset();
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

  /** Links a field to its message and clears the message once the visitor types. */
  const errorProps = (name: FieldName) => ({
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    "aria-invalid": Boolean(errors[name]),
    onInput: () => {
      const cleared = name === "email" && errors.phone === "contactMissing" ? { phone: undefined } : {};
      if (errors[name] || errors.phone === "contactMissing") setErrors({ ...errors, ...cleared, [name]: undefined });
    },
  });
  const errorMessage = (name: FieldName) => {
    const error = errors[name];
    return error && <span className="field-error" id={`${name}-error`}>{errorText[error][locale]}</span>;
  };

  return (
    <form aria-busy={status === "sending"} className="quotation-form" noValidate onSubmit={handleSubmit}>
      {selectedProduct && <>
        <p className="selected-product">{isVietnamese ? "Sản phẩm bạn quan tâm:" : "Product of interest:"} <strong>{selectedProduct.name[locale]}{selectedVariant && ` — ${describeVariant(selectedProduct, selectedVariant, locale)}`}</strong></p>
        <input name="product" type="hidden" value={selectedProduct.slug} />
        {selectedVariant && <input name="variant" type="hidden" value={selectedVariant.id} />}
      </>}
      <label className="form-wide">
        <span>{isVietnamese ? "Họ và tên" : "Your name"}<span aria-hidden="true" className="required-mark"> *</span></span>
        <input {...errorProps("name")} autoComplete="name" name="name" placeholder={isVietnamese ? "Tên của bạn" : "Your name"} required />
        {errorMessage("name")}
      </label>
      <label>
        <span>{isVietnamese ? "Điện thoại / Zalo" : "Phone / Zalo"}<span aria-hidden="true" className="required-mark"> *</span></span>
        <input {...errorProps("phone")} autoComplete="tel" maxLength={30} name="phone" placeholder={isVietnamese ? "Số điện thoại của bạn" : "Your phone number"} type="tel" />
        {errorMessage("phone")}
      </label>
      <label>
        {isVietnamese ? "hoặc Email" : "or Email"}
        <input {...errorProps("email")} autoComplete="email" name="email" placeholder="name@example.com" type="email" />
        {errorMessage("email")}
      </label>
      <label className="form-wide">
        <span>{isVietnamese ? "Bạn đang tìm kiếm điều gì?" : "What are you looking for?"}<span aria-hidden="true" className="required-mark"> *</span></span>
        <textarea {...errorProps("message")} name="message" placeholder={isVietnamese ? "Tác phẩm bạn thích, căn phòng bạn muốn treo..." : "A piece you like, the room you have in mind..."} required rows={3} />
        {errorMessage("message")}
      </label>
      <button className="button button-dark form-submit" disabled={status === "sending"} type="submit">
        {status === "sending"
          ? (isVietnamese ? "Đang gửi..." : "Sending...")
          : (isVietnamese ? "Gửi lời nhắn" : "Send message")} <span aria-hidden="true">↗</span>
      </button>
      {notice && <p aria-live={status === "error" ? "assertive" : "polite"} className="form-notice" role={status === "error" ? "alert" : "status"}>{notice}</p>}
      <p className="form-privacy">
        {isVietnamese
          ? "Thông tin của bạn chỉ dùng để phản hồi lời nhắn này."
          : "Your details are only used to reply to this message."}
      </p>
    </form>
  );
}
