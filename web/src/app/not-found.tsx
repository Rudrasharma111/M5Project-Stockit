import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-[#0F3D3E]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">
        The route you requested doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/items"
          className="rounded-lg bg-[#0F3D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A2E2F]"
        >
          Go to Inventory
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}