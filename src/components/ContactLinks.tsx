import type { ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import { company } from "@/lib/company";

const icons: Record<string, ReactNode> = {
  phone: <path d="M7 3.5 9.6 4l1.2 4-2 1.6a13 13 0 0 0 5.6 5.6l1.6-2 4 1.2.5 2.6a2.6 2.6 0 0 1-2.8 3A16.4 16.4 0 0 1 4 6.3 2.6 2.6 0 0 1 7 3.5Z" />,
  zalo: <text dominantBaseline="central" fill="currentColor" fontFamily="Arial, sans-serif" fontSize="12.5" fontWeight="700" stroke="none" textAnchor="middle" x="12" y="12">Zalo</text>,
  email: <><rect height="14" rx="1.5" width="19" x="2.5" y="5" /><path d="m3 6.5 9 7 9-7" /></>,
  facebook: <path d="M13.5 21.5v-8h2.8l.5-3.3h-3.3V8c0-1 .4-1.7 1.8-1.7h1.6v-3c-.4 0-1.3-.2-2.4-.2-2.5 0-4.2 1.5-4.2 4.3v2.8H7.5v3.3h2.8v8Z" fill="currentColor" stroke="none" />,
  instagram: <><rect height="18" rx="5" width="18" x="3" y="3" /><circle cx="12" cy="12" r="4.2" /><circle cx="17" cy="7" fill="currentColor" r="1.1" stroke="none" /></>,
};

/** Logos only; the details show on hover and open on click. */
export function ContactLinks({ locale }: { locale: Locale }) {
  const vi = locale === "vi";
  const links = [
    { id: "phone", href: `tel:${company.phoneInternational}`, label: `${vi ? "Gọi" : "Call"} ${company.phone}` },
    { id: "zalo", href: company.zalo, label: vi ? "Nhắn qua Zalo" : "Message us on Zalo" },
    { id: "email", href: `mailto:${company.email}`, label: `Email ${company.email}` },
    { id: "facebook", href: company.facebook, label: "Facebook" },
    { id: "instagram", href: company.instagram, label: "Instagram" },
  ];

  return (
    <ul className="contact-links">
      {links.map(({ id, href, label }) => (
        <li key={id}>
          <a aria-label={label} data-label={label} href={href} {...(href.startsWith("https") && { rel: "noreferrer", target: "_blank" })}>
            <svg aria-hidden="true" overflow="visible" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24">{icons[id]}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
