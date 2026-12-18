import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/** Any address no other page answers, so the 404 comes in the reader's language. */
export default function MissingPage() {
  notFound();
}
