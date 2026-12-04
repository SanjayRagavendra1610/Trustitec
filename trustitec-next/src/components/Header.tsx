"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useMediaUrl } from "./SiteMediaProvider";
import ThemeToggle from "./ThemeToggle";

interface NavItem {
  label: string;
  href: string;
  matchPrefixes?: string[];
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    href: "/about",
    matchPrefixes: ["/about", "/why-trustitec", "/case-studies", "/faq"],
    children: [
      { label: "Company Profile & Journey", href: "/about" },
      { label: "Why TrustITec", href: "/why-trustitec" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    label: "Services",
    href: "/services",
    matchPrefixes: ["/services"],
    children: [
      { label: "USA Mortgage Operations", href: "/services#mortgage" },
      { label: "IT, Cloud & AI Solutions", href: "/services#it" },
      { label: "Digital, Creative & BPO Support", href: "/services#supporting" },
    ],
  },
  { label: "Products", href: "/products" },
  { label: "Careers", href: "/careers" },
  { label: "Insights", href: "/insights" },
  {
    label: "Contact Us",
    href: "/contact",
    matchPrefixes: ["/contact", "/quote"],
    children: [
      { label: "India & USA Offices", href: "/contact" },
      { label: "Request a Quote", href: "/quote" },
    ],
  },
];

export default function Header() {
  const pathname = usePathname() || "/";
  const logoUrl = useMediaUrl("site_logo", "/images/trustitec-logo-official.png");
  const [isSticky, setIsSticky] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileGroups, setOpenMobileGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onScroll = () => {
      setIsSticky(window.scrollY >= 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.classList.add("mobile-menu-visible");
    } else {
      document.body.classList.remove("mobile-menu-visible");
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("mobile-menu-visible");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (item: NavItem) => {
    if (item.href === "/") return pathname === "/";
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const renderDesktopMenu = () => (
    <ul className="navigation clearfix">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        const cls = [item.children ? "dropdown" : "", active ? "current" : ""]
          .filter(Boolean)
          .join(" ");
        return (
          <li key={item.label} className={cls}>
            <Link href={item.href}>{item.label}</Link>
            {item.children && (
              <ul>
                {item.children.map((child) => (
                  <li key={child.label}>
                    <Link href={child.href}>{child.label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <header
      className={`main-header header-style-one header-1${isSticky ? " fixed-header" : ""}${
        pathname === "/" ? " tt-header-over-hero" : ""
      }`}
    >
      {/* Header Lower */}
      <div className="header-lower">
        <div className="main-box">
          <div className="nav-outer">
            <div className="header-left">
              <div className="logo">
                <Link href="/">
                  <img
                    src={logoUrl}
                    alt="TrustITec Global IT Solutions Pvt Ltd"
                    title="TrustITec"
                  />
                </Link>
              </div>
              <nav className="nav main-menu">{renderDesktopMenu()}</nav>
            </div>

            <div className="outer-box">
              <div className="ui-btn-outer">
                <div className="ui-btn-search">
                  <ThemeToggle />
                  <Link href="/quote" className="header-btn d-none d-xl-inline-flex">
                    Request a Consultation
                  </Link>
                </div>
              </div>
              <div
                className="mobile-nav-toggler tt-drawer-toggler"
                role="button"
                tabIndex={0}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setMobileOpen(true);
                  }
                }}
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Side Navigation Drawer */}
      <div className="mobile-menu tt-side-drawer">
        <div className="menu-backdrop" onClick={() => setMobileOpen(false)} />
        <nav className="menu-box" aria-label="Primary Navigation" data-lenis-prevent>
          <div className="upper-box">
            <div className="nav-logo">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <img
                  src={logoUrl}
                  alt="TrustITec Global IT Solutions Pvt Ltd"
                />
              </Link>
            </div>
            <ThemeToggle extraClass="tt-theme-toggle--mobile" withLabel />
            <button
              type="button"
              className="close-btn border-0 bg-transparent"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
            >
              <i className="icon fa fa-times" />
            </button>
          </div>

          <ul className="navigation clearfix">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item);
              const isExpanded = !!openMobileGroups[item.label];
              return (
                <li
                  key={item.label}
                  className={[item.children ? "dropdown" : "", active ? "current" : ""]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <Link href={item.href} onClick={() => setMobileOpen(false)}>
                    {item.label}
                  </Link>
                  {item.children && (
                    <>
                      <button
                        type="button"
                        aria-label={`Toggle ${item.label} submenu`}
                        aria-expanded={isExpanded}
                        className={`dropdown-btn border-0${isExpanded ? " active" : ""}`}
                        onClick={() =>
                          setOpenMobileGroups((prev) => ({
                            ...prev,
                            [item.label]: !prev[item.label],
                          }))
                        }
                      >
                        <i className="fa fa-angle-down" />
                      </button>
                      <ul style={{ display: isExpanded ? "block" : "none" }}>
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link href={child.href} onClick={() => setMobileOpen(false)}>
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="tt-drawer-cta-wrap">
            <Link
              href="/quote"
              className="tt-drawer-cta-btn"
              onClick={() => setMobileOpen(false)}
            >
              <span>Request a Consultation</span>
              <i className="fa-regular fa-arrow-up-right" />
            </Link>
          </div>

          <ul className="contact-list-one">
            <li>
              <div className="contact-info-box">
                <i className="icon lnr-icon-phone-handset" />
                <span className="title">India &amp; USA Support</span>
                <a href="tel:+919944909049">+91 99449 09049</a>
              </div>
            </li>
            <li>
              <div className="contact-info-box">
                <span className="icon lnr-icon-envelope1" />
                <span className="title">Send Email</span>
                <a href="mailto:contact@globaltrustitec.com">contact@globaltrustitec.com</a>
              </div>
            </li>
            <li>
              <div className="contact-info-box">
                <span className="icon lnr-icon-clock" />
                <span className="title">Brand Promise</span>
                <span className="d-block">99.9% Quality Commitment</span>
                <span className="d-block">Strict TAT Adherence</span>
              </div>
            </li>
          </ul>
          <ul className="social-links">
            <li>
              <a
                href="https://www.linkedin.com/company/trustitec-global-it-solutions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <i className="fab fa-linkedin-in" />
              </a>
            </li>
            <li>
              <a href="mailto:contact@globaltrustitec.com" aria-label="Email TrustITec">
                <i className="fa-regular fa-envelope" />
              </a>
            </li>
            <li>
              <a href="tel:+19045938545" aria-label="Call USA Office">
                <i className="fa-regular fa-phone" />
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Seamless Scroll-Merge Sticky Header */}
      <div className={`sticky-header${isSticky ? " fixed-header animated slideInDown" : ""}`}>
        <div className="large-container">
          <div className="inner-container">
            <div className="logo">
              <Link href="/">
                <img
                  src={logoUrl}
                  alt="TrustITec Global IT Solutions Pvt Ltd"
                />
              </Link>
            </div>

            <div className="nav-outer">
              <nav className="main-menu">
                <div className="navbar-collapse show collapse clearfix">
                  {renderDesktopMenu()}
                </div>
              </nav>
            </div>

            <div className="tt-sticky-actions">
              <ThemeToggle extraClass="tt-theme-toggle--sticky" />
              <Link href="/quote" className="tt-sticky-cta-btn d-none d-xl-inline-flex">
                Request a Consultation
              </Link>
              <div
                className="mobile-nav-toggler tt-drawer-toggler"
                role="button"
                tabIndex={0}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setMobileOpen(true);
                  }
                }}
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
