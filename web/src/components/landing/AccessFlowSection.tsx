export function AccessFlowSection() {
  return (
    // Section container with subtle top/bottom borders and soft tinted background
    <section
      id="access-flow"
      className="border-y border-[#E2E8F0]/70 bg-[#F1F4F6]/55 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section header: eyebrow label, title, and short intro */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0F3D3E]">
            Controlled Onboarding
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            How to Get Started
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Security is built in. Staff never assign their own permissions—every
            account passes through administrator verification before entering
            Stockit.
          </p>
        </div>

        {/* Three-column onboarding steps grid (stacks on mobile, 3 columns from md+) */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {/* Step 1: Account creation / request */}
          <div className="animate-fade-up flex flex-col rounded-2xl border border-[#D99B52]/70 bg-white p-7 shadow-[0_10px_35px_-5px_rgba(217,155,82,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D99B52] hover:shadow-[0_16px_45px_-5px_rgba(217,155,82,0.48)] motion-reduce:animate-none">
            {/* Top row: icon container and step badge */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#0F3D3E]/15 bg-[#E6F0F3] text-[#0F3D3E]">
                {/* User-plus icon (inline SVG) */}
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
                    d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"
                  />
                  <circle cx="8.5" cy="7" r="4" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 8v6m3-3h-6"
                  />
                </svg>
              </div>
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-amber-800">
                Step 01
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0F172A]">
              Request Your Account
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              Create an account with your work email or Google OAuth. Users
              never self-select roles during registration.
            </p>
          </div>

          {/* Step 2: Admin review and role assignment */}
          <div className="animate-fade-up flex flex-col rounded-2xl border border-[#D99B52]/70 bg-white p-7 shadow-[0_10px_35px_-5px_rgba(217,155,82,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D99B52] hover:shadow-[0_16px_45px_-5px_rgba(217,155,82,0.48)] motion-reduce:animate-none">
            {/* Top row: amber clock icon container and step badge */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F59E0B]/30 bg-[#FEF3C7] text-amber-700">
                {/* Clock icon representing pending approval */}
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 7v5l3 2"
                  />
                </svg>
              </div>
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-amber-800">
                Step 02
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0F172A]">
              Admin Verification &amp; Role Assignment
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              Your account stays safely in the{" "}
              <strong className="font-semibold text-[#0F172A]">
                Pending Admin Approval
              </strong>{" "}
              state until an Admin verifies you and assigns{" "}
              <strong className="font-semibold text-[#0F172A]">Staff</strong>,{" "}
              <strong className="font-semibold text-[#0F172A]">
                Inventory Manager
              </strong>
              , or{" "}
              <strong className="font-semibold text-[#0F172A]">Admin</strong>.
            </p>
          </div>


          

          {/* Step 3: Post-approval workspace access */}
          <div className="animate-fade-up flex flex-col rounded-2xl border border-[#D99B52]/70 bg-white p-7 shadow-[0_10px_35px_-5px_rgba(217,155,82,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D99B52] hover:shadow-[0_16px_45px_-5px_rgba(217,155,82,0.48)] motion-reduce:animate-none">
            {/* Top row: shield-check icon container and step badge */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#0F3D3E]/15 bg-[#E6F0F3] text-[#0F3D3E]">
                {/* Shield with checkmark icon representing verified access */}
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
                    d="M9 12l2 2 4-4"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                  />
                </svg>
              </div>
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-amber-800">
                Step 03
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0F172A]">
              Start Your Shift
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              Once approved, sign in to access Product Inventory, the Sell &amp;
              Ledger, and Inventory Location based on your assigned role.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}