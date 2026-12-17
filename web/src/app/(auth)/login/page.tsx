import Link from "next/link";
import { LoginForm } from "@/features/auth/LoginForm";
import { AuthVisualPanel } from "@/components/auth/AuthVisualPanel";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen w-full grid-cols-1 overflow-x-hidden bg-white lg:grid-cols-2">
      {/* Left Column: Brand + Real Auth Form */}
      <section className="flex flex-col px-6 py-8 sm:px-12 lg:px-14 xl:px-20">
        <Link
          href="/"
          className="group inline-flex w-fit items-center gap-2.5 focus:outline-none"
        >
          <svg
            className="h-8 w-8 transition-transform duration-200 group-hover:scale-105"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M18 4L30 10.5V23.5L18 30L6 23.5V10.5L18 4Z" fill="#003B4A" />
            <path d="M18 4L30 10.5L18 17L6 10.5L18 4Z" fill="#D99B52" />
            <path d="M18 17L30 10.5V23.5L18 30V17Z" fill="#B37733" />
            <path d="M13 7.3L24 13.7L21.6 15L10.6 8.6L13 7.3Z" fill="#FBBF24" />
          </svg>
          <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">
            Stockit
          </span>
        </Link>

        <div className="mx-auto flex w-full flex-1 items-center justify-center py-10">
          <LoginForm />
        </div>

        <p className="text-xs text-[#64748B]">
          Stockit Internal Inventory System • Authorized Staff Only
        </p>
      </section>

      {/* Right Column: Petrol Teal Visual Panel */}
      <AuthVisualPanel />
    </main>
  );
}