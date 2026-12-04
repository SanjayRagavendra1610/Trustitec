"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { subscribeLenisScroll } from "@/lib/lenisBus";
import LenisShowcaseTrack from "./LenisShowcaseTrack";

interface WhyPillar {
  title: string;
  body: string;
}

const WHY_PILLARS: WhyPillar[] = [
  {
    title: "99.9% QUALITY COMMITMENT",
    body: "Structured multi-level quality control checkpoints, documented SOP compliance, and audit-ready accuracy across every US mortgage loan file and enterprise software sprint.",
  },
  {
    title: "STRICT TAT ADHERENCE",
    body: "Disciplined cross-time-zone turnaround schedules bridging India delivery centers and US business hours so lenders, title companies, and global teams never miss closing or release deadlines.",
  },
  {
    title: "ONE INTEGRATED ECOSYSTEM",
    body: "Unite USA Mortgage Operations, Custom Software & Official AWS/Microsoft Azure Cloud, AI & LLM Data Pipelines, SaaS Platforms, and 24/7 Support under one accountable partner.",
  },
  {
    title: "BUILT TO SCALE SEAMLESSLY",
    body: "Flexible dedicated teams, hybrid delivery models, and proven operational playbooks across Perundurai HQ, Coimbatore, Chennai, Jacksonville FL, and Dover DE.",
  },
];

interface DeckCard {
  num: string;
  title: string;
  subtitle: string;
  href: string;
}

const DECK_CARDS: DeckCard[] = [
  {
    num: "01",
    title: "USA END-TO-END MORTGAGE OPS",
    subtitle: "Origination, processing, title search, pre/post-closing audits & property preservation.",
    href: "/services#mortgage",
  },
  {
    num: "02",
    title: "CUSTOM SOFTWARE & IT ENGINEERING",
    subtitle: "Full-stack web, mobile apps, API integrations, QA testing & enterprise modernization.",
    href: "/services#it",
  },
  {
    num: "03",
    title: "OFFICIAL AWS & AZURE CLOUD",
    subtitle: "Zero-trust cloud migration, Microsoft 365, DevOps CI/CD & scalable infrastructure.",
    href: "/services#cloud-services",
  },
  {
    num: "04",
    title: "AI ANNOTATION & LLM DATA",
    subtitle: "Multimodal text, image, video & audio labeling with human-in-the-loop quality review.",
    href: "/services#ai-llm",
  },
  {
    num: "05",
    title: "ENTERPRISE SAAS PLATFORMS",
    subtitle: "Ready-to-deploy HRMS, CRM, ERP, CMS, School Management & Custom SaaS products.",
    href: "/products",
  },
  {
    num: "06",
    title: "DIGITAL GROWTH & CREATIVE STUDIO",
    subtitle: "SEO, Google & Meta Ads, brand identity, corporate video production & motion graphics.",
    href: "/services#digital-marketing",
  },
  {
    num: "07",
    title: "24/7 VOICE, CHAT & LANGUAGE OPS",
    subtitle: "Round-the-clock customer support, transcription, translation & global client desks.",
    href: "/services#voice-chat",
  },
];

interface FlowerKeyframe {
  at: number; // document scrollY milestone
  x: number; // vw
  y: number; // vh
  rotZ: number; // deg (graceful botanical sway, never jarring)
  rotY: number; // subtle deg (<= 6deg so 2D studio render never looks like flat cardboard)
  scale: number;
  op: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function smootherstep(t: number): number {
  const c = clamp01(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Guaranteed C1-continuous spline sampling across monotonic scroll milestones.
 * Eliminates 100% of snapping, teleporting, or abrupt boundary jumps between sections.
 */
function sampleFlowerTrack(scroll: number, frames: FlowerKeyframe[]) {
  if (scroll <= frames[0].at) return frames[0];
  const last = frames[frames.length - 1];
  if (scroll >= last.at) return last;

  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (scroll >= a.at && scroll <= b.at) {
      const span = Math.max(1, b.at - a.at);
      const t = smootherstep((scroll - a.at) / span);
      return {
        at: scroll,
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        rotZ: lerp(a.rotZ, b.rotZ, t),
        rotY: lerp(a.rotY, b.rotY, t),
        scale: lerp(a.scale, b.scale, t),
        op: lerp(a.op, b.op, t),
      };
    }
  }
  return last;
}

export default function LenisHomeExperience() {
  const expRootRef = useRef<HTMLDivElement | null>(null);
  const whyRef = useRef<HTMLElement | null>(null);
  const portalWrapRef = useRef<HTMLElement | null>(null);
  const preTextRef = useRef<HTMLDivElement | null>(null);
  const zoomWordRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLDivElement | null>(null);

  const deckWrapRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const closingRef = useRef<HTMLElement | null>(null);

  // Fixed GPU Backdrop Stage (Background Morph + Persistent 3D Sculptural Lotus)
  const fixedStageRef = useRef<HTMLDivElement | null>(null);
  const whiteBackdropRef = useRef<HTMLDivElement | null>(null);
  const flowerRigRef = useRef<HTMLDivElement | null>(null);
  const darkFlowerRef = useRef<HTMLImageElement | null>(null);
  const lightFlowerRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let isLightStageActive = false;
    let isDesktop = window.innerWidth >= 992;
    let vh = window.innerHeight || 800;

    // Cached document offsets — measured ONLY on mount/resize (ZERO reflows during scroll!)
    let expTop = 0;
    let expBottom = 4000;
    let whyTop = 0;
    let whyHeight = 1400;
    let portalTop = 2600;
    let portalScrollable = 1;
    let deckTop = 4800;
    let deckScrollable = 1;
    let closingTop = 7200;
    let closingHeight = 800;
    let keyframes: FlowerKeyframe[] = [];

    const setBodyLightStage = (active: boolean) => {
      if (active === isLightStageActive) return;
      isLightStageActive = active;
      document.body.classList.toggle("tt-over-light-stage", active);
    };

    const rebuildKeyframes = () => {
      const showcaseStart = whyTop + whyHeight;
      const portalMid = portalTop + portalScrollable * 0.52;
      const portalEnd = portalTop + portalScrollable * 0.92;
      const deckMid = deckTop + deckScrollable * 0.5;
      const deckEnd = deckTop + deckScrollable;
      const closingEnd = closingTop + closingHeight * 0.55;

      // Single continuous smooth botanical journey — ZERO discontinuities!
      keyframes = [
        { at: whyTop - vh * 0.55, x: -3, y: 16, rotZ: -9, rotY: -4, scale: 0.92, op: 0.0 },
        { at: whyTop + vh * 0.05, x: -2, y: 5, rotZ: -7, rotY: -3, scale: 0.98, op: 0.88 },
        { at: whyTop + whyHeight * 0.48, x: 4, y: 1, rotZ: 6, rotY: 3, scale: 1.03, op: 0.92 },
        { at: showcaseStart, x: 10, y: 3, rotZ: 10, rotY: 4, scale: 1.02, op: 0.72 },
        { at: lerp(showcaseStart, portalTop, 0.5), x: 14, y: 6, rotZ: -5, rotY: -3, scale: 0.96, op: 0.30 },
        { at: portalTop, x: 9, y: 7, rotZ: 4, rotY: 2, scale: 0.96, op: 0.28 },
        { at: portalMid, x: 4, y: 6, rotZ: 0, rotY: 0, scale: 1.0, op: 0.24 },
        { at: portalEnd, x: 4, y: 2, rotZ: -5, rotY: -3, scale: 1.05, op: 0.78 },
        { at: deckTop + deckScrollable * 0.15, x: 8, y: 1, rotZ: 5, rotY: 3, scale: 1.07, op: 0.84 },
        { at: deckMid, x: 14, y: 0, rotZ: -7, rotY: -4, scale: 1.09, op: 0.86 },
        { at: deckEnd, x: 19, y: 1, rotZ: 6, rotY: 3, scale: 1.08, op: 0.90 },
        { at: closingEnd, x: 21, y: 4, rotZ: 2, rotY: 1, scale: 1.05, op: 0.92 },
      ];
    };

    const measure = () => {
      isDesktop = window.innerWidth >= 992;
      vh = window.innerHeight || 800;
      const sy = window.scrollY || 0;

      if (expRootRef.current) {
        const r = expRootRef.current.getBoundingClientRect();
        expTop = r.top + sy;
        expBottom = r.bottom + sy;
      }
      if (whyRef.current) {
        const r = whyRef.current.getBoundingClientRect();
        whyTop = r.top + sy;
        whyHeight = Math.max(1, r.height);
      }
      if (portalWrapRef.current) {
        const r = portalWrapRef.current.getBoundingClientRect();
        portalTop = r.top + sy;
        portalScrollable = Math.max(1, r.height - vh);
      }
      if (deckWrapRef.current) {
        const r = deckWrapRef.current.getBoundingClientRect();
        deckTop = r.top + sy;
        deckScrollable = Math.max(1, r.height - vh);
      }
      if (closingRef.current) {
        const r = closingRef.current.getBoundingClientRect();
        closingTop = r.top + sy;
        closingHeight = Math.max(1, r.height);
      }

      rebuildKeyframes();

      if (!isDesktop) {
        if (manifestoRef.current) {
          manifestoRef.current.style.opacity = "1";
          manifestoRef.current.style.transform = "none";
          manifestoRef.current.style.pointerEvents = "auto";
        }
        cardRefs.current.forEach((card) => {
          if (!card) return;
          card.style.transform = "";
          card.style.opacity = "1";
        });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (expRootRef.current) ro.observe(expRootRef.current);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("load", measure, { passive: true });
    const t1 = window.setTimeout(measure, 350);
    const t2 = window.setTimeout(measure, 1100);

    const unsubscribe = subscribeLenisScroll(({ scroll, velocity }) => {
      const siteIsLightTheme = document.documentElement.classList.contains("tt-light");

      // Keep fixed backdrop seamlessly ready well before Act 1 enters (zero binary flicker!)
      const inExperience = scroll + vh >= expTop - 420 && scroll <= expBottom + 240;
      if (fixedStageRef.current) {
        fixedStageRef.current.style.visibility = inExperience ? "visible" : "hidden";
        fixedStageRef.current.style.opacity = inExperience ? "1" : "0";
      }

      // 1. Crisp Cinematic "ENTER TRUSTITEC" Portal -> Smooth Ice-White Radial Bloom -> Manifesto
      const portalP = clamp01((scroll - portalTop) / portalScrollable);
      let whiteCurtainOp = 0;

      if (isDesktop) {
        // Phase A (0.00 -> 0.28): "SO WE BUILT / GLOBAL DELIVERY" glides cleanly up & completely exits BEFORE ENTER TRUSTITEC peaks
        if (preTextRef.current) {
          const preT = smootherstep(portalP / 0.28);
          const preY = -preT * 78;
          const preOp = clamp01(1 - preT * 1.25);
          preTextRef.current.style.transform = `translate3d(0, ${preY.toFixed(1)}px, 0)`;
          preTextRef.current.style.opacity = preOp.toFixed(3);
        }

        // Phase B (0.20 -> 0.64): "ENTER TRUSTITEC" rises sharply & scales smoothly to 2.25x (always vector-crisp, zero pixelation!)
        if (zoomWordRef.current) {
          const enterT = smootherstep((portalP - 0.18) / 0.18);
          const expandT = smootherstep((portalP - 0.30) / 0.34);
          const exitT = smootherstep((portalP - 0.50) / 0.15);
          const scale = 0.88 + enterT * 0.14 + expandT * 1.25;
          const yOffset = (1 - enterT) * 28;
          const opacity = enterT * (1 - exitT);

          zoomWordRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          zoomWordRef.current.style.opacity = opacity.toFixed(3);
        }

        // Phase C (0.48 -> 0.72): Smooth expanding Ice-White radial bloom & seamless lock through Acts 4 & 5
        whiteCurtainOp =
          scroll >= deckTop - vh * 0.25 ? 1 : smootherstep((portalP - 0.48) / 0.24);

        // Phase D (0.68 -> 0.90): Crisp Editorial Manifesto glides smoothly up onto the Ice-White canvas
        if (manifestoRef.current) {
          const manT = easeOutCubic(clamp01((portalP - 0.68) / 0.22));
          const manY = (1 - manT) * 44;
          manifestoRef.current.style.opacity = manT.toFixed(3);
          manifestoRef.current.style.transform = `translate3d(0, ${manY.toFixed(1)}px, 0)`;
          manifestoRef.current.style.pointerEvents = manT > 0.45 ? "auto" : "none";
        }
      } else {
        whiteCurtainOp = scroll + vh * 0.45 >= portalTop ? 1 : 0;
      }

      if (whiteBackdropRef.current) {
        whiteBackdropRef.current.style.opacity = whiteCurtainOp.toFixed(3);
      }

      // 2. Cascading Diagonal Numbered Deck (01 -> 07) — Clean, Legible, Zero Clutter Overlap
      const deckP = clamp01((scroll - deckTop) / deckScrollable);
      if (isDesktop) {
        const totalSteps = DECK_CARDS.length - 1;
        cardRefs.current.forEach((card, idx) => {
          if (!card) return;
          if (idx === 0) {
            const settle = clamp01(deckP * 3.5);
            const s = 1 - settle * 0.03;
            card.style.transform = `translate3d(0, 0, 0) scale(${s.toFixed(3)})`;
            card.style.opacity = "1";
            return;
          }
          const segStart = ((idx - 1) / totalSteps) * 0.84;
          const segLen = 0.22;
          const localT = easeOutCubic(clamp01((deckP - segStart) / segLen));
          const slideX = (1 - localT) * 68;
          const slideY = (1 - localT) * 3;
          const opacity = clamp01(localT * 1.6);
          card.style.transform = `translate3d(${slideX.toFixed(2)}vw, ${slideY.toFixed(2)}vh, 0)`;
          card.style.opacity = opacity.toFixed(3);
        });
      }

      // 3. C1-Continuous 3D Sculptural Lotus Flower Choreography (Zero Snaps, Zero Cardboard Distortion)
      if (flowerRigRef.current && darkFlowerRef.current && lightFlowerRef.current && keyframes.length) {
        const pose = sampleFlowerTrack(scroll, keyframes);

        // Gentle continuous harmonic wave layered smoothly over the spline (never resets across sections!)
        const continuousPhase = (scroll - expTop) * 0.0022;
        const gentleWaveZ = Math.sin(continuousPhase) * 3.8;
        const gentleBobY = Math.cos(continuousPhase * 0.85) * 1.4;
        const velMomentum = Math.max(-3.2, Math.min(3.2, velocity * 0.055));

        let xVw = pose.x;
        let yVh = pose.y + gentleBobY;
        let rotZ = pose.rotZ + gentleWaveZ + velMomentum;
        let rotY = Math.max(-6, Math.min(6, pose.rotY + velMomentum * 0.45));
        let sc = pose.scale;
        let op = pose.op;

        if (!isDesktop) {
          xVw = xVw * 0.3;
          rotZ = rotZ * 0.48;
          rotY = 0;
          sc = sc * 0.8;
          op = op * 0.48;
        }

        // Fast-path 2D GPU compositor transform (zero 3D perspective re-projection overhead!)
        flowerRigRef.current.style.transform = `translate3d(${xVw.toFixed(2)}vw, ${yVh.toFixed(2)}vh, 0) rotate(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        flowerRigRef.current.style.opacity = clamp01(op).toFixed(3);

        // Seamless material morph: Obsidian Royal Blue Glass Lotus <-> Satin Liquid-Chrome Lotus
        const chromeMix = siteIsLightTheme ? 1 : whiteCurtainOp;
        darkFlowerRef.current.style.opacity = (1 - chromeMix).toFixed(3);
        lightFlowerRef.current.style.opacity = chromeMix.toFixed(3);
      }

      // 4. Adapt Sticky Header contrast cleanly over Ice-White Stage (Acts 3b, 4, 5)
      const overLight = whiteCurtainOp > 0.6 && scroll + 84 < expBottom;
      setBodyLightStage(overLight);
    });

    return () => {
      unsubscribe();
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.body.classList.remove("tt-over-light-stage");
    };
  }, []);

  return (
    <div ref={expRootRef} className="tt-lenis-home-exp">
      {/* PERSISTENT FIXED GPU STAGE: Midnight Navy -> Ice-White Morph + 3D Sculptural Lotus Flower */}
      <div ref={fixedStageRef} className="tt-hand-stage-fixed" aria-hidden="true">
        <div className="tt-hand-bg-dark">
          <div className="tt-hand-bg-aura" />
          <div className="tt-hand-bg-stars" />
        </div>
        <div ref={whiteBackdropRef} className="tt-hand-bg-white" />

        <div className="tt-hand-rig-anchor">
          <div ref={flowerRigRef} className="tt-hand-rig">
            <div className="tt-hand-wave-inner">
              <img
                ref={darkFlowerRef}
                src="/images/lenis-hand-dark.webp"
                alt=""
                className="tt-hand-img tt-hand-img--dark"
                decoding="async"
              />
              <img
                ref={lightFlowerRef}
                src="/images/lenis-hand-light.webp"
                alt=""
                className="tt-hand-img tt-hand-img--light"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>

      {/* FOREGROUND SCROLL ACTS (z-index: 3 — cleanly above the 3D Lotus Flower) */}
      <div className="tt-lenis-acts-fg">
        {/* ACT 1: Static Pinned Left "WHY / TRUSTITEC?" + Scrolling Right 4 Pillars */}
        <section ref={whyRef} className="tt-why-sticky-section" id="why-trustitec-home">
          <div className="container">
            <div className="tt-why-sticky-grid">
              <div className="tt-why-sticky-left">
                <div className="tt-why-sticky-pin">
                  <h2 className="tt-why-giant-title">
                    <span className="tt-why-line">WHY</span>
                    <span className="tt-why-line tt-why-brand-line">TRUSTITEC?</span>
                  </h2>
                  <p className="tt-why-sticky-lead">
                    One accountable global partner uniting US mortgage operations, custom IT,
                    official AWS &amp; Azure cloud, and AI data excellence.
                  </p>
                </div>
              </div>

              <div className="tt-why-sticky-right">
                {WHY_PILLARS.map((item) => (
                  <article className="tt-why-pillar-block" key={item.title}>
                    <h3 className="tt-why-pillar-title">{item.title}</h3>
                    <p className="tt-why-pillar-body">{item.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ACT 2: Zero-Lag Horizontal Scroll-Scrubbed Delivery Showcase */}
        <LenisShowcaseTrack />

        {/* ACT 3: Crisp Cinematic "ENTER TRUSTITEC" Portal -> Ice-White Manifesto */}
        <section
          ref={portalWrapRef}
          className="tt-portal-wrap"
          aria-label="Enter TrustITec Global Delivery"
        >
          <div className="tt-portal-sticky">
            <div ref={preTextRef} className="tt-portal-pre d-none d-lg-block" aria-hidden="true">
              <div className="tt-portal-pre-line">SO WE BUILT</div>
              <div className="tt-portal-pre-line tt-portal-pre-accent">GLOBAL DELIVERY</div>
            </div>

            <div className="tt-portal-zoom-stage d-none d-lg-flex" aria-hidden="true">
              <div ref={zoomWordRef} className="tt-portal-zoom-word">
                <span className="tt-portal-zoom-kicker">ENTER</span>
                <span className="tt-portal-zoom-brand">TRUSTITEC</span>
              </div>
            </div>

            <div ref={manifestoRef} className="tt-portal-manifesto">
              <div className="container">
                <div className="tt-manifesto-inner">
                  <p className="tt-manifesto-copy">
                    TrustITec is a global,{" "}
                    <Link href="/about" className="tt-manifesto-accent">
                      technology-driven partner
                    </Link>{" "}
                    uniting end-to-end US mortgage operations,{" "}
                    <Link href="/services#it" className="tt-manifesto-accent">
                      custom IT &amp; cloud engineering
                    </Link>
                    , AI/LLM data pipelines, and scalable SaaS platforms — delivered with{" "}
                    <Link href="/why-trustitec" className="tt-manifesto-accent">
                      99.9% quality commitment
                    </Link>{" "}
                    across India &amp; USA.
                  </p>

                  <div className="tt-manifesto-sub">
                    Ready to scale your global operations?{" "}
                    <Link href="/quote">Request a Consultation</Link> or{" "}
                    <Link href="/services">Explore All Services</Link>.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACT 4: "TRUSTITEC BRINGS THE SCALE" 01-07 Cascading Diagonal Deck */}
        <section
          ref={deckWrapRef}
          className="tt-deck-wrap"
          id="services-scale-deck"
          aria-label="TrustITec Core Capabilities Deck"
        >
          <div className="tt-deck-sticky">
            <div className="tt-deck-heading">
              <div className="tt-deck-heading-top">TRUSTITEC BRINGS</div>
              <div className="tt-deck-heading-sub">THE SCALE</div>
            </div>

            <div className="tt-deck-stage">
              {DECK_CARDS.map((card, idx) => (
                <Link
                  key={card.num}
                  href={card.href}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="tt-deck-card"
                  style={
                    {
                      "--deck-left": `${3.0 + idx * 8.2}vw`,
                      "--deck-top": `${22 + idx * 2.5}vh`,
                      zIndex: idx + 2,
                    } as React.CSSProperties
                  }
                >
                  <div className="tt-deck-card-head">
                    <span className="tt-deck-card-num">{card.num}</span>
                    <span className="tt-deck-card-arrow" aria-hidden="true">
                      <i className="fa-regular fa-arrow-up-right" />
                    </span>
                  </div>
                  <div className="tt-deck-card-foot">
                    <h3>{card.title}</h3>
                    <p>{card.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ACT 5: Monumental Asymmetric Closing Statement + Dual-Tone Split CTA */}
        <section ref={closingRef} className="tt-closing-lenis-section" id="contact">
          <div className="container tt-closing-lenis-inner">
            <div className="tt-closing-top-left">
              <h2 className="tt-closing-giant">
                <span className="tt-closing-dark">TRUSTITEC IS</span>
                <span className="tt-closing-blue">GLOBAL READY</span>
              </h2>
            </div>

            <div className="tt-closing-bottom-row">
              <div className="tt-closing-cta-col">
                <Link href="/contact" className="tt-lenis-split-btn">
                  <span className="tt-lenis-split-icon" aria-hidden="true">
                    <i className="fa-regular fa-arrow-up-right" />
                  </span>
                  <span className="tt-lenis-split-label">START A CONVERSATION</span>
                </Link>

                <Link href="/quote" className="tt-closing-secondary-link">
                  Request a Custom Business Quote <i className="fa-regular fa-arrow-right ms-1" />
                </Link>
              </div>

              <div className="tt-closing-bottom-right">
                <div className="tt-closing-giant tt-closing-giant--right">
                  <span className="tt-closing-dark">BUILT FOR SCALE</span>
                  <span className="tt-closing-dark">AND PRECISION</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
