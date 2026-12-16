import Link from "next/link";

export default function AdminNotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-fibre-100 p-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-forest-700">404</p>
        <h1 className="mt-2 font-display text-3xl">This dashboard page does not exist</h1>
        <p className="mt-3 text-ink-600">Check the address, or go back to the overview.</p>
        <Link href="/admin" className="mt-6 inline-flex h-10 items-center rounded-sm bg-forest-800 px-5 font-semibold text-fibre-50 hover:bg-forest-900">
          Back to the dashboard
        </Link>
      </div>
    </main>
  );
}
