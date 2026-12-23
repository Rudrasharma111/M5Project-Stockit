import Image from "next/image";
import Link from "next/link";

// Feature cards data rendered below the hero section
const HIGHLIGHTS = [
  {
    title: "Product Inventory",
    description:
      "Check live stock counts, categories, and item details anytime during your shift.",
  },
  {
    title: "Sell & Ledger",
    description:
      "Log outgoing stock in seconds and keep every sale automatically recorded.",
  },
  {
    title: "Inventory Location",
    description:
      "Find the warehouse on a live map whenever you need directions.",
  },
];

export function HeroSection() {
  return (
    // Hero container; id="features" supports anchor/navbar scrolling
    <section id="features" className="mx-auto max-w-6xl px-6 pb-20 pt-14">
      {/* Two-column layout: copy and CTAs on the left, preview image on the right */}
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="text-left">
          {/* Pill badge indicating this portal is for internal staff */}
          <span className="inline-block rounded-full bg-[#0F3D3E]/10 px-4 py-1.5 text-xs font-medium text-[#0F3D3E]">
            Internal Staff Portal
          </span>

          {/* Main heading using the custom Sacramento font class from globals.css */}
          <h1 className="sacramento-regular mt-5 text-4xl tracking-tight text-slate-900 sm:text-5xl">
            Everything you need for a smooth shift, right at your fingertips.
          </h1>

          {/* Short intro copy */}
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            Welcome to Stockit. Sign in to view live inventory, log outgoing orders, and
            keep warehouse shelves stocked.
          </p>

          {/* Primary and secondary navigation actions */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {/* Primary CTA with an animated border-beam glow */}
            <Link
              href="/login"
              className="group relative inline-flex overflow-hidden rounded-xl p-[2px] shadow-[0_0_20px_rgba(45,212,191,0.95)] transition duration-200 hover:shadow-[0_0_28px_rgba(45,212,191,0.75)] active:scale-[0.98]"
            >
              {/* Rotating conic-gradient layer creating the animated border */}
              <span
                aria-hidden="true"
                className="absolute inset-[-1000%] animate-border-beam bg-[conic-gradient(from_90deg_at_50%_50%,#0F3D3E_0%,#2dd4bf_50%,#0F3D3E_100%)]"
              />
              {/* Inner solid teal button surface */}
              <span className="relative inline-flex items-center justify-center rounded-[10px] bg-[#0F3D3E] px-6 py-3 text-sm font-semibold text-white transition group-hover:bg-[#0c3233]">
                Sign In to Dashboard
              </span>
            </Link>

            {/* Secondary CTA for registration */}
            <Link
              href="/signup"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Create Account
            </Link>
          </div>
        </div>

        {/* Right column: hero visual frame */}
        <div className="relative">
          {/* Soft ambient glow behind the image; pointer-events-none prevents click blocking */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#0F3D3E]/25 via-transparent to-amber-400/25 blur-2xl"
          />
          {/* Aspect-locked container for Next.js fill image */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/60 bg-white shadow-2xl ring-1 ring-slate-900/5">
            <Image
              src="/inventory.png"
              alt="Warehouse staff scanning and organizing inventory"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Three-column highlight cards */}
      <div className="mt-14 grid gap-6 text-left md:grid-cols-3">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-base font-semibold text-slate-900">{item.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}