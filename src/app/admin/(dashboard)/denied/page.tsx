import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = { title: "Access denied" };

export default function DeniedPage() {
  return (
    <div className="max-w-xl py-16">
      <h1 className="text-3xl">You do not have access to this section</h1>
      <p className="mt-3 text-ink-600">Your role does not include this part of the dashboard. A super administrator can change your roles.</p>
      <Link href="/admin" className={buttonClasses("primary", "md", "mt-6")}>
        Back to overview
      </Link>
    </div>
  );
}
