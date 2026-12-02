"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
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
  const router = useRouter();
  const logoUrl = useMediaUrl("site_logo", "/images/trustitec-logo-official.png");
  const [isSticky, setIsSticky] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("mobile-menu-visible");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen) {
      document.body.classList.add("moblie-search-active");
    } else {
      document.body.classList.remove("moblie-search-active");
    }
    return () => document.body.classList.remove("moblie-search-active");
  }, [searchOpen]);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const isActive = (item: NavItem) => {
    if (item.href === "/") return pathname === "/";
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/services?q=${encodeURIComponent(q)}` : "/services");
  };

  return (
    <header
      className={`main-header header-style-one header-1 tt-header-drawer-only${
        isSticky ? " fixed-header" : ""
      }${pathname === "/" ? " tt-header-over-hero" : ""}`}
    >
      {/* Header Lower — Minimalist Bar (Logo Left, Actions + Side Menu Drawer Toggle Right) */}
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
            </div>

            <div className="outer-box">
              <div className="ui-btn-outer">
                <div className="ui-btn-search">
                  <ThemeToggle />
                  <button
                    type="button"
                    className="ui-btn search-btn main-header__search search-toggler d-none d-lg-block"
                    aria-label="Search"
                    onClick={() => setSearchOpen(true)}
                  >
                    <i className="fa-regular fa-magnifying-glass" />
                  </button>
                  <Link href="/quote" className="header-btn d-none d-md-inline-flex">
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

      {/* Side Navigation Drawer (Opens on Desktop & Mobile via Right-Side Icon) */}
      <div className="mobile-menu tt-side-drawer">
        <div className="menu-backdrop" onClick={() => setMobileOpen(false)} />
        <nav className="menu-box" aria-label="Primary Navigation">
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

      {/* Header Search */}
      <div className="search-popup">
        <span className="search-back-drop" onClick={() => setSearchOpen(false)} />
        <button
          type="button"
          className="close-search"
          aria-label="Close search"
          onClick={() => setSearchOpen(false)}
        >
          <span className="fa fa-times" />
        </button>

        <div className="search-inner">
          <form onSubmit={handleSearchSubmit}>
            <div className="form-group">
              <input
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services, mortgage, IT, products..."
                required
              />
              <button type="submit" aria-label="Submit search">
                <i className="fa fa-search" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Minimalist Sticky Header (Logo Left, Actions + Side Menu Drawer Toggle Right) */}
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

            <div className="tt-sticky-actions">
              <ThemeToggle extraClass="tt-theme-toggle--sticky" />
              <button
                type="button"
                className="tt-sticky-search-btn d-none d-md-inline-flex"
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
              >
                <i className="fa-regular fa-magnifying-glass" />
              </button>
              <Link href="/quote" className="tt-sticky-cta-btn d-none d-lg-inline-flex">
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
