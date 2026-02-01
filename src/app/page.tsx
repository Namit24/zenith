import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Marquee } from "@/components/landing/Marquee";
import { Features } from "@/components/landing/Features";
import { Insights } from "@/components/landing/Insights";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";
import { SmoothScroll } from "@/components/landing/SmoothScroll";

export default function LandingPage() {
  return (
    <>
      <SmoothScroll />

      {/* Noise Overlay */}
      <div className="grain"></div>

      {/* Global Grid Lines */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.05] flex justify-between px-6 md:px-12 max-w-[1400px] mx-auto">
        <div className="w-px h-full bg-ink"></div>
        <div className="hidden md:block w-px h-full bg-ink"></div>
        <div className="hidden lg:block w-px h-full bg-ink"></div>
        <div className="hidden md:block w-px h-full bg-ink"></div>
        <div className="w-px h-full bg-ink"></div>
      </div>

      <Navbar />
      <Hero />
      <Marquee />
      <Features />
      <Insights />
      <Pricing />
      <Footer />
    </>
  );
}
