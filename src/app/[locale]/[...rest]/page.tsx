import { notFound } from "next/navigation";

// This route only ever renders the not-found page, so there is no navigation
// to validate as instant (the check otherwise reports the 404 as an error).
export const instant = false;

/** Unknown paths render the localized not-found page inside the site layout. */
export default function CatchAllPage() {
  notFound();
}
