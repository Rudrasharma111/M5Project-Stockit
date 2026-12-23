import Link from "next/link";

export function ModulesAndSupport() {
  return (
    <>
      {/* Core Modules section: highlights the main daily-use features */}
      <section id="modules" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Section header: eyebrow, title on the left, short summary on the right */}
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#0F3D3E]">
                Core Modules
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                What You Use Daily
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#64748B]">
              Everything you need for smooth daily warehouse and stock operations.
            </p>
          </div>

          {/* Responsive grid: 1 col mobile, 2 cols tablet, 4 cols desktop */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Module 1: Product Inventory */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-200 hover:border-[#0F3D3E]/35 hover:shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
              {/* Teal icon container with inline cube SVG */}
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F3D3E] text-white">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Product Inventory
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Search items, check available stock, and update product details.
              </p>
            </div>

            {/* Module 2: Sell & Ledger */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-200 hover:border-[#0F3D3E]/35 hover:shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
              {/* Teal icon container with inline bar-chart SVG */}
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F3D3E] text-white">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Sell & Ledger
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Deduct sold stock and view the full stock-in and stock-out history.
              </p>
            </div>

            {/* Module 3: Inventory Location */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-200 hover:border-[#0F3D3E]/35 hover:shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
              {/* Teal icon container with inline map-pin SVG */}
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F3D3E] text-white">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"
                  />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Inventory Location
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                View the warehouse location on a live Google map.
              </p>
            </div>

            {/* Module 4: Role-Based Workspace */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-200 hover:border-[#0F3D3E]/35 hover:shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
              {/* Teal icon container with inline lock SVG */}
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F3D3E] text-white">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 11V7a5 5 0 0110 0v4"
                  />
                </svg>
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Role-Based Workspace
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Your dashboard automatically shows the exact tools assigned to your role.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Staff Support Banner: call-to-action card for login and access help */}
      <section id="support" className="bg-white pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl bg-[#0F3D3E] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
            {/* Decorative translucent shape in the bottom-right corner */}
            <div
              className="pointer-events-none absolute -bottom-12 -right-10 h-56 w-56 rotate-12 rounded-3xl bg-white/[0.05]"
              aria-hidden="true"
            />
            {/* Banner copy */}
            <div className="relative z-10 max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-white/65">
                Staff Support
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Trouble signing in or waiting for approval?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/75 sm:text-base">
                New staff can request access online. For password resets, approval status, or role changes, reach out to your Admin with your registered email.
              </p>
            </div>
            {/* Action buttons linking to login and signup routes */}
            <div className="relative z-10 flex shrink-0 flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F3D3E] transition-colors hover:bg-[#F1F4F6]"
              >
                Open Staff Login
              </Link>
              <Link
                href="/signup"
                className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Request Access
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// Site footer with brand mark, copyright text, and anchor/navigation links
export function HomeFooter() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#F1F4F6]/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8">
        {/* Left side: Stockit isometric box logo and copyright notice */}
        <div className="flex items-center gap-2.5">
          <svg
            className="h-6 w-6"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M18 4L30 10.5V23.5L18 30L6 23.5V10.5L18 4Z" fill="#0F3D3E" />
            <path d="M18 4L30 10.5L18 17L6 10.5L18 4Z" fill="#D99B52" />
            <path d="M18 17L30 10.5V23.5L18 30V17Z" fill="#B37733" />
            <path d="M13 7.3L24 13.7L21.6 15L10.6 8.6L13 7.3Z" fill="#FBBF24" />
          </svg>
          <span className="text-sm font-extrabold tracking-tight text-[#0F172A]">
            Stockit
          </span>
          <span className="ml-2 text-xs text-[#64748B]">
            © 2026 Internal Inventory Operations
          </span>
        </div>

        {/* Right side: quick in-page anchor links and login route */}
        <div className="flex items-center gap-6 text-xs font-medium text-[#64748B]">
          <a href="#features" className="transition-colors hover:text-[#0F3D3E]">
            Features
          </a>
          <a
            href="#access-flow"
            className="transition-colors hover:text-[#0F3D3E]"
          >
            Access Flow
          </a>
          <a href="#modules" className="transition-colors hover:text-[#0F3D3E]">
            Modules
          </a>
          <Link href="/login" className="transition-colors hover:text-[#0F3D3E]">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  );
}