"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { emitLenisScroll } from "@/lib/lenisBus";

declare global {
  interface Window {
    gsap?: any;
    ScrollTrigger?: any;
    SplitText?: any;
    Swiper?: any;
    __lenis?: Lenis | null;
  }
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function TemplateEffects() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  // 1. Official Lenis Smooth Scroll Engine (SINGLE rAF loop, zero <html> style mutations, 60-120fps)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const emitNativeState = () => {
      const scroll = window.scrollY || 0;
      const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      emitLenisScroll({
        scroll,
        limit,
        velocity: 0,
        progress: Math.min(1, Math.max(0, scroll / limit)),
        direction: 0,
      });
    };

    if (prefersReduced) {
      emitNativeState();
      window.addEventListener("scroll", emitNativeState, { passive: true });
      window.addEventListener("resize", emitNativeState, { passive: true });
      return () => {
        window.removeEventListener("scroll", emitNativeState);
        window.removeEventListener("resize", emitNativeState);
      };
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
      syncTouch: false,
      autoResize: true,
      prevent: (node) =>
        Boolean(
          node.closest?.(
            "[data-lenis-prevent], .tt-drawer-panel, .tt-drawer-body, .mobile-menu .menu-box, .tt-admin-root"
          )
        ),
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");

    let rafId = 0;

    lenis.on(
      "scroll",
      (e: {
        scroll: number;
        limit: number;
        velocity: number;
        progress: number;
        direction: number;
      }) => {
        emitLenisScroll({
          scroll: e.scroll || 0,
          limit: e.limit || 1,
          velocity: e.velocity || 0,
          progress: e.progress || 0,
          direction: e.direction || 0,
        });
        if (window.ScrollTrigger) {
          window.ScrollTrigger.update();
        }
      }
    );

    const rafLoop = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(rafLoop);
    };
    rafId = window.requestAnimationFrame(rafLoop);

    // Emit initial geometry once mounted
    emitNativeState();

    // Pause Lenis cleanly whenever mobile menu or slide-over drawer locks body overflow
    const bodyObserver = new MutationObserver(() => {
      const locked =
        document.body.classList.contains("mobile-menu-visible") ||
        document.body.style.overflow === "hidden";
      if (locked) lenis.stop();
      else lenis.start();
    });
    bodyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    // Smooth Lenis scrolling for same-page #hash links
    const onAnchorClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!dest) return;
      ev.preventDefault();
      lenis.scrollTo(dest, { offset: -96, duration: 1.25 });
    };
    document.addEventListener("click", onAnchorClick);

    return () => {
      window.cancelAnimationFrame(rafId);
      bodyObserver.disconnect();
      document.removeEventListener("click", onAnchorClick);
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      lenis.destroy();
      lenisRef.current = null;
      window.__lenis = null;
    };
  }, []);

  // 2. Scroll-to-top button visibility, route scroll reset & smooth hash sync via Lenis
  useEffect(() => {
    const scrollBtn = document.querySelector(".scroll-to-top") as HTMLElement | null;
    let btnVisible = false;
    const updateBtn = (y: number) => {
      if (!scrollBtn) return;
      const next = y >= 240;
      if (next !== btnVisible) {
        btnVisible = next;
        scrollBtn.style.display = next ? "block" : "none";
      }
    };
    updateBtn(window.scrollY);
    const onScroll = () => updateBtn(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });

    let hashTimer: number | null = null;
    if (pathname !== "/services" && window.location.hash && window.location.hash.length > 1) {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      hashTimer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { offset: -100, duration: 1.2 });
          } else {
            const top = el.getBoundingClientRect().top + window.scrollY - 100;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          }
        }
      }, 150);
    } else if (lenisRef.current && (!window.location.hash || window.location.hash.length <= 1)) {
      lenisRef.current.scrollTo(0, { immediate: true });
      lenisRef.current.resize();
      emitLenisScroll({
        scroll: 0,
        limit: Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
        velocity: 0,
        progress: 0,
        direction: 0,
      });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (hashTimer) window.clearTimeout(hashTimer);
    };
  }, [pathname]);

  // 3. GSAP + ScrollTrigger + Lenis.dev Choreography re-initialization on route change
  useIsomorphicLayoutEffect(() => {
    let cancelled = false;
    let retryTimer: number | null = null;
    let ctx: any = null;
    const swiperInstances: any[] = [];
    const cleanups: Array<() => void> = [];

    const initEffects = () => {
      if (cancelled) return;
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      const SplitText = window.SplitText;

      if (!gsap || !ScrollTrigger) {
        retryTimer = window.setTimeout(initEffects, 100);
        return;
      }

      gsap.registerPlugin(ScrollTrigger);
      if (SplitText) {
        try {
          gsap.registerPlugin(SplitText);
        } catch {
          // already registered
        }
      }

      // Kill any stale ScrollTriggers from prior navigation
      ScrollTrigger.getAll().forEach((st: any) => st.kill(true));

      ctx = gsap.context(() => {
        // A. Home Hero — Lenis-style Kinetic Masked Reveal + Multi-Depth Scroll Parallax + Looping Scroll Cue
        const heroSection = document.querySelector<HTMLElement>("section.hero-2.tt-hero-fullbleed");
        if (heroSection) {
          // Inject lenis.dev-style bottom-left looping vertical hairline "SCROLL TO EXPLORE"
          if (!heroSection.querySelector(".tt-hero-scroll-hint")) {
            const cue = document.createElement("div");
            cue.className = "tt-hero-scroll-hint d-none d-lg-flex";
            cue.setAttribute("aria-hidden", "true");
            cue.innerHTML =
              '<span class="tt-hero-scroll-line"><i></i></span><span class="tt-hero-scroll-label">SCROLL<br/>TO EXPLORE</span>';
            heroSection.appendChild(cue);
            cleanups.push(() => {
              try {
                cue.remove();
              } catch {}
            });
          }

          const heroTitle = heroSection.querySelector<HTMLElement>(".sec-title-1");
          if (heroTitle && SplitText) {
            try {
              const splitHero = new SplitText(heroTitle, {
                type: "words,chars",
                wordsClass: "tt-hero-word",
              });
              gsap.from(splitHero.chars, {
                yPercent: 85,
                rotateX: -35,
                opacity: 0,
                duration: 1.05,
                stagger: 0.024,
                ease: "power4.out",
              });
              cleanups.push(() => {
                try {
                  splitHero.revert();
                } catch {}
              });
            } catch {}
          }

          const heroIntro = heroSection.querySelector<HTMLElement>(".tt-hero-intro");
          const heroMetric = heroSection.querySelector<HTMLElement>(".tt-hero-metric-card");
          const heroBg = heroSection.querySelector<HTMLElement>(".tt-hero-bg-media");
          const heroContent = heroSection.querySelector<HTMLElement>(".hero-content");
          const heroHint = heroSection.querySelector<HTMLElement>(".tt-hero-scroll-hint");

          if (heroIntro) {
            gsap.from(heroIntro.children, {
              y: 28,
              opacity: 0,
              duration: 0.9,
              stagger: 0.09,
              delay: 0.22,
              ease: "power3.out",
              clearProps: "transform",
            });
          }
          if (heroMetric) {
            gsap.from(heroMetric, {
              y: 44,
              opacity: 0,
              scale: 0.94,
              duration: 1.0,
              delay: 0.35,
              ease: "power3.out",
            });
          }

          // Lightweight GPU-only scroll parallax on Hero text/hint (never scale playing <video> layer!)
          const heroMM = gsap.matchMedia();
          heroMM.add("(min-width: 992px)", () => {
            if (heroContent) {
              gsap.to(heroContent, {
                y: -36,
                opacity: 0.45,
                ease: "none",
                scrollTrigger: {
                  trigger: heroSection,
                  start: "top top",
                  end: "bottom top",
                  scrub: true,
                },
              });
            }
            if (heroHint) {
              gsap.to(heroHint, {
                opacity: 0,
                y: 14,
                ease: "none",
                scrollTrigger: {
                  trigger: heroSection,
                  start: "top top",
                  end: "35% top",
                  scrub: true,
                },
              });
            }
          });
        }

        // B. Hero / Card .tilt_scale 3D mouse parallax
        document.querySelectorAll<HTMLElement>(".tilt_scale").forEach((el) => {
          const onMove = (e: MouseEvent) => {
            const rect = el.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            gsap.to(el, {
              duration: 0.5,
              rotateY: nx * 10,
              rotateX: -ny * 10,
              scale: 1.02,
              ease: "power2.out",
            });
          };
          const onLeave = () => {
            gsap.to(el, { duration: 0.6, rotateY: 0, rotateX: 0, scale: 1, ease: "power2.out" });
          };
          el.addEventListener("mousemove", onMove);
          el.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            el.removeEventListener("mousemove", onMove);
            el.removeEventListener("mouseleave", onLeave);
          });
        });

        // C. Lenis.dev Masked Kinetic Line-Up Typography for Section Titles
        const headingTargets = document.querySelectorAll<HTMLElement>(
          ".split-text, .tt-branches-title, .tt-lenis-showcase-title"
        );
        headingTargets.forEach((el) => {
          if (SplitText) {
            try {
              const sp = new SplitText(el, {
                type: "lines,words",
                linesClass: "tt-lenis-line",
              });
              gsap.fromTo(
                sp.words,
                { yPercent: 108, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.85,
                  stagger: 0.032,
                  ease: "power4.out",
                  scrollTrigger: {
                    trigger: el,
                    start: "top 88%",
                    once: true,
                  },
                }
              );
              cleanups.push(() => {
                try {
                  sp.revert();
                } catch {}
              });
              return;
            } catch {}
          }
          gsap.fromTo(
            el,
            { y: 34, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }
          );
        });

        // D. Lenis Staggered Architectural Reveals across Cards, Metrics, Founders & Branches
        const staggerGroups = [
          { parent: ".tt-proof-grid", items: ".tt-proof-item" },
          { parent: ".tt-branches-grid", items: ".tt-branch-card" },
          { parent: ".tt-channel-grid", items: ".tt-channel-tile" },
          { parent: ".tt-founders-grid", items: ".tt-founder-card" },
        ];
        staggerGroups.forEach(({ parent, items }) => {
          document.querySelectorAll<HTMLElement>(parent).forEach((container) => {
            const children = container.querySelectorAll<HTMLElement>(items);
            if (!children.length) return;
            gsap.fromTo(
              children,
              { y: 44, opacity: 0, scale: 0.96 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.82,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: container,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          });
        });

        // Individual Service Portfolio cards & standard .tt-card smooth Lenis glides
        document.querySelectorAll<HTMLElement>(".service-block-two").forEach((card, idx) => {
          gsap.fromTo(
            card,
            { y: 48, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              delay: (idx % 3) * 0.06,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: card,
                start: "top 90%",
                once: true,
              },
            }
          );
        });

        // E. Inner Page-Title Sticky Fly-Through Scroll Zoom & Interactive Depth
        const pageTitleWrap = document.querySelector(".tt-pt-pin-wrap") as HTMLElement | null;
        const pageTitleSection = document.querySelector("section.page-title") as HTMLElement | null;
        if (pageTitleSection) {
          const triggerEl = pageTitleWrap || pageTitleSection;
          const bgLayer = pageTitleSection.querySelector(".tt-pt-bg");
          const spotlightLayer = pageTitleSection.querySelector(".tt-pt-spotlight");
          const gridLayer = pageTitleSection.querySelector(".tt-pt-grid");
          const frameLayer = pageTitleSection.querySelector(".tt-pt-frame");
          const ringLayer = pageTitleSection.querySelector(".tt-pt-ring");
          const ringInner = pageTitleSection.querySelector(".tt-pt-ring-inner");
          const watermarkLayer = pageTitleSection.querySelector(".tt-pt-watermark");
          const scrollCue = pageTitleSection.querySelector(".tt-pt-scroll-cue");
          const titleOuter = pageTitleSection.querySelector(".title-outer");
          const eyebrowEl = pageTitleSection.querySelector(".tt-pt-eyebrow");
          const titleEl = pageTitleSection.querySelector(".title");
          const breadcrumbEl = pageTitleSection.querySelector(".page-breadcrumb");

          let charTargets: any = null;
          if (titleEl && SplitText) {
            try {
              const splitTitle = new SplitText(titleEl, {
                type: "words,chars",
                wordsClass: "tt-pt-word",
              });
              charTargets = splitTitle.chars;
              cleanups.push(() => {
                try {
                  splitTitle.revert();
                } catch {}
              });
            } catch {
              charTargets = null;
            }
          }

          const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (bgLayer) introTl.fromTo(bgLayer, { opacity: 0.35 }, { opacity: 1, duration: 0.9 }, 0);
          if (frameLayer) {
            introTl.fromTo(frameLayer, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.95 }, 0.05);
          }
          if (ringLayer && ringInner) {
            introTl.fromTo([ringLayer, ringInner], { opacity: 0 }, { opacity: 1, duration: 1.0 }, 0.08);
          }
          if (watermarkLayer) {
            introTl.fromTo(watermarkLayer, { opacity: 0 }, { opacity: 1, duration: 1.0 }, 0.12);
          }
          if (eyebrowEl) {
            introTl.fromTo(eyebrowEl, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.08);
          }
          if (charTargets && charTargets.length) {
            introTl.fromTo(
              charTargets,
              { y: 42, rotateX: -40, opacity: 0 },
              { y: 0, rotateX: 0, opacity: 1, duration: 0.72, stagger: 0.022, ease: "back.out(1.4)" },
              0.12
            );
          } else if (titleEl) {
            introTl.fromTo(titleEl, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, 0.12);
          }
          if (breadcrumbEl) {
            introTl.fromTo(breadcrumbEl, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.32);
          }
          if (scrollCue) {
            introTl.fromTo(scrollCue, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.45);
          }

          if (spotlightLayer && gridLayer) {
            const moveSpotX = gsap.quickTo(spotlightLayer, "x", { duration: 0.65, ease: "power3.out" });
            const moveSpotY = gsap.quickTo(spotlightLayer, "y", { duration: 0.65, ease: "power3.out" });
            const moveGridX = gsap.quickTo(gridLayer, "x", { duration: 0.8, ease: "power3.out" });
            const moveGridY = gsap.quickTo(gridLayer, "y", { duration: 0.8, ease: "power3.out" });

            const onBannerMove = (e: MouseEvent) => {
              const rect = pageTitleSection.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              moveSpotX(nx * 140);
              moveSpotY(ny * 90);
              moveGridX(nx * -24);
              moveGridY(ny * -16);
            };
            pageTitleSection.addEventListener("mousemove", onBannerMove);
            cleanups.push(() => pageTitleSection.removeEventListener("mousemove", onBannerMove));
          }

          const ptMM = gsap.matchMedia();
          ptMM.add("(min-width: 992px)", () => {
            const scrollTl = gsap.timeline({
              scrollTrigger: {
                trigger: triggerEl,
                start: "top top",
                end: "bottom 35%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });
            if (bgLayer) scrollTl.fromTo(bgLayer, { scale: 1.02 }, { scale: 1.32, ease: "power1.inOut", immediateRender: false }, 0);
            if (gridLayer) scrollTl.fromTo(gridLayer, { scale: 1, opacity: 1 }, { scale: 1.45, opacity: 0.1, ease: "none", immediateRender: false }, 0);
            if (frameLayer) scrollTl.fromTo(frameLayer, { scale: 1, opacity: 1 }, { scale: 1.42, opacity: 0, ease: "power1.in", immediateRender: false }, 0);
            if (ringLayer) scrollTl.fromTo(ringLayer, { scale: 1, rotation: 0, opacity: 1 }, { scale: 2.05, rotation: 48, opacity: 0, ease: "none", immediateRender: false }, 0);
            if (ringInner) scrollTl.fromTo(ringInner, { scale: 1, rotation: 0, opacity: 1 }, { scale: 1.85, rotation: -60, opacity: 0, ease: "none", immediateRender: false }, 0);
            if (watermarkLayer) scrollTl.fromTo(watermarkLayer, { scale: 1, opacity: 1 }, { scale: 1.9, opacity: 0, ease: "none", immediateRender: false }, 0);
            if (titleOuter) {
              scrollTl.fromTo(
                titleOuter,
                { scale: 1, opacity: 1, filter: "blur(0px)" },
                { scale: 2.45, opacity: 0, filter: "blur(6px)", ease: "power2.in", immediateRender: false },
                0
              );
            }
            if (scrollCue) scrollTl.fromTo(scrollCue, { opacity: 1, y: 0 }, { opacity: 0, y: 20, ease: "none", immediateRender: false }, 0);
          });

          ptMM.add("(max-width: 991.98px)", () => {
            const mobileTl = gsap.timeline({
              scrollTrigger: {
                trigger: triggerEl,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });
            if (bgLayer) mobileTl.fromTo(bgLayer, { scale: 1 }, { scale: 1.24, ease: "none", immediateRender: false }, 0);
            if (frameLayer) mobileTl.fromTo(frameLayer, { scale: 1, opacity: 1 }, { scale: 1.22, opacity: 0, ease: "none", immediateRender: false }, 0);
            if (titleOuter) mobileTl.fromTo(titleOuter, { scale: 1, opacity: 1 }, { scale: 1.38, opacity: 0.08, ease: "none", immediateRender: false }, 0);
          });
        }

        // F. Milestones Stacking Cards (.tp-panel-pin on /about)
        if (document.querySelector(".tp-panel-pin")) {
          const prw = gsap.matchMedia();
          prw.add("(min-width: 992px)", () => {
            const stepPin = document.querySelector(".step-btn-inner.tp-panel-pin");
            const cards = Array.from(document.querySelectorAll<HTMLElement>(".work-block-two.tp-panel-pin"));
            const valueEl = document.querySelector(".step-btn .value");
            if (!cards.length) return;

            const totalCards = cards.length;
            const lastCard = cards[totalCards - 1];
            if (valueEl) valueEl.textContent = `1/${totalCards}`;

            if (stepPin) {
              ScrollTrigger.create({
                trigger: stepPin,
                pin: stepPin,
                start: "top 14%",
                endTrigger: lastCard,
                end: "top 14%",
                pinSpacing: false,
                invalidateOnRefresh: true,
              });
            }

            cards.forEach((card, idx) => {
              card.style.position = "relative";
              card.style.zIndex = String(idx + 1);
              if (idx < totalCards - 1) {
                ScrollTrigger.create({
                  trigger: card,
                  pin: card,
                  start: "top 14%",
                  endTrigger: lastCard,
                  end: "top 14%",
                  pinSpacing: false,
                  invalidateOnRefresh: true,
                });
              }
              if (valueEl) {
                ScrollTrigger.create({
                  trigger: card,
                  start: "top 45%",
                  end: "bottom 45%",
                  onEnter: () => {
                    valueEl.textContent = `${idx + 1}/${totalCards}`;
                  },
                  onEnterBack: () => {
                    valueEl.textContent = `${idx + 1}/${totalCards}`;
                  },
                });
              }
            });
          });
        }

        // G. Scroll-driven horizontal helpers, rotating shapes & scrubbed image unveil
        document.querySelectorAll<HTMLElement>(".left-to-right-ani").forEach((el) => {
          gsap.fromTo(
            el,
            { x: -120 },
            {
              x: 0,
              duration: 1.4,
              scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 20%", scrub: 1.2 },
            }
          );
        });

        document.querySelectorAll<HTMLElement>(".tm-gsap-animate-circle").forEach((el) => {
          gsap.to(el, {
            rotation: 360,
            duration: 18,
            repeat: -1,
            ease: "none",
          });
        });

        // H. Count-up numbers (.count-text)
        document.querySelectorAll<HTMLElement>(".count-text").forEach((el) => {
          const stopVal = parseFloat(el.getAttribute("data-stop") || el.textContent || "0");
          if (Number.isNaN(stopVal)) return;
          const obj = { val: 0 };
          gsap.to(obj, {
            val: stopVal,
            duration: 1.5,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(obj.val));
            },
          });
        });

        // I. Lenis-Style Hollow Ring + Center Dot Magnetic Cursor & Magnetic CTA Pull
        const cursorDot = document.getElementById("cursorDot");
        const cursorRing = document.getElementById("cursorRing");
        const cursorOuter = document.getElementById("cursor-outer");
        if (cursorDot && cursorOuter && window.matchMedia("(pointer: fine)").matches) {
          gsap.set(cursorDot, { xPercent: -50, yPercent: -50, width: 7, height: 7, opacity: 1 });
          if (cursorRing) {
            gsap.set(cursorRing, { xPercent: -50, yPercent: -50, opacity: 0.9 });
          }

          const moveDotX = gsap.quickTo(cursorDot, "x", { duration: 0.12, ease: "power3.out" });
          const moveDotY = gsap.quickTo(cursorDot, "y", { duration: 0.12, ease: "power3.out" });
          const moveRingX = cursorRing
            ? gsap.quickTo(cursorRing, "x", { duration: 0.34, ease: "power3.out" })
            : null;
          const moveRingY = cursorRing
            ? gsap.quickTo(cursorRing, "y", { duration: 0.34, ease: "power3.out" })
            : null;

          const interactiveSelector =
            "a, button, [role='button'], .tt-branch-card, .tt-lenis-card, .tt-vcard, .tt-channel-tile";

          let cursorVisible = false;
          let lastHoverState = false;
          const onMouseMove = (e: MouseEvent) => {
            if (!cursorVisible) {
              cursorVisible = true;
              gsap.to(cursorOuter, { duration: 0.2, autoAlpha: 1, overwrite: "auto" });
            }
            moveDotX(e.clientX);
            moveDotY(e.clientY);
            if (moveRingX && moveRingY) {
              moveRingX(e.clientX);
              moveRingY(e.clientY);
            }
            const target = e.target as HTMLElement | null;
            const isHoveringInteractive = Boolean(target?.closest(interactiveSelector));
            if (cursorRing && isHoveringInteractive !== lastHoverState) {
              lastHoverState = isHoveringInteractive;
              cursorRing.classList.toggle("is-hovering", isHoveringInteractive);
            }
          };
          const onDocLeave = () => {
            cursorVisible = false;
            gsap.to(cursorOuter, { duration: 0.25, autoAlpha: 0, overwrite: "auto" });
          };
          document.addEventListener("mousemove", onMouseMove);
          document.addEventListener("mouseleave", onDocLeave);
          cleanups.push(() => {
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseleave", onDocLeave);
          });

          // Subtle Magnetic Hover Pull on primary CTAs (like lenis.dev buttons)
          const magnetSelectors = ".header-btn, .tt-sticky-cta-btn, .tt-btn-outline, .lets-talk-section .arrow-icon";
          document.querySelectorAll<HTMLElement>(magnetSelectors).forEach((btn) => {
            const onBtnMove = (e: MouseEvent) => {
              const r = btn.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
              const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
              gsap.to(btn, { x: dx, y: dy, duration: 0.35, ease: "power2.out" });
            };
            const onBtnLeave = () => {
              gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.5)" });
            };
            btn.addEventListener("mousemove", onBtnMove);
            btn.addEventListener("mouseleave", onBtnLeave);
            cleanups.push(() => {
              btn.removeEventListener("mousemove", onBtnMove);
              btn.removeEventListener("mouseleave", onBtnLeave);
            });
          });
        }
      });

      // J. Swiper for Testimonials slider
      if (window.Swiper) {
        document.querySelectorAll<HTMLElement>(".testimonial-slider-two").forEach((el) => {
          const instance = new window.Swiper(el, {
            slidesPerView: 1,
            spaceBetween: 30,
            loop: true,
            autoplay: { delay: 5500, disableOnInteraction: false },
            navigation: {
              nextEl: ".array-next",
              prevEl: ".array-prev",
            },
            breakpoints: {
              992: { slidesPerView: 2 },
            },
          });
          swiperInstances.push(instance);
        });
      }

      ScrollTrigger.refresh();
    };

    const startTimer = window.setTimeout(initEffects, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      if (retryTimer) window.clearTimeout(retryTimer);
      cleanups.forEach((fn) => fn());
      swiperInstances.forEach((s) => {
        try {
          s.destroy(true, true);
        } catch {}
      });
      if (ctx) {
        try {
          ctx.revert();
        } catch {}
      }
      if (window.ScrollTrigger) {
        window.ScrollTrigger.getAll().forEach((st: any) => st.kill(true));
      }
    };
  }, [pathname]);

  return null;
}
