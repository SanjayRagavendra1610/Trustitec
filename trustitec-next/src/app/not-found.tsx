import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section-padding tt-section-main" style={{ paddingTop: 180, paddingBottom: 120 }}>
      <div className="container text-center">
        <span className="tt-badge mb-3">404 — Page Not Found</span>
        <h1 className="text-white mb-3" style={{ fontSize: "clamp(38px, 6vw, 72px)" }}>
          We Couldn&apos;t Find That Page
        </h1>
        <p className="tt-hero-desc mx-auto mb-5" style={{ maxWidth: 640 }}>
          The page you are looking for may have moved or no longer exists. Explore our services or
          return to the TrustITec homepage.
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link href="/" className="theme-btn-main">
            <span className="theme-btn-arrow-left"><i className="far fa-long-arrow-right" /></span>
            <span className="theme-btn">Return Home</span>
            <span className="theme-btn-arrow-right"><i className="far fa-long-arrow-right" /></span>
          </Link>
          <Link href="/services" className="tt-btn-outline">
            <span>Explore Services</span>
            <i className="fa-regular fa-arrow-up-right" />
          </Link>
        </div>
      </div>
    </section>
  );
}
