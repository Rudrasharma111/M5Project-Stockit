import Link from "next/link";

// Landing page anchor links for desktop navigation
const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#access-flow", label: "Access Flow" },
  { href: "#modules", label: "Modules" },
  { href: "#support", label: "Support" },
];

// Sticky top navigation bar for the Stockit landing page
export function HomeNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Brand mark and wordmark; scrolls back to top */}
        <a href="#top" className="flex shrink-0 items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3D3E] text-sm font-extrabold text-[#F59E0B]">
            S
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            Stockit
          </span>
        </a>

        {/* Section anchor links (hidden on mobile, visible on md+) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-[#0F3D3E]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Authentication actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#0F3D3E] transition-colors hover:bg-slate-100"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-[#F59E0B] px-4 py-2 text-sm font-bold text-[#0A2E2F] transition-colors hover:bg-[#FBBF24]"
          >
            Request Access
          </Link>
        </div>
      </div>
    </header>
  );
}