"use client";

import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Header from "./Header";
import LenisAmbientCanvas from "./LenisAmbientCanvas";
import ScrollProgressBar from "./ScrollProgressBar";
import TemplateEffects from "./TemplateEffects";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  const scrollToTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (v: number, o?: object) => void } }).__lenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.35 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="page-wrapper">
      {/* Persistent Lenis-style Scroll-Synced Royal Blue Particle & Orbital Backdrop */}
      <LenisAmbientCanvas />

      {/* Lenis-Style Hollow Ring + Center Dot Magnetic Cursor */}
      <div id="custom-cursor-wrapper" className="tp-cursor">
        <div id="cursor-outer">
          <div id="cursorRing" className="tt-cursor-ring" />
          <div id="cursorDot" />
        </div>
      </div>

      {/* Scroll To Top */}
      <div
        className="scroll-to-top scroll-to-target"
        role="button"
        tabIndex={0}
        aria-label="Scroll to top"
        onClick={scrollToTop}
        onKeyDown={(e) => e.key === "Enter" && scrollToTop()}
      >
        <span className="fa fa-angle-up" />
      </div>

      <ScrollProgressBar />
      <Header />
      <main>{children}</main>
      <Footer />
      <TemplateEffects />
    </div>
  );
}
