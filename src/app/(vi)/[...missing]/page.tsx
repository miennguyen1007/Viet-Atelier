import { notFound } from "next/navigation";

/** Any unknown address gets the "not found" page in this language. */
export default function MissingPage() {
  notFound();
}
