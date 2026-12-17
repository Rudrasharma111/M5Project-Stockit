import Link from "next/link";

export function HeroSection() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-gradient-to-b from-white via-white to-[#F1F4F6]/40 pt-10 pb-16 sm:pt-14 sm:pb-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Side: Copy & CTAs */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#FEF3C7] px-3.5 py-1.5 text-xs font-bold tracking-wide text-amber-800">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#F59E0B]" />
            Internal Inventory Portal
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl lg:text-[54px]">
            Streamline Your{" "}
            <span className="text-[#003B4A]">Inventory Operations</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
            Your centralized workspace for real-time inventory tracking, stock
            ledger logs, and restock order workflows. Staff can sign in or
            request access—every account is verified by an Administrator before
            entry.
          </p>

          <div className="flex flex-col items-stretch gap-3.5 pt-2 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className="flex items-center justify-center gap-2 rounded-xl border border-transparent bg-[#003B4A] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(0,59,74,0.38)] transition-all hover:border-[#F59E0B]/60 hover:bg-[#002B36] active:scale-[0.985]"
            >
              <span>Request Staff Access</span>
              <svg
                className="h-4 w-4 text-[#FBBF24]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 12h14m-6-6l6 6-6 6"
                />
              </svg>
            </Link>
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] transition-all hover:bg-[#F1F4F6] active:scale-[0.985]"
            >
              <span>Worker Sign In</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs font-medium text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <svg
                className="h-4 w-4 text-[#003B4A]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Admin-approved access
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg
                className="h-4 w-4 text-[#003B4A]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              No self-assigned roles
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg
                className="h-4 w-4 text-[#003B4A]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Google OAuth Sign-In
            </span>
          </div>
        </div>

        {/* Right Side: Petrol Teal Card with Tilted Dashboard Preview */}
        <div className="lg:col-span-6">
          <div className="relative flex min-h-[400px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#003B4A] via-[#003B4A] to-[#002B36] p-7 pb-0 shadow-[0_30px_80px_-16px_rgba(0,25,34,0.5)] sm:min-h-[460px] sm:p-10 sm:pb-0">
            {/* Background subtle squares: Top-Right */}
            <div
              className="pointer-events-none absolute right-3 top-3 h-48 w-48 opacity-90"
              aria-hidden="true"
            >
              <div className="absolute right-12 top-2 h-8 w-8 rounded-lg bg-white/[0.06]" />
              <div className="absolute right-3 top-12 h-11 w-11 rounded-xl bg-white/[0.05]" />
              <div className="absolute right-20 top-16 h-6 w-6 rounded-md bg-white/[0.08]" />
              <div className="absolute right-10 top-28 h-5 w-5 rounded bg-white/[0.07]" />
              <div className="absolute right-28 top-5 h-4 w-4 rounded bg-white/[0.05]" />
            </div>

            {/* Background subtle squares: Bottom-Left */}
            <div
              className="pointer-events-none absolute bottom-4 left-3 h-44 w-44 opacity-90"
              aria-hidden="true"
            >
              <div className="absolute bottom-2 left-2 h-9 w-9 rounded-xl bg-white/[0.06]" />
              <div className="absolute bottom-14 left-12 h-7 w-7 rounded-lg bg-white/[0.07]" />
              <div className="absolute bottom-4 left-24 h-10 w-10 rounded-xl bg-white/[0.04]" />
              <div className="absolute bottom-24 left-4 h-5 w-5 rounded bg-white/[0.05]" />
            </div>

            {/* Card Header */}
            <div className="relative z-10 max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
                Live Operations View
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                Real-Time Stock &amp; Analytics
              </h2>
            </div>

            {/* Isometric Box 1: Top-Right */}
            <div
              className="absolute right-5 top-6 z-20 cursor-pointer transition-transform duration-300 hover:-translate-y-2 hover:rotate-2 hover:drop-shadow-[0_0_14px_rgba(251,191,36,0.55)] sm:right-8"
              title="Inbound Parcel"
            >
              <svg
                className="h-16 w-16 drop-shadow-xl sm:h-20 sm:w-20"
                viewBox="0 0 80 80"
                fill="none"
                aria-hidden="true"
              >
                <polygon points="40,10 68,24 40,38 12,24" fill="#D99B52" />
                <polygon points="34,13 46,19 30,27 18,21" fill="#E7D3B1" />
                <polygon points="12,24 40,38 40,68 12,54" fill="#C68B45" />
                <polygon points="68,24 40,38 40,68 68,54" fill="#B37733" />
                <rect
                  x="47"
                  y="42"
                  width="13"
                  height="9"
                  rx="1"
                  transform="skewY(-26)"
                  fill="#FFFFFF"
                />
                <circle cx="62" cy="22" r="3.5" fill="#FBBF24" />
              </svg>
            </div>

            {/* Isometric Box 2: Bottom-Left */}
            <div
              className="absolute bottom-8 left-4 z-20 cursor-pointer transition-transform duration-300 hover:-translate-y-2 hover:-rotate-2 hover:drop-shadow-[0_0_14px_rgba(251,191,36,0.55)] sm:left-6"
              title="Ready for Dispatch"
            >
              <svg
                className="h-14 w-14 drop-shadow-xl sm:h-16 sm:w-16"
                viewBox="0 0 80 80"
                fill="none"
                aria-hidden="true"
              >
                <polygon points="40,12 66,25 40,38 14,25" fill="#D99B52" />
                <polygon points="35,14.5 45,19.5 31,26.5 21,21.5" fill="#E7D3B1" />
                <polygon points="14,25 40,38 40,66 14,53" fill="#C68B45" />
                <polygon points="66,25 40,38 40,66 66,53" fill="#B37733" />
                <circle cx="19" cy="23" r="3" fill="#FBBF24" />
              </svg>
            </div>

            {/* Isometric Box 3: Mid-Right */}
            <div
              className="absolute right-2 top-28 z-20 hidden cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-2 hover:drop-shadow-[0_0_14px_rgba(251,191,36,0.55)] sm:block"
              title="Verified Stock"
            >
              <svg
                className="h-11 w-11 drop-shadow-lg"
                viewBox="0 0 80 80"
                fill="none"
                aria-hidden="true"
              >
                <polygon points="40,14 66,27 40,40 14,27" fill="#FBBF24" />
                <polygon points="14,27 40,40 40,66 14,53" fill="#D99B52" />
                <polygon points="66,27 40,40 40,66 66,53" fill="#B37733" />
              </svg>
            </div>

            {/* Tilted White Dashboard Mockup */}
            <div className="relative z-10 mt-6 w-full">
              <div className="flex min-h-[285px] origin-top-left -rotate-[3deg] translate-x-1 translate-y-2 gap-3.5 overflow-hidden rounded-t-2xl rounded-bl-2xl border border-white/60 bg-white p-4 shadow-[0_24px_60px_-12px_rgba(0,20,28,0.42)] sm:gap-4 sm:p-5 lg:-rotate-[8deg] lg:translate-x-[18px] lg:translate-y-4">
                {/* Mini Sidebar */}
                <div className="flex w-20 shrink-0 flex-col gap-2 pt-0.5 sm:w-24">
                  <div className="flex items-center gap-1.5 px-1 pb-2">
                    <svg
                      className="h-4 w-4 text-[#003B4A]"
                      viewBox="0 0 36 36"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M23.5 9.2A11 11 0 1 0 26.2 24.8"
                        stroke="currentColor"
                        strokeWidth="5.2"
                        strokeLinecap="round"
                      />
                      <circle cx="18" cy="18" r="3.4" fill="currentColor" />
                    </svg>
                    <span className="text-[10px] font-extrabold tracking-tight text-[#0F172A]">
                      Stockit
                    </span>
                  </div>
                  <div className="flex h-6 items-center rounded-md bg-[#003B4A] px-2">
                    <div className="h-1.5 w-12 rounded-full bg-white/85" />
                  </div>
                  <div className="flex h-6 items-center rounded-md bg-[#F1F4F6] px-2">
                    <div className="h-1.5 w-10 rounded-full bg-slate-300" />
                  </div>
                  <div className="flex h-6 items-center rounded-md bg-[#F1F4F6] px-2">
                    <div className="h-1.5 w-11 rounded-full bg-slate-300" />
                  </div>
                  <div className="flex h-6 items-center rounded-md bg-[#F1F4F6] px-2">
                    <div className="h-1.5 w-8 rounded-full bg-slate-300" />
                  </div>
                </div>

                {/* Main Mockup Content */}
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  {/* Top Bar */}
                  <div className="flex h-7 items-center justify-between rounded-lg border border-[#E2E8F0]/60 bg-[#F1F4F6]/90 px-2.5">
                    <div className="h-1.5 w-16 rounded-full bg-slate-300" />
                    <div className="h-3.5 w-3.5 rounded-full bg-slate-200" />
                  </div>

                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0]/80 bg-white p-2.5 shadow-sm">
                      <div className="space-y-1">
                        <div className="h-1.5 w-10 rounded-full bg-slate-300" />
                        <div className="text-xs font-extrabold leading-none text-[#0F172A]">
                          1,284
                        </div>
                        <div className="h-1 w-12 rounded-full bg-slate-200" />
                      </div>
                      <svg
                        className="h-8 w-8 shrink-0 -rotate-90"
                        viewBox="0 0 36 36"
                        aria-hidden="true"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#E2E8F0"
                          strokeWidth="4"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#003B4A"
                          strokeWidth="4"
                          strokeDasharray="66 88"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0]/80 bg-white p-2.5 shadow-sm">
                      <div className="space-y-1">
                        <div className="h-1.5 w-10 rounded-full bg-slate-300" />
                        <div className="text-xs font-extrabold leading-none text-[#0F172A]">
                          96%
                        </div>
                        <div className="h-1 w-11 rounded-full bg-slate-200" />
                      </div>
                      <svg
                        className="h-8 w-8 shrink-0 -rotate-90"
                        viewBox="0 0 36 36"
                        aria-hidden="true"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#E2E8F0"
                          strokeWidth="4"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#0A5266"
                          strokeWidth="4"
                          strokeDasharray="78 88"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Weekly Analytics Chart */}
                  <div className="flex-1 rounded-xl border border-[#E2E8F0]/80 bg-white p-3 shadow-sm">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#0F172A]">
                        Analytics
                      </span>
                      <span className="rounded-full bg-[#E6F0F3] px-2 py-0.5 text-[9px] font-semibold text-[#003B4A]">
                        Weekly
                      </span>
                    </div>
                    <svg
                      className="h-24 w-full overflow-visible"
                      viewBox="0 0 320 100"
                      fill="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id="heroAreaGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#003B4A"
                            stopOpacity="0.18"
                          />
                          <stop
                            offset="100%"
                            stopColor="#003B4A"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>
                      <line
                        x1="0"
                        y1="18"
                        x2="320"
                        y2="18"
                        stroke="#F1F4F6"
                        strokeWidth="1"
                      />
                      <line
                        x1="0"
                        y1="45"
                        x2="320"
                        y2="45"
                        stroke="#F1F4F6"
                        strokeWidth="1"
                      />
                      <line
                        x1="0"
                        y1="72"
                        x2="320"
                        y2="72"
                        stroke="#F1F4F6"
                        strokeWidth="1"
                      />
                      <path
                        d="M12 72 L78 40 L144 52 L210 22 L274 36 L310 14 L310 82 L12 82 Z"
                        fill="url(#heroAreaGrad)"
                      />
                      <path
                        d="M12 60 L78 66 L144 36 L210 48 L274 22 L310 34"
                        stroke="#94A3B8"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M12 72 L78 40 L144 52 L210 22 L274 36 L310 14"
                        stroke="#003B4A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="78"
                        cy="40"
                        r="3"
                        fill="#FFFFFF"
                        stroke="#003B4A"
                        strokeWidth="2"
                      />
                      <circle cx="210" cy="22" r="3.5" fill="#003B4A" />
                      <text
                        x="10"
                        y="96"
                        fill="#64748B"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        MON
                      </text>
                      <text
                        x="72"
                        y="96"
                        fill="#64748B"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        TUE
                      </text>
                      <text
                        x="136"
                        y="96"
                        fill="#64748B"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        WED
                      </text>
                      <text
                        x="202"
                        y="96"
                        fill="#64748B"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        THU
                      </text>
                      <text
                        x="268"
                        y="96"
                        fill="#64748B"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        FRI
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}