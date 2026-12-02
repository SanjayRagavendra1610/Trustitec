"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MORTGAGE_CLIENTS,
  SERVICE_PILLARS,
  SOFTWARE_PROCESS_STEPS,
  ServiceItem,
  ServicePillar,
} from "@/content/servicesData";
import HtmlContent from "./HtmlContent";

type PillarKey = "all" | "mortgage" | "it" | "supporting";

interface ServicesHubProps {
  standardsHtml: string;
}

interface ActiveDrawerState {
  pillar: ServicePillar;
  item: ServiceItem;
  index: number;
}

const TABS: Array<{ key: PillarKey; num?: string; label: string }> = [
  { key: "all", label: "All Services" },
  { key: "mortgage", num: "01", label: "USA Mortgage Operations" },
  { key: "it", num: "02", label: "IT, Cloud & AI Solutions" },
  { key: "supporting", num: "03", label: "Digital, Creative & BPO Support" },
];

function getHighlights(item: ServiceItem): { previews: string[]; extraCount: number } {
  let pool: string[] = [];
  if (item.capabilities?.length) {
    pool = item.capabilities;
  } else if (item.groups?.length) {
    pool = item.groups.flatMap((g) => g.items);
  } else if (item.table?.rows.length) {
    pool = item.table.rows.map((r) => r.area);
  }
  const previews = pool.slice(0, 3);
  return { previews, extraCount: Math.max(0, pool.length - previews.length) };
}

export default function ServicesHub({ standardsHtml }: ServicesHubProps) {
  const [activeTab, setActiveTab] = useState<PillarKey>("all");
  const [drawer, setDrawer] = useState<ActiveDrawerState | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const hubTopRef = useRef<HTMLDivElement | null>(null);

  const anchorIndex = useMemo(() => {
    const map: Record<string, { pillar: ServicePillar; item?: ServiceItem; idx?: number }> = {};
    for (const pillar of SERVICE_PILLARS) {
      map[pillar.key] = { pillar };
      if (pillar.key === "it") map["it-services"] = { pillar };
      pillar.items.forEach((item, idx) => {
        map[item.id] = { pillar, item, idx };
      });
    }
    return map;
  }, []);

  // Scroll-reveal IntersectionObserver for smooth staggered card entrances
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
  }, [activeTab]);

  // Body scroll lock & Escape handler while detail drawer is open
  useEffect(() => {
    if (!drawer) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(null);
      if (e.key === "ArrowRight") {
        const nextIdx = (drawer.index + 1) % drawer.pillar.items.length;
        setDrawer({ pillar: drawer.pillar, item: drawer.pillar.items[nextIdx], index: nextIdx });
      }
      if (e.key === "ArrowLeft") {
        const prevIdx =
          (drawer.index - 1 + drawer.pillar.items.length) % drawer.pillar.items.length;
        setDrawer({ pillar: drawer.pillar, item: drawer.pillar.items[prevIdx], index: prevIdx });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawer]);

  const scrollToElementId = useCallback((elId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(elId);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 150;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
      try {
        window.ScrollTrigger?.refresh();
      } catch {}
    }, 90);
  }, []);

  const syncFromHash = useCallback(
    (hashStr: string) => {
      const targetId = decodeURIComponent(hashStr.replace(/^#/, "")).trim();
      if (!targetId) return;
      const match = anchorIndex[targetId];
      if (!match) return;
      setActiveTab((prev) =>
        prev === "all" || prev === match.pillar.key ? prev : match.pillar.key
      );
      scrollToElementId(match.item ? match.item.id : match.pillar.key);
      if (match.item && match.idx !== undefined) {
        window.setTimeout(() => {
          setDrawer({ pillar: match.pillar, item: match.item!, index: match.idx! });
        }, 320);
      }
    },
    [anchorIndex, scrollToElementId]
  );

  useEffect(() => {
    if (window.location.hash && window.location.hash.length > 1) {
      syncFromHash(window.location.hash);
    }

    const onHashChange = () => {
      if (window.location.hash && window.location.hash.length > 1) {
        syncFromHash(window.location.hash);
      }
    };

    const onLinkClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href.includes("#")) return;
      const [pathPart, hashPart] = href.split("#");
      if (!hashPart) return;
      if (pathPart === "" || pathPart === "/services") {
        const match = anchorIndex[hashPart];
        if (match) {
          setActiveTab((prev) =>
            prev === "all" || prev === match.pillar.key ? prev : match.pillar.key
          );
          scrollToElementId(match.item ? match.item.id : match.pillar.key);
          if (match.item && match.idx !== undefined) {
            setDrawer({ pillar: match.pillar, item: match.item, index: match.idx });
          }
        }
      }
    };

    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onLinkClick);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onLinkClick);
    };
  }, [anchorIndex, syncFromHash, scrollToElementId]);

  const handleSelectTab = (tab: PillarKey) => {
    setActiveTab(tab);
    if (hubTopRef.current) {
      const rect = hubTopRef.current.getBoundingClientRect();
      if (rect.top < 70 || rect.top > 240) {
        const top = rect.top + window.scrollY - 88;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        try {
          window.ScrollTrigger?.refresh();
        } catch {}
      }, 60);
    });
  };

  const openDrawer = (pillar: ServicePillar, item: ServiceItem, index: number) => {
    setDrawer({ pillar, item, index });
  };

  const stepDrawer = (dir: -1 | 1) => {
    if (!drawer) return;
    const len = drawer.pillar.items.length;
    const nextIdx = (drawer.index + dir + len) % len;
    setDrawer({ pillar: drawer.pillar, item: drawer.pillar.items[nextIdx], index: nextIdx });
  };

  return (
    <div ref={hubTopRef} id="services-hub">
      {/* Sticky Unified Service Category Switcher */}
      <div className="tt-services-nav-bar" role="tablist" aria-label="Service categories">
        <div className="container">
          <div className="tt-services-nav-inner">
            <div className="tt-services-tabs">
              {TABS.map((t) => {
                const isActive = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`tt-services-tab${isActive ? " active" : ""}`}
                    onClick={() => handleSelectTab(t.key)}
                  >
                    {t.num && <span className="tt-services-tab-num">{t.num}</span>}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="tt-services-nav-actions">
              <Link href="/products" className="tt-services-quick-link">
                SaaS Products <i className="fa-regular fa-arrow-up-right ms-1" />
              </Link>
              <Link href="/quote" className="tt-services-quick-cta">
                Request a Quote <i className="far fa-long-arrow-right ms-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Visual Image Bento Grids for All 3 Pillars */}
      {SERVICE_PILLARS.map((pillar, pillarIdx) => {
        const isVisible = activeTab === "all" || activeTab === pillar.key;

        return (
          <section
            key={pillar.key}
            id={pillar.key}
            className={`tt-vshowcase-section tt-anchor-target ${
              pillarIdx % 2 === 0 ? "tt-section-main" : "tt-section-alt"
            }${isVisible ? "" : " tt-pillar-hidden"}`}
          >
            <div className="container">
              {/* Pillar Header */}
              <div className="tt-explorer-header">
                <div className="tt-explorer-header-left">
                  <div className="tt-explorer-eyebrow">
                    <span className="tt-explorer-eyebrow-line" />
                    <span>{pillar.verticalLabel}</span>
                  </div>
                  <h2 className="tt-explorer-headline">{pillar.headline}</h2>
                  <p className="tt-explorer-intro">{pillar.intro}</p>
                </div>
                <div className="tt-explorer-stats">
                  {pillar.stats.map((st, idx) => (
                    <span key={st} className="tt-explorer-stat">
                      {idx > 0 && (
                        <span className="tt-explorer-stat-dot" aria-hidden="true">
                          ·
                        </span>
                      )}
                      {st}
                    </span>
                  ))}
                </div>
              </div>

              {/* 3-Column Animated Visual Image Cards Grid */}
              <div className="tt-visual-grid">
                {pillar.items.map((item, idx) => {
                  const { previews, extraCount } = getHighlights(item);
                  const isRevealed = !!revealedIds[item.id];
                  const staggerMs = (idx % 3) * 85;

                  return (
                    <article
                      key={item.id}
                      id={item.id}
                      data-card-id={item.id}
                      role="button"
                      tabIndex={0}
                      className={`tt-vcard tt-anchor-target${isRevealed ? " is-visible" : ""}`}
                      style={{ transitionDelay: isRevealed ? `${staggerMs}ms` : "0ms" }}
                      onClick={() => openDrawer(pillar, item, idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openDrawer(pillar, item, idx);
                        }
                      }}
                    >
                      {/* Visual Image Header with Ken-Burns Hover Zoom & Sheen */}
                      <div className="tt-vcard-media">
                        <img src={item.image} alt={item.title} loading="lazy" />
                        <div className="tt-vcard-scrim" />
                        <div className="tt-vcard-media-top">
                          <span className="tt-vcard-code">{item.code}</span>
                          <span className="tt-vcard-icon">
                            <i className={item.icon} />
                          </span>
                        </div>
                        {item.workflow && (
                          <div className="tt-vcard-wf-tag">
                            <i className="fa-solid fa-diagram-project" />
                            <span>{item.workflow.length}-Step Workflow</span>
                          </div>
                        )}
                      </div>

                      {/* Compact Card Body */}
                      <div className="tt-vcard-body">
                        <h3 className="tt-vcard-title">{item.title}</h3>
                        <p className="tt-vcard-summary">{item.summary}</p>

                        <ul className="tt-vcard-highlights">
                          {previews.map((p) => (
                            <li key={p}>
                              <i className="fa-solid fa-check" />
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="tt-vcard-footer">
                          <span className="tt-vcard-cta">
                            <span>Explore Full Scope</span>
                            <i className="fa-solid fa-arrow-right" />
                          </span>
                          {extraCount > 0 && (
                            <span className="tt-vcard-more">+{extraCount} more</span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Compact Supplemental Strip Below Mortgage Pillar: Clients We Support */}
              {pillar.key === "mortgage" && (
                <div className="tt-pillar-strip">
                  <div className="tt-pillar-strip-head">
                    <div>
                      <div className="tt-stage-kicker">Who We Serve</div>
                      <h4 className="mb-0">Mortgage Clients We Support</h4>
                    </div>
                    <Link href="/quote#mortgage-quote" className="tt-stage-cta">
                      <span>Discuss Your Mortgage Process</span>
                      <i className="fa-solid fa-arrow-right" />
                    </Link>
                  </div>
                  <div className="tt-clients-mini-grid">
                    {MORTGAGE_CLIENTS.map((client) => (
                      <div key={client} className="tt-clients-mini-item">
                        <i className="fa-solid fa-check" />
                        <span>{client}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Compact Supplemental Strip Below IT Pillar: 7-Step Delivery Methodology */}
              {pillar.key === "it" && (
                <div className="tt-pillar-strip">
                  <div className="tt-pillar-strip-head">
                    <div>
                      <div className="tt-stage-kicker">Delivery Methodology</div>
                      <h4 className="mb-0">7-Step Software Development Process</h4>
                    </div>
                    <Link href="/quote#it-quote" className="tt-stage-cta">
                      <span>Build Your Next Digital Solution</span>
                      <i className="fa-solid fa-arrow-right" />
                    </Link>
                  </div>
                  <div className="tt-process-strip">
                    {SOFTWARE_PROCESS_STEPS.map((st) => (
                      <div key={st.num} className="tt-process-step">
                        <span className="tt-process-num">{st.num}</span>
                        <h5>{st.title}</h5>
                        <p>{st.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* Silky Animated Slide-Over Detail Drawer */}
      {drawer && (
        <div
          className="tt-drawer-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={drawer.item.title}
          onClick={() => setDrawer(null)}
        >
          <div
            className="tt-drawer-panel"
            key={drawer.item.id}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Visual Banner Top */}
            <div className="tt-drawer-hero">
              <img src={drawer.item.image} alt={drawer.item.title} />
              <div className="tt-drawer-hero-scrim" />
              <button
                type="button"
                className="tt-drawer-close"
                aria-label="Close service details"
                onClick={() => setDrawer(null)}
              >
                <i className="fa-solid fa-times" />
              </button>
              <div className="tt-drawer-hero-content">
                <div className="tt-drawer-kicker">
                  <i className={`${drawer.item.icon} me-2`} />
                  Service {drawer.item.code} &nbsp;·&nbsp; {drawer.pillar.tabLabel}
                </div>
                <h3 className="tt-drawer-title">{drawer.item.title}</h3>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="tt-drawer-body">
              <p className="tt-drawer-summary">{drawer.item.summary}</p>

              {/* 2-Column Capabilities Grid */}
              {drawer.item.capabilities && drawer.item.capabilities.length > 0 && (
                <div className="tt-cap-block">
                  <div className="tt-cap-block-title">Core Scope &amp; Capabilities</div>
                  <div className="tt-cap-grid">
                    {drawer.item.capabilities.map((cap) => (
                      <div key={cap} className="tt-cap-tile">
                        <span className="tt-cap-check">
                          <i className="fa-solid fa-check" />
                        </span>
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-Groups (Title Search/Exam, Settlement A-D, Inspections) */}
              {drawer.item.groups && drawer.item.groups.length > 0 && (
                <div className="tt-subgroup-grid">
                  {drawer.item.groups.map((grp) => (
                    <div key={grp.title} className="tt-subgroup-card">
                      <h4 className="tt-subgroup-title">{grp.title}</h4>
                      <ul className="tt-subgroup-list">
                        {grp.items.map((gi) => (
                          <li key={gi}>
                            <i className="fa-solid fa-check" />
                            <span>{gi}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* Audit Table */}
              {drawer.item.table && (
                <div className="tt-explorer-table-wrap">
                  <table className="tt-explorer-table">
                    <thead>
                      <tr>
                        <th>{drawer.item.table.col1}</th>
                        <th>{drawer.item.table.col2}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drawer.item.table.rows.map((r) => (
                        <tr key={r.area}>
                          <td className="tt-table-area">{r.area}</td>
                          <td>{r.review}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Visual Horizontal Workflow Pipeline */}
              {drawer.item.workflow && drawer.item.workflow.length > 0 && (
                <div className="tt-workflow-panel">
                  <div className="tt-cap-block-title">
                    <i className="fa-solid fa-diagram-project me-2" />
                    Structured Execution Workflow
                  </div>
                  <div className="tt-workflow-pipeline">
                    {drawer.item.workflow.map((step, sIdx) => (
                      <div key={step} className="tt-wf-node">
                        <span className="tt-wf-step-num">
                          {String(sIdx + 1).padStart(2, "0")}
                        </span>
                        <span className="tt-wf-step-text">{step}</span>
                        {sIdx < drawer.item.workflow!.length - 1 && (
                          <i className="fa-solid fa-arrow-right tt-wf-arrow" aria-hidden="true" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {drawer.item.deliverables && (
                <div className="tt-stage-callout">
                  <strong>Deliverables:</strong> {drawer.item.deliverables}
                </div>
              )}

              {drawer.item.note && (
                <div className="tt-stage-note">
                  <i className="fa-solid fa-shield-check me-2" />
                  <span>{drawer.item.note}</span>
                </div>
              )}
            </div>

            {/* Sticky Bottom Bar */}
            <div className="tt-drawer-footer">
              <button
                type="button"
                className="tt-drawer-nav"
                onClick={() => stepDrawer(-1)}
                title="Previous service"
              >
                <i className="fa-solid fa-arrow-left" />
                <span>Prev</span>
              </button>

              <Link
                href={drawer.item.quoteHref}
                className="tt-stage-cta"
                onClick={() => setDrawer(null)}
              >
                <span>Request Quote for {drawer.item.shortLabel}</span>
                <i className="fa-solid fa-arrow-right" />
              </Link>

              <button
                type="button"
                className="tt-drawer-nav"
                onClick={() => stepDrawer(1)}
                title="Next service"
              >
                <span>Next</span>
                <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Service Standards, Marquee & Engagement Models */}
      <HtmlContent html={standardsHtml} />
    </div>
  );
}
