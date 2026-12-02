"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { InsightArticle } from "@/lib/db";

const CATEGORIES = [
  { key: "all", label: "All Topics" },
  { key: "mortgage", label: "US Mortgage Industry" },
  { key: "title", label: "Title & Settlement Operations" },
  { key: "closing", label: "Pre-Closing and Post-Closing" },
  { key: "preservation", label: "Property Preservation" },
  { key: "software", label: "Software Development" },
  { key: "cloud", label: "Cloud & Technology" },
  { key: "ai", label: "Artificial Intelligence" },
  { key: "llm", label: "LLM Data Preparation" },
  { key: "marketing", label: "Digital Marketing" },
  { key: "news", label: "Company News" },
];

function getArticleVisual(slug: string): { image: string; icon: string } {
  const s = slug.toLowerCase();
  if (s.includes("preservation")) {
    return { image: "/images/services/property-preservation.jpg", icon: "fa-solid fa-house" };
  }
  if (s.includes("title")) {
    return { image: "/images/services/title-search.jpg", icon: "fa-solid fa-magnifying-glass" };
  }
  if (s.includes("closing")) {
    return { image: "/images/ai/services-quality.jpg", icon: "fa-solid fa-shield-check" };
  }
  if (s.includes("mortgage")) {
    return { image: "/images/ai/case-mortgage.jpg", icon: "fa-solid fa-landmark" };
  }
  if (s.includes("ai") || s.includes("llm")) {
    return { image: "/images/ai/case-ai-llm.jpg", icon: "fa-solid fa-microchip" };
  }
  if (s.includes("cloud")) {
    return { image: "/images/services/cloud-infra.jpg", icon: "fa-solid fa-cloud" };
  }
  if (s.includes("software")) {
    return { image: "/images/ai/case-it-saas.jpg", icon: "fa-solid fa-code" };
  }
  if (s.includes("marketing")) {
    return { image: "/images/ai/case-marketing.jpg", icon: "fa-solid fa-bullhorn" };
  }
  return { image: "/images/trustitec-about.jpg", icon: "fa-solid fa-book-open" };
}

function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(6, Math.round(words / 14) + 1));
}

export default function InsightsClient({ articles }: { articles: InsightArticle[] }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Only display categories that actually have matching published articles
  const availableCategories = useMemo(() => {
    return CATEGORIES.filter((cat) => {
      if (cat.key === "all") return true;
      return articles.some((a) =>
        a.category_slug
          .toLowerCase()
          .split(/\s+/)
          .includes(cat.key.toLowerCase())
      );
    });
  }, [articles]);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return articles;
    return articles.filter((a) =>
      a.category_slug
        .toLowerCase()
        .split(/\s+/)
        .includes(activeFilter.toLowerCase())
    );
  }, [articles, activeFilter]);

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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activeFilter, filtered.length]);

  return (
    <section className="section-padding tt-section-main">
      <div className="container">
        <div className="tt-explorer-header mb-4">
          <div className="tt-explorer-header-left">
            <div className="tt-explorer-eyebrow">
              <span className="tt-explorer-eyebrow-line" />
              <span>Knowledge Hub</span>
            </div>
            <h2 className="tt-explorer-headline">
              Mortgage, Technology, AI &amp; Digital Insights
            </h2>
            <p className="tt-explorer-intro">
              Practical perspectives from our US mortgage operations, software engineering and AI
              data teams.
            </p>
          </div>
          <div className="tt-explorer-stats">
            <span className="tt-explorer-stat">{articles.length} Published Guides</span>
            <span className="tt-explorer-stat">
              <span className="tt-explorer-stat-dot" aria-hidden="true">·</span>
              {Math.max(1, availableCategories.length - 1)} Topic Areas
            </span>
          </div>
        </div>

        {/* Smart Filter Bar — Only shows populated categories */}
        <div className="tt-pill-list mb-5" id="insightFilters">
          {availableCategories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={`tt-pill${activeFilter === cat.key ? " active" : ""}`}
              onClick={() => setActiveFilter(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="tt-visual-grid" id="insightGrid">
          {filtered.map((article, idx) => {
            const cardId = `insight-${article.id}`;
            const isRevealed = !!revealedIds[cardId];
            const staggerMs = (idx % 3) * 80;
            const visual = getArticleVisual(article.category_slug);
            const mins = estimateReadMinutes(article.summary);

            return (
              <Link
                key={article.id}
                href={article.cta_href || "/services"}
                data-card-id={cardId}
                className={`tt-vcard tt-insight-vcard${isRevealed ? " is-visible" : ""}`}
                style={{ transitionDelay: isRevealed ? `${staggerMs}ms` : "0ms" }}
              >
                <div className="tt-vcard-media">
                  <img src={visual.image} alt={article.title} loading="lazy" />
                  <div className="tt-vcard-scrim" />
                  <div className="tt-vcard-media-top">
                    <span className="tt-vcard-code">
                      {String(idx + 1).padStart(2, "0")} · {article.category}
                    </span>
                    <span className="tt-vcard-icon">
                      <i className={visual.icon} />
                    </span>
                  </div>
                  <div className="tt-vcard-wf-tag">
                    <i className="fa-solid fa-clock" />
                    <span>{mins} min read</span>
                  </div>
                </div>

                <div className="tt-vcard-body">
                  <h3 className="tt-vcard-title">{article.title}</h3>
                  <p className="tt-insight-summary">{article.summary}</p>
                  <div className="tt-vcard-footer">
                    <span className="tt-vcard-cta">
                      <span>{article.cta_label || "Read Insight"}</span>
                      <i className="fa-solid fa-arrow-right" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
