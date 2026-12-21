import Image from "next/image";
import Link from "next/link";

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
    title: "Restock Board",
    description:
      "Raise restock requests whenever items run low and track them until delivery.",
  },
];

export function HeroSection() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 pb-20 pt-14">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="text-left">
          <span className="inline-block rounded-full bg-[#0F3D3E]/10 px-4 py-1.5 text-xs font-medium text-[#0F3D3E]">
            Internal Staff Portal
          </span>

          <h1 className="sacramento-regular mt-5 text-4xl tracking-tight text-slate-900 sm:text-5xl">
            Everything you need for a smooth shift, right at your fingertips.
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-600">
            Welcome to Stockit. Sign in to view live inventory, log outgoing orders, and
            keep warehouse shelves stocked.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="group relative inline-flex overflow-hidden rounded-xl p-[2px] shadow-[0_0_20px_rgba(45,212,191,0.95)] transition duration-200 hover:shadow-[0_0_28px_rgba(45,212,191,0.75)] active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-[-1000%] animate-border-beam bg-[conic-gradient(from_90deg_at_50%_50%,#0F3D3E_0%,#2dd4bf_50%,#0F3D3E_100%)]"
              />
              <span className="relative inline-flex items-center justify-center rounded-[10px] bg-[#0F3D3E] px-6 py-3 text-sm font-semibold text-white transition group-hover:bg-[#0c3233]">
                Sign In to Dashboard
              </span>
            </Link>

            <Link
              href="/signup"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Create Account
            </Link>
          </div>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#0F3D3E]/25 via-transparent to-amber-400/25 blur-2xl"
          />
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
