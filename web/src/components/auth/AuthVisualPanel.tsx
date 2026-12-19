export function AuthVisualPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#0F3D3E] via-[#0F3D3E] to-[#0A2E2F] lg:flex lg:flex-col lg:justify-between">
      {/* Subtle translucent squares: Top-Right */}
      <div
        className="pointer-events-none absolute right-6 top-6 h-48 w-56 opacity-90"
        aria-hidden="true"
      >
        <div className="absolute right-20 top-0 h-5 w-5 rounded bg-white/[0.06]" />
        <div className="absolute right-6 top-2 h-8 w-8 rounded-md bg-white/[0.05]" />
        <div className="absolute right-14 top-12 h-7 w-7 rounded-md bg-white/[0.09]" />
        <div className="absolute right-0 top-14 h-9 w-9 rounded-lg bg-white/[0.06]" />
        <div className="absolute right-24 top-[88px] h-6 w-6 rounded bg-white/[0.05]" />
        <div className="absolute right-9 top-[104px] h-11 w-11 rounded-lg bg-white/[0.07]" />
        <div className="absolute right-36 top-6 h-4 w-4 rounded bg-white/[0.04]" />
      </div>

      {/* Subtle translucent squares: Bottom-Left */}
      <div
        className="pointer-events-none absolute bottom-6 left-4 h-48 w-48 opacity-90"
        aria-hidden="true"
      >
        <div className="absolute bottom-2 left-2 h-11 w-11 rounded-lg bg-white/[0.06]" />
        <div className="absolute bottom-3 left-16 h-8 w-8 rounded-md bg-white/[0.08]" />
        <div className="absolute bottom-16 left-6 h-7 w-7 rounded-md bg-white/[0.07]" />
        <div className="absolute bottom-[72px] left-16 h-5 w-5 rounded bg-white/[0.05]" />
        <div className="absolute bottom-[112px] left-1 h-6 w-6 rounded bg-white/[0.05]" />
        <div className="absolute bottom-6 left-28 h-6 w-6 rounded bg-white/[0.04]" />
      </div>

      {/* Copy Block */}
      <div className="relative z-10 px-12 pt-28 xl:px-16 xl:pt-36">
        <h2 className="text-3xl font-bold tracking-tight text-white xl:text-[34px]">
          Inventory Management
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75 xl:text-[15px]">
          Join our platform to streamline your inventory processes, reduce
          costs, and enhance productivity.
        </p>
      </div>

      {/* Tilted White Dashboard Mockup */}
      <div className="relative z-10 mt-10 pl-8 xl:pl-14">
        <div className="flex min-h-[360px] origin-top-left -rotate-[8deg] translate-x-4 translate-y-12 gap-5 overflow-hidden rounded-tl-3xl border border-white/60 bg-white p-6 shadow-[0_24px_60px_-12px_rgba(0,20,28,0.45)]">
          {/* Mini Sidebar */}
          <div className="flex w-28 shrink-0 flex-col gap-3">
            <div className="flex items-center gap-2 pb-3">
              <svg
                className="h-6 w-6 shrink-0"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M18 4L30 10.5V23.5L18 30L6 23.5V10.5L18 4Z"
                  fill="#0F3D3E"
                />
                <path
                  d="M18 4L30 10.5L18 17L6 10.5L18 4Z"
                  fill="#D99B52"
                />
                <path
                  d="M18 17L30 10.5V23.5L18 30V17Z"
                  fill="#B37733"
                />
                <path
                  d="M13 7.3L24 13.7L21.6 15L10.6 8.6L13 7.3Z"
                  fill="#FBBF24"
                />
              </svg>
              <span className="text-sm font-extrabold tracking-tight text-[#0F172A]">
                Stockit
              </span>
            </div>

            <div className="flex h-8 items-center rounded-md bg-[#0F3D3E] px-2.5">
              <div className="h-2 w-16 rounded-full bg-white/85" />
            </div>
            <div className="flex h-8 items-center rounded-md bg-[#F1F4F6] px-2.5">
              <div className="h-2 w-14 rounded-full bg-slate-300" />
            </div>
            <div className="flex h-8 items-center rounded-md bg-[#F1F4F6] px-2.5">
              <div className="h-2 w-16 rounded-full bg-slate-300" />
            </div>
            <div className="flex h-8 items-center rounded-md bg-[#F1F4F6] px-2.5">
              <div className="h-2 w-12 rounded-full bg-slate-300" />
            </div>
            <div className="mt-4 h-7 rounded-md bg-[#F1F4F6]/60" />
          </div>

          {/* Main Dashboard Area */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {/* Top Skeleton Bar */}
            <div className="flex items-center justify-between border-b border-[#E2E8F0]/70 pb-3">
              <div className="h-2.5 w-24 rounded-full bg-slate-200" />
              <div className="flex items-center gap-2">
                <div className="h-2 w-10 rounded-full bg-slate-200" />
                <div className="h-5 w-5 rounded-full bg-[#E6F0F3]" />
              </div>
            </div>

            {/* 3 Mini KPI Ring Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0]/80 bg-white p-3 shadow-sm">
                <div className="space-y-1.5">
                  <div className="h-1.5 w-10 rounded-full bg-slate-300" />
                  <div className="h-2 w-12 rounded-full bg-slate-200" />
                  <div className="h-1.5 w-8 rounded-full bg-slate-100" />
                </div>
                <svg
                  className="h-9 w-9 shrink-0 -rotate-90"
                  viewBox="0 0 36 36"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#0F3D3E"
                    strokeWidth="4"
                    strokeDasharray="60 82"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0]/80 bg-white p-3 shadow-sm">
                <div className="space-y-1.5">
                  <div className="h-1.5 w-9 rounded-full bg-slate-300" />
                  <div className="h-2 w-11 rounded-full bg-slate-200" />
                  <div className="h-1.5 w-8 rounded-full bg-slate-100" />
                </div>
                <svg
                  className="h-9 w-9 shrink-0 -rotate-90"
                  viewBox="0 0 36 36"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="4"
                    strokeDasharray="48 82"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0]/80 bg-white p-3 shadow-sm">
                <div className="space-y-1.5">
                  <div className="h-1.5 w-10 rounded-full bg-slate-300" />
                  <div className="h-2 w-12 rounded-full bg-slate-200" />
                  <div className="h-1.5 w-7 rounded-full bg-slate-100" />
                </div>
                <svg
                  className="h-9 w-9 shrink-0 -rotate-90"
                  viewBox="0 0 36 36"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#0A5266"
                    strokeWidth="4"
                    strokeDasharray="68 82"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Analytics Area Chart */}
            <div className="flex-1 rounded-xl border border-[#E2E8F0]/80 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-[#0F172A]">
                  Analytics
                </span>
                <span className="rounded-full bg-[#E6F0F3] px-2.5 py-0.5 text-[10px] font-semibold text-[#0F3D3E]">
                  Weekly
                </span>
              </div>

              <svg
                className="h-32 w-full overflow-visible"
                viewBox="0 0 360 115"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="loginChartGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#0F3D3E" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#0F3D3E" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="20"
                  x2="360"
                  y2="20"
                  stroke="#F1F4F6"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="48"
                  x2="360"
                  y2="48"
                  stroke="#F1F4F6"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="76"
                  x2="360"
                  y2="76"
                  stroke="#F1F4F6"
                  strokeWidth="1"
                />
                <path
                  d="M14 78 L86 44 L158 58 L230 24 L302 42 L348 18 L348 92 L14 92 Z"
                  fill="url(#loginChartGrad)"
                />
                <path
                  d="M14 66 L86 72 L158 40 L230 56 L302 28 L348 40"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 78 L86 44 L158 58 L230 24 L302 42 L348 18"
                  stroke="#0F3D3E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="86"
                  cy="44"
                  r="3.5"
                  fill="#FFFFFF"
                  stroke="#0F3D3E"
                  strokeWidth="2"
                />
                <circle cx="230" cy="24" r="4" fill="#0F3D3E" />
                <text
                  x="10"
                  y="109"
                  fill="#64748B"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  MON
                </text>
                <text
                  x="80"
                  y="109"
                  fill="#64748B"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  TUE
                </text>
                <text
                  x="150"
                  y="109"
                  fill="#64748B"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  WED
                </text>
                <text
                  x="222"
                  y="109"
                  fill="#64748B"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  THU
                </text>
                <text
                  x="296"
                  y="109"
                  fill="#64748B"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  FRI
                </text>
              </svg>

              {/* Bottom table placeholder rows */}
              <div className="mt-4 space-y-2 border-t border-[#E2E8F0]/70 pt-3">
                <div className="flex gap-4">
                  <div className="h-1.5 w-16 rounded-full bg-slate-200" />
                  <div className="h-1.5 w-24 rounded-full bg-slate-100" />
                  <div className="h-1.5 w-12 rounded-full bg-slate-100" />
                </div>
                <div className="flex gap-4">
                  <div className="h-1.5 w-20 rounded-full bg-slate-200" />
                  <div className="h-1.5 w-20 rounded-full bg-slate-100" />
                  <div className="h-1.5 w-14 rounded-full bg-slate-100" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}