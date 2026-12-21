"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Stockit UI error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-rose-600">
        Something went wrong
      </p>




      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Unexpected application error
      </h1>


      <p className="mt-3 max-w-md text-sm text-slate-600">
        {error?.message || "An unexpected error occurred while rendering this view."}
      </p>



      <div className="mt-6 flex items-center gap-3">


        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-[#0F3D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A2E2F]"
        >
          Try Again
        </button>

        
        <Link
          href="/items"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back to Inventory
        </Link>
      </div>
    </div>
  );
}