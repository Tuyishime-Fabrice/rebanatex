import { notFound } from "next/navigation";

/** Unknown dashboard paths render the dashboard's not-found page. */
export default function AdminCatchAllPage() {
  notFound();
}
