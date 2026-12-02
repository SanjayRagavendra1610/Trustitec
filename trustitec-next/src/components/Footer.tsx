"use client";

import Link from "next/link";
import { useMediaUrl } from "./SiteMediaProvider";

export default function Footer() {
  const logoUrl = useMediaUrl("site_logo", "/images/trustitec-logo-official.png");

  return (
    <footer className="footer-section-2 fix">
      <div className="footer-area-2">
        <div className="footer-line d-none d-xl-block">
          <img src="/images/home-2/footer-line.png" alt="" />
        </div>
        <div className="container">
          <div className="footer-widget-wrapper-2">
            <div className="row">
              <div className="col-xl-4 col-lg-6 col-md-7">
                <div className="footer-widget-items-2">
                  <div className="widget-head mb-25">
                    <Link href="/" className="footer-logo">
                      <img
                        src={logoUrl}
                        alt="TrustITec Global IT Solutions Pvt Ltd"
                      />
                    </Link>
                  </div>
                  <div className="footer-content">
                    <p className="mb-2 text-white fw-semibold">
                      TrustITec Global IT Solutions Pvt Ltd
                    </p>
                    <p className="mb-2" style={{ color: "rgba(255,255,255,0.85)" }}>
                      Technology. Operations. Innovation. Global Growth.
                    </p>
                    <p className="bb-bottom pb-30">
                      Delivering global IT services, US mortgage operations support, AI data
                      services and business-process solutions.
                    </p>
                    <div className="social-icon">
                      <a
                        href="https://www.linkedin.com/company/trustitec-global-it-solutions"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                      >
                        <i className="fa-brands fa-linkedin-in" />
                      </a>
                      <a href="mailto:contact@globaltrustitec.com" aria-label="Email TrustITec">
                        <i className="fa-regular fa-envelope" />
                      </a>
                      <a href="tel:+19045938545" aria-label="Call USA Office">
                        <i className="fa-regular fa-phone" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xl-2 col-lg-3 col-md-5 col-sm-6">
                <div className="footer-widget-items-2">
                  <h4 className="widget-title mb-25 font-weight-500 font-size-20 theme-color">
                    Quick Links
                  </h4>
                  <ul className="user-links">
                    <li><Link href="/">Home</Link></li>
                    <li><Link href="/about">About Us</Link></li>
                    <li><Link href="/services">Services</Link></li>
                    <li><Link href="/products">Products</Link></li>
                    <li><Link href="/careers">Careers</Link></li>
                    <li><Link href="/insights">Insights</Link></li>
                    <li><Link href="/contact">Contact Us</Link></li>
                  </ul>
                </div>
              </div>

              <div className="col-xl-3 col-lg-3 col-md-6 col-sm-6">
                <div className="footer-widget-items-2">
                  <h4 className="widget-title mb-25 font-weight-500 font-size-20 theme-color">
                    Key Services
                  </h4>
                  <ul className="user-links">
                    <li><Link href="/services#mortgage">USA Mortgage Operations</Link></li>
                    <li><Link href="/services#it">IT, Cloud &amp; AI Solutions</Link></li>
                    <li><Link href="/services#supporting">Digital, Creative &amp; BPO Support</Link></li>
                    <li><Link href="/products">SaaS Products</Link></li>
                    <li><Link href="/case-studies">Case Studies</Link></li>
                    <li><Link href="/why-trustitec">Why TrustITec</Link></li>
                    <li><Link href="/faq">FAQ</Link></li>
                  </ul>
                </div>
              </div>

              <div className="col-xl-3 col-lg-6 col-md-6">
                <div className="footer-widget-items-2">
                  <h4 className="widget-title mb-25 font-weight-500 font-size-20 theme-color">
                    Contact
                  </h4>
                  <ul className="footer-contact mb-4">
                    <li><a href="mailto:contact@globaltrustitec.com">contact@globaltrustitec.com</a></li>
                    <li><a href="mailto:hr@globaltrustitec.com">hr@globaltrustitec.com</a></li>
                    <li><a href="tel:+919944909049">India (Perundurai): +91 99449 09049</a></li>
                    <li><a href="tel:+917339519503">India (Coimbatore): +91 73395 19503</a></li>
                    <li><a href="tel:+19045938545">USA (Jacksonville): +1 904-593-8545</a></li>
                  </ul>
                  <Link href="/quote" className="footer-contact-link">
                    Request a Quote
                    <span className="arrow-icon">
                      <i className="fa-regular fa-arrow-up-right" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <p className="footer-bottom-text-2">
            <span className="d-inline-block">
              © 2026 TrustITec Global IT Solutions Pvt Ltd. All Rights Reserved.
            </span>
            <span className="d-none d-md-inline"> &nbsp;|&nbsp; </span>
            <span className="d-block d-md-inline mt-1 mt-md-0">
              99.9% Quality Commitment &bull; Strict TAT Adherence
            </span>
          </p>

          <div className="tt-legal-links">
            <Link href="/legal#privacy-policy">Privacy Policy</Link>
            <Link href="/legal#terms">Terms &amp; Conditions</Link>
            <Link href="/legal#cookie-policy">Cookie Policy</Link>
            <Link href="/legal#information-security">Information Security</Link>
            <Link href="/legal#service-disclaimer">Service Disclaimer</Link>
            <Link href="/legal#careers-privacy">Careers Privacy Notice</Link>
            <Link href="/legal#accessibility">Accessibility Statement</Link>
            <Link href="/admin">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
