"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface ProductItem {
  id: string;
  num: string;
  status: string;
  title: string;
  icon: string;
  image: string;
  summary: string;
  targetCustomer: string;
  modules: string[];
  deploymentNotes: string[];
  ctaLabel: string;
  ctaHref: string;
}

const PRODUCTS: ProductItem[] = [
  {
    id: "school-management",
    num: "01",
    status: "Demo On Request",
    title: "School Management System",
    icon: "fa-solid fa-graduation-cap",
    image: "/images/trustitec-about.jpg",
    summary:
      "Academic, student, teacher and administrative management platform designed to centralize institution workflows.",
    targetCustomer: "Schools, academies and educational institutions",
    modules: [
      "Student admissions, records and attendance management",
      "Teacher scheduling, academic calendars and grading workflows",
      "Administrative reporting and parent/staff communication tools",
      "Fee tracking, exam timetables and institutional announcements",
      "Role-based access for principals, faculty, students and parents",
      "Cloud-hosted backups and multi-branch management readiness",
    ],
    deploymentNotes: [
      "Guided walkthrough using dedicated sample environments",
      "Customizable modules aligned to institutional academic workflows",
      "Onboarding, training and ongoing technical support",
    ],
    ctaLabel: "Request a Demo",
    ctaHref: "/quote#it-quote",
  },
  {
    id: "hrms",
    num: "02",
    status: "Demo On Request",
    title: "HRMS",
    icon: "fa-solid fa-users",
    image: "/images/ai/case-support.jpg",
    summary:
      "Employee records, attendance, payroll and HR workflows unified into a structured human-resource management suite.",
    targetCustomer: "Growing businesses, BPOs and multi-location enterprises",
    modules: [
      "Centralized employee profiles and onboarding checklists",
      "Attendance, shift tracking and leave approvals",
      "Payroll workflow preparation and HR reporting",
      "Document repository for employee KYC and policy sign-offs",
      "Department hierarchy, role permissions and manager dashboards",
      "Exportable audit logs and compliance-ready HR summaries",
    ],
    deploymentNotes: [
      "Supports multi-shift India & international operations teams",
      "Configurable leave policies, shift rosters and approval flows",
      "Secure cloud hosting with role-based data governance",
    ],
    ctaLabel: "Request a Demo",
    ctaHref: "/quote#it-quote",
  },
  {
    id: "crm",
    num: "03",
    status: "Demo On Request",
    title: "CRM",
    icon: "fa-solid fa-chart-line",
    image: "/images/ai/case-marketing.jpg",
    summary:
      "Customer information and sales pipeline management to keep leads, accounts and follow-ups organized.",
    targetCustomer: "Sales teams, service agencies and B2B organizations",
    modules: [
      "Lead capture, qualification and pipeline tracking",
      "Customer interaction history and follow-up reminders",
      "Sales dashboards and conversion analytics",
      "Account, contact and opportunity lifecycle management",
      "Task assignment, quote tracking and activity timelines",
      "Email & web-form lead integration with automated routing",
    ],
    deploymentNotes: [
      "Tailorable pipeline stages for B2B, lending or agency sales",
      "Real-time visibility for team leads and leadership",
      "API-ready integration with website forms and ERP suites",
    ],
    ctaLabel: "Request a Demo",
    ctaHref: "/quote#it-quote",
  },
  {
    id: "erp",
    num: "04",
    status: "Demo On Request",
    title: "ERP",
    icon: "fa-solid fa-cubes",
    image: "/images/ai/case-it-saas.jpg",
    summary:
      "Integrated business operations connecting core finance, inventory, procurement and operational departments.",
    targetCustomer: "Mid-sized and scaling operational enterprises",
    modules: [
      "Unified operational workflows across business units",
      "Inventory, billing and financial tracking modules",
      "Role-based access controls and management reporting",
      "Procurement, vendor management and purchase approvals",
      "Multi-branch operational visibility and KPI dashboards",
      "Structured audit trails and exportable accounting summaries",
    ],
    deploymentNotes: [
      "Modular rollout so teams adopt priority workflows first",
      "Integrates seamlessly with CRM, HRMS and external APIs",
      "Engineered for high availability and milestone-led onboarding",
    ],
    ctaLabel: "Request a Demo",
    ctaHref: "/quote#it-quote",
  },
  {
    id: "cms",
    num: "05",
    status: "Demo On Request",
    title: "CMS",
    icon: "fa-solid fa-file-code",
    image: "/images/services/creative-design.jpg",
    summary:
      "Website and digital content management designed for fast publishing, structured SEO and team collaboration.",
    targetCustomer: "Corporate teams, publishers and digital brands",
    modules: [
      "Flexible page, article and media management",
      "Role-based publishing workflows and version control",
      "Headless or web-ready API integrations",
      "Built-in SEO metadata, sitemap and structured content controls",
      "Asset optimization and multi-editor approval pipelines",
      "Fast responsive frontend delivery across desktop & mobile",
    ],
    deploymentNotes: [
      "Empowers marketing & editorial teams without developer bottlenecks",
      "Clean API architecture for web, portal or mobile syndication",
      "Security-hardened administration and granular permissions",
    ],
    ctaLabel: "Request a Demo",
    ctaHref: "/quote#it-quote",
  },
  {
    id: "custom-saas",
    num: "06",
    status: "Custom Built",
    title: "Custom SaaS Platforms",
    icon: "fa-solid fa-wand-magic-sparkles",
    image: "/images/services/cloud-infra.jpg",
    summary:
      "Business-specific software products architected from discovery and UI/UX prototyping to multi-tenant cloud launch.",
    targetCustomer: "Startups, SaaS founders and enterprises modernizing proprietary workflows",
    modules: [
      "Custom product architecture, APIs and multi-tenant design",
      "Subscription, role management and analytics dashboards",
      "Full QA validation, cloud deployment and ongoing maintenance",
      "Interactive UI/UX prototyping and scalable design systems",
      "Third-party payment, authentication and webhook integrations",
      "AWS & Microsoft Azure production hosting with CI/CD pipelines",
    ],
    deploymentNotes: [
      "End-to-end 7-step delivery methodology from MVP to enterprise scale",
      "Backed by Official Microsoft & AWS cloud infrastructure expertise",
      "Milestone-based reporting and strict quality verification",
    ],
    ctaLabel: "Discuss Custom SaaS",
    ctaHref: "/quote#it-quote",
  },
];

export default function ProductsClient() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Scroll-reveal IntersectionObserver
  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".tt-vcard[data-card-id]");
    if (!cards.length) return;
    if (typeof IntersectionObserver === "undefined") {
      const all: Record<string, boolean> = {};
      cards.forEach((c) => {
        if (c.dataset.cardId) all[c.dataset.cardId] = true;
      });
      setRevealedIds(all);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: string[] = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.cardId;
            if (id) newlyVisible.push(id);
            observer.unobserve(entry.target);
          }
        });
        if (newlyVisible.length > 0) {
          setRevealedIds((prev) => {
            const next = { ...prev };
            newlyVisible.forEach((id) => {
              next[id] = true;
            });
            return next;
          });
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Deep-link hash support (#school-management, #hrms, #crm, #erp, #cms, #custom-saas)
  const syncFromHash = useCallback((hash: string) => {
    const id = decodeURIComponent(hash.replace(/^#/, "")).trim();
    if (!id) return;
    const idx = PRODUCTS.findIndex((p) => p.id === id);
    if (idx !== -1) {
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 120;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
        setActiveIdx(idx);
      }, 220);
    }
  }, []);

  useEffect(() => {
    if (window.location.hash && window.location.hash.length > 1) {
      syncFromHash(window.location.hash);
    }
    const onHashChange = () => {
      if (window.location.hash && window.location.hash.length > 1) {
        syncFromHash(window.location.hash);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [syncFromHash]);

  // Body scroll lock & keyboard nav while drawer is open
  useEffect(() => {
    if (activeIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight") setActiveIdx((prev) => (prev === null ? 0 : (prev + 1) % PRODUCTS.length));
      if (e.key === "ArrowLeft")
        setActiveIdx((prev) => (prev === null ? 0 : (prev - 1 + PRODUCTS.length) % PRODUCTS.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIdx]);

  const activeProduct = activeIdx !== null ? PRODUCTS[activeIdx] || null : null;

  return (
    <>
      <section className="section-padding tt-section-main">
        <div className="container">
          <div className="tt-explorer-header mb-5">
            <div className="tt-explorer-header-left">
              <div className="tt-explorer-eyebrow">
                <span className="tt-explorer-eyebrow-line" />
                <span>SaaS &amp; Enterprise Platforms</span>
              </div>
              <h2 className="tt-explorer-headline">
                Technology Products for Smarter Business Management
              </h2>
              <p className="tt-explorer-intro">
                Smart business products designed to simplify operations. Click any platform below to
                inspect included modules and request a guided walkthrough in a dedicated sample
                environment.
              </p>
            </div>
            <div className="tt-explorer-stats">
              <span className="tt-explorer-stat">6 Enterprise Platforms</span>
              <span className="tt-explorer-stat">
                <span className="tt-explorer-stat-dot" aria-hidden="true">·</span>
                Cloud-Ready Architecture
              </span>
              <span className="tt-explorer-stat">
                <span className="tt-explorer-stat-dot" aria-hidden="true">·</span>
                Live Demo On Request
              </span>
            </div>
          </div>

          <div className="tt-visual-grid">
            {PRODUCTS.map((product, idx) => {
              const isRevealed = !!revealedIds[product.id];
              const staggerMs = (idx % 3) * 85;
              const previews = product.modules.slice(0, 3);
              const extraCount = Math.max(0, product.modules.length - previews.length);

              return (
                <article
                  key={product.id}
                  id={product.id}
                  data-card-id={product.id}
                  role="button"
                  tabIndex={0}
                  className={`tt-vcard tt-anchor-target${isRevealed ? " is-visible" : ""}`}
                  style={{ transitionDelay: isRevealed ? `${staggerMs}ms` : "0ms" }}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIdx(idx);
                    }
                  }}
                >
                  <div className="tt-vcard-media">
                    <img src={product.image} alt={product.title} loading="lazy" />
                    <div className="tt-vcard-scrim" />
                    <div className="tt-vcard-media-top">
                      <span className="tt-vcard-code">PLATFORM {product.num}</span>
                      <span className="tt-vcard-icon">
                        <i className={product.icon} />
                      </span>
                    </div>
                    <div className="tt-vcard-wf-tag">
                      <i className="fa-solid fa-wand-magic-sparkles" />
                      <span>{product.status}</span>
                    </div>
                  </div>

                  <div className="tt-vcard-body">
                    <h3 className="tt-vcard-title">{product.title}</h3>
                    <p className="tt-vcard-summary">{product.summary}</p>

                    <ul className="tt-vcard-highlights">
                      {previews.map((m) => (
                        <li key={m}>
                          <i className="fa-solid fa-check" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="tt-vcard-footer">
                      <span className="tt-vcard-cta">
                        <span>Explore Modules &amp; Demo</span>
                        <i className="fa-solid fa-arrow-right" />
                      </span>
                      {extraCount > 0 && <span className="tt-vcard-more">+{extraCount} more</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Silky Slide-Over Product Modules & Demo Drawer */}
      {activeProduct && (
        <div
          className="tt-drawer-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activeProduct.title}
          onClick={() => setActiveIdx(null)}
        >
          <div
            className="tt-drawer-panel"
            key={activeProduct.id}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tt-drawer-hero">
              <img src={activeProduct.image} alt={activeProduct.title} />
              <div className="tt-drawer-hero-scrim" />
              <button
                type="button"
                className="tt-drawer-close"
                aria-label="Close product details"
                onClick={() => setActiveIdx(null)}
              >
                <i className="fa-solid fa-times" />
              </button>
              <div className="tt-drawer-hero-content">
                <div className="tt-drawer-kicker">
                  <i className={`${activeProduct.icon} me-2`} />
                  Platform {activeProduct.num} &nbsp;·&nbsp; {activeProduct.status}
                </div>
                <h3 className="tt-drawer-title">{activeProduct.title}</h3>
              </div>
            </div>

            <div className="tt-drawer-body">
              <p className="tt-drawer-summary">{activeProduct.summary}</p>

              <div className="tt-stage-callout mb-4">
                <strong>Ideal For:</strong> {activeProduct.targetCustomer}
              </div>

              <div className="tt-cap-block">
                <div className="tt-cap-block-title">Included Modules &amp; Capabilities</div>
                <div className="tt-cap-grid">
                  {activeProduct.modules.map((mod) => (
                    <div key={mod} className="tt-cap-tile">
                      <span className="tt-cap-check">
                        <i className="fa-solid fa-check" />
                      </span>
                      <span>{mod}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tt-workflow-panel">
                <div className="tt-cap-block-title">
                  <i className="fa-solid fa-shield-check me-2" />
                  Deployment &amp; Walkthrough Highlights
                </div>
                <ul className="tt-subgroup-list">
                  {activeProduct.deploymentNotes.map((dn) => (
                    <li key={dn}>
                      <i className="fa-solid fa-check" />
                      <span>{dn}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="tt-drawer-footer">
              <button
                type="button"
                className="tt-drawer-nav"
                onClick={() =>
                  setActiveIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + PRODUCTS.length) % PRODUCTS.length
                  )
                }
              >
                <i className="fa-solid fa-arrow-left" />
                <span>Prev</span>
              </button>

              <Link
                href={activeProduct.ctaHref}
                className="tt-stage-cta"
                onClick={() => setActiveIdx(null)}
              >
                <span>{activeProduct.ctaLabel}</span>
                <i className="fa-solid fa-arrow-right" />
              </Link>

              <button
                type="button"
                className="tt-drawer-nav"
                onClick={() =>
                  setActiveIdx((prev) => (prev === null ? 0 : (prev + 1) % PRODUCTS.length))
                }
              >
                <span>Next</span>
                <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Walkthrough CTA */}
      <section className="section-padding tt-section-alt">
        <div className="container">
          <div className="tt-promise-box wow fadeInUp" data-wow-delay=".2s">
            <span className="tt-badge mb-3">Product Walkthroughs &amp; Contact</span>
            <h3>Schedule a Live Product Demonstration</h3>
            <p className="mb-4">
              All demonstrations use dedicated sample environments to protect client privacy.
              Contact our product team at{" "}
              <a
                href="mailto:contact@globaltrustitec.com"
                className="text-white text-decoration-underline"
              >
                contact@globaltrustitec.com
              </a>{" "}
              or request a tailored demo to review current release availability and customization
              options.
            </p>
            <Link href="/quote#it-quote" className="theme-btn-main">
              <span className="theme-btn-arrow-left">
                <i className="far fa-long-arrow-right" />
              </span>
              <span className="theme-btn">Request a Product Demo</span>
              <span className="theme-btn-arrow-right">
                <i className="far fa-long-arrow-right" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
