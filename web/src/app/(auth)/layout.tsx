import Link from "next/link";
import { AuthVisualPanel } from "@/components/auth/AuthVisualPanel";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen grid-cols-1 overflow-x-hidden bg-white lg:grid-cols-2">
      <section className="flex flex-col px-6 py-6 sm:px-12 lg:px-16">
        <Link href="/" className="group inline-flex w-fit items-center gap-2.5">
          <img
            src="/favicon.ico"
            alt="Stockit"
            className="h-8 w-8 rounded-lg object-contain transition-transform group-hover:scale-105"
          />
          <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">
            Stockit
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-center py-6">
          {children}
        </div>

        <p className="text-xs text-[#64748B]">
          Stockit Internal Inventory System • Authorized Staff Only
        </p>
      </section>

      <AuthVisualPanel />
    </main>
  );
}