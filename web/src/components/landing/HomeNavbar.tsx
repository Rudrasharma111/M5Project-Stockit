import Link from "next/link";

export function HomeNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0]/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8">
        <a
          href="#top"
          className="group inline-flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          <svg
            className="h-8 w-8 transition-transform duration-200 group-hover:scale-105"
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
          <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">
            Stockit
          </span>
        </a>

        <nav
          className="hidden items-center gap-8 text-sm font-medium text-[#64748B] md:flex"
          aria-label="Primary Navigation"
        >
          <a href="#features" className="transition-colors hover:text-[#0F3D3E]">
            Features
          </a>
          <a href="#access-flow" className="transition-colors hover:text-[#0F3D3E]">
            Access Flow
          </a>
          <a href="#modules" className="transition-colors hover:text-[#0F3D3E]">
            Modules
          </a>
          <a href="#support" className="transition-colors hover:text-[#0F3D3E]">
            Support
          </a>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/login"
            className="rounded-xl border border-transparent px-3.5 py-2 text-sm font-semibold text-[#0F3D3E] transition-all hover:border-[#0F3D3E]/20 hover:bg-[#E6F0F3] sm:px-4"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#0A2E2F] shadow-sm transition-all hover:bg-[#FBBF24] active:scale-[0.98] sm:px-5"
          >
            Request Access
          </Link>
        </div>
      </div>
    </header>
  );
}