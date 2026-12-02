"use client";

import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Header from "./Header";
import ScrollProgressBar from "./ScrollProgressBar";
import TemplateEffects from "./TemplateEffects";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="page-wrapper">
      {/* Custom Cursor Wrapper */}
      <div id="custom-cursor-wrapper" className="tp-cursor">
        <div id="cursor-outer">
          <div id="cursorDot" />
        </div>
      </div>

      {/* Scroll To Top */}
      <div
        className="scroll-to-top scroll-to-target"
        role="button"
        tabIndex={0}
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onKeyDown={(e) => e.key === "Enter" && window.scrollTo({ top: 0, behavior: "smooth" })}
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
