import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Sacramento } from "next/font/google";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { AuthProvider } from "@/features/auth/AuthContext";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const sacramento = Sacramento({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sacramento",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Stockit — Inventory Management",
  description: "Minimalist inventory, ledger, restock Kanban, and warehouse workspace",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} ${mono.variable} ${sacramento.variable}`}>
      <body className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 antialiased selection:bg-[#0f3d3e]/15 selection:text-[#0f3d3e]">
        <AnalyticsTracker />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
