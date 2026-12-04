"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { subscribeLenisScroll } from "@/lib/lenisBus";
import { useSiteMedia } from "./SiteMediaProvider";

interface ShowcaseItem {
  id: string;
  tag: string;
  featured?: boolean;
  title: string;
  subtitle: string;
  metric: string;
  image: string;
  mediaSlot?: string;
  href: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "mortgage-ops",
    tag: "Featured",
    featured: true,
    title: "US Mortgage End-to-End Operations",
    subtitle: "Origination, Processing, Closing & Audits",
    metric: "99.9% QC Accuracy",
    image: "/images/ai/case-mortgage.jpg",
    mediaSlot: "case_mortgage",
    href: "/services#mortgage",
  },
  {
    id: "title-search",
    tag: "Title & Settlement",
    title: "Title Search & Curative Intelligence",
    subtitle: "Chain-of-Title, Lien Checks & Curative Resolution",
    metric: "Strict TAT Delivery",
    image: "/images/services/title-search.jpg",
    href: "/services#title-search",
  },
  {
    id: "ai-llm",
    tag: "AI & LLM Data",
    featured: true,
    title: "Multimodal AI & LLM Data Pipelines",
    subtitle: "Text, Image, Video Annotation & Human-in-the-Loop QA",
    metric: "Enterprise Dataset QA",
    image: "/images/ai/case-ai-llm.jpg",
    mediaSlot: "case_ai_llm",
    href: "/services#ai-llm",
  },
  {
    id: "it-saas",
    tag: "IT & SaaS",
    title: "Custom Enterprise Software & SaaS",
    subtitle: "HRMS, CRM, ERP, CMS & Workflow Automation",
    metric: "6 Ready SaaS Platforms",
    image: "/images/ai/case-it-saas.jpg",
    mediaSlot: "case_it_saas",
    href: "/products",
  },
  {
    id: "cloud-arch",
    tag: "AWS & Azure Partner",
    title: "Official Microsoft & AWS Cloud Scaling",
    subtitle: "Zero-Trust Security, Migration & DevOps CI/CD",
    metric: "Official Cloud Partner",
    image: "/images/services/cloud-infra.jpg",
    href: "/services#cloud-services",
  },
  {
    id: "global-support",
    tag: "Global Delivery",
    title: "24/7 Voice, Chat & Digital Growth",
    subtitle: "Cross-Time-Zone Support, SEO & Brand Creative",
    metric: "India & USA Coverage",
    image: "/images/ai/case-support.jpg",
    mediaSlot: "case_support",
    href: "/case-studies",
  },
];

export default function LenisShowcaseTrack() {
  const { byKey } = useSiteMedia();
  const wrapRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!wrap || !track || !viewport) return;

    // Cache layout metrics ONLY on mount/resize — ZERO getBoundingClientRect() during scroll!
    let isDesktop = window.innerWidth >= 992;
    let wrapTop = 0;
    let scrollable = 1;
    let maxTranslate = 0;
    let lastIndex = -1;

    const measure = () => {
      isDesktop = window.innerWidth >= 992;
      const rect = wrap.getBoundingClientRect();
      wrapTop = rect.top + window.scrollY;
      scrollable = Math.max(1, wrap.offsetHeight - window.innerHeight);
      maxTranslate = Math.max(0, track.scrollWidth - viewport.clientWidth + 64);
      if (!isDesktop) {
        track.style.transform = "";
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    ro.observe(track);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("load", measure, { passive: true });
    const settleTimer = window.setTimeout(measure, 400);

    const unsubscribe = subscribeLenisScroll(({ scroll }) => {
      if (!isDesktop) return;

      const raw = Math.min(1, Math.max(0, (scroll - wrapTop) / scrollable));
      const tx = -raw * maxTranslate;

      // Pure undistorted horizontal glide (eliminates choppy velocity skewX jitter on cards)
      track.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, raw).toFixed(4)})`;
      }

      const idx = Math.min(SHOWCASE_ITEMS.length - 1, Math.floor(raw * SHOWCASE_ITEMS.length));
      if (idx !== lastIndex && counterRef.current) {
        lastIndex = idx;
        counterRef.current.textContent = `0${idx + 1}`;
      }
    });

    return () => {
      unsubscribe();
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
      window.clearTimeout(settleTimer);
    };
  }, []);

  return (
    <section
      ref={wrapRef}
      className="tt-lenis-showcase-wrap"
      id="delivery-showcase"
      aria-label="TrustITec Delivery Showcase"
    >
      <div className="tt-lenis-showcase-sticky">
        <div className="tt-lenis-showcase-progress" aria-hidden="true">
          <div
            ref={progressFillRef}
            className="tt-lenis-showcase-progress-fill"
            style={{ transform: "scaleX(0.04)" }}
          />
        </div>

        <div className="container tt-lenis-showcase-head">
          <div>
            <div className="tt-lenis-showcase-eyebrow">
              <i className="fa-solid fa-star" aria-hidden="true" />
              <span>Proven Global Delivery</span>
            </div>
            <h2 className="tt-lenis-showcase-title">
              TrustITec Runs <span>Enterprise Operations</span>
            </h2>
          </div>

          <div className="tt-lenis-showcase-meta">
            <span className="tt-lenis-showcase-counter">
              <strong ref={counterRef}>01</strong> / 0{SHOWCASE_ITEMS.length}
            </span>
            <Link href="/case-studies" className="tt-lenis-showcase-all">
              <span>Explore Case Studies</span>
              <i className="fa-regular fa-arrow-up-right" />
            </Link>
          </div>
        </div>

        <div ref={viewportRef} className="tt-lenis-showcase-viewport">
          <div ref={trackRef} className="tt-lenis-showcase-track">
            {SHOWCASE_ITEMS.map((item) => {
              const imgSrc = (item.mediaSlot && byKey[item.mediaSlot]) || item.image;
              return (
                <Link key={item.id} href={item.href} className="tt-lenis-card">
                  <div className="tt-lenis-card-media">
                    <img src={imgSrc} alt={item.title} loading="lazy" decoding="async" />
                    <div className="tt-lenis-card-scrim" />
                    <span
                      className={`tt-lenis-card-tag${item.featured ? " is-featured" : ""}`}
                    >
                      {item.tag}
                    </span>
                    <span className="tt-lenis-card-arrow" aria-hidden="true">
                      <i className="fa-regular fa-arrow-up-right" />
                    </span>
                  </div>
                  <div className="tt-lenis-card-info">
                    <div className="tt-lenis-card-top">
                      <h3>{item.title}</h3>
                      <span className="tt-lenis-card-metric">{item.metric}</span>
                    </div>
                    <p>{item.subtitle}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="container tt-lenis-showcase-hint d-none d-lg-flex">
          <span className="tt-lenis-hint-line" aria-hidden="true" />
          <span>Scroll vertically to glide across TrustITec delivery verticals</span>
        </div>
      </div>
    </section>
  );
}
