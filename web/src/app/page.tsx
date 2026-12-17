import { HomeNavbar } from "@/components/landing/HomeNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { AccessFlowSection } from "@/components/landing/AccessFlowSection";
import {
  ModulesAndSupport,
  HomeFooter,
} from "@/components/landing/ModulesAndSupport";

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-white text-[#0F172A]">
      <HomeNavbar />
      <main>
        <HeroSection />
        <AccessFlowSection />
        <ModulesAndSupport />
      </main>
      <HomeFooter />
    </div>
  );
}