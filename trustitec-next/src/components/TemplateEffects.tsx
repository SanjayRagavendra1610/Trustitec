"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

declare global {
  interface Window {
    gsap?: any;
    ScrollTrigger?: any;
    SplitText?: any;
    Swiper?: any;
  }
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function TemplateEffects() {
  const pathname = usePathname();

  // Scroll-to-top button visibility & smooth hash anchor sync on SPA navigation
  useEffect(() => {
    const scrollBtn = document.querySelector(".scroll-to-top") as HTMLElement | null;
    const onScroll = () => {
      if (!scrollBtn) return;
      scrollBtn.style.display = window.scrollY >= 240 ? "block" : "none";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    let hashTimer: number | null = null;
    if (pathname !== "/services" && window.location.hash && window.location.hash.length > 1) {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      hashTimer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
      }, 140);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (hashTimer) window.clearTimeout(hashTimer);
    };
  }, [pathname]);

  // GSAP, ScrollTrigger, SplitText, Counters, Tilt, Cursor & Swiper re-initialization on route change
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
        retryTimer = window.setTimeout(initEffects, 120);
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
        // 1. Hero .sec-title-1 char animation (preserve word boundaries so words never split mid-word)
        const heroTitle = document.querySelector(".sec-title-1");
        if (heroTitle && SplitText) {
          try {
            const splitHero = new SplitText(heroTitle, {
              type: "words,chars",
              wordsClass: "tt-hero-word",
            });
            gsap.from(splitHero.chars, {
              rotate: 16,
              ease: "back.out(1.4)",
              opacity: 0,
              duration: 1.2,
              stagger: 0.04,
            });
            cleanups.push(() => {
              try {
                splitHero.revert();
              } catch {}
            });
          } catch {}
        }

        // 2. Hero .tilt_scale mouse parallax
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

        // 3. Split-text reveal animations
        document.querySelectorAll<HTMLElement>(".split-text").forEach((el) => {
          if (!SplitText) return;
          try {
            const sp = new SplitText(el, {
              type: "lines,words,chars",
              linesClass: "split-line",
            });
            gsap.set(el, { perspective: 400 });
            const fromX = el.classList.contains("split-in-right")
              ? 40
              : el.classList.contains("split-in-left")
              ? -40
              : 0;
            gsap.fromTo(
              sp.chars,
              { opacity: 0, x: fromX },
              {
                opacity: 1,
                x: 0,
                duration: 0.45,
                stagger: 0.015,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: el,
                  start: "top 90%",
                  once: true,
                },
              }
            );
            cleanups.push(() => {
              try {
                sp.revert();
              } catch {}
            });
          } catch {}
        });

        // 4. Inner Page-Title Sticky Fly-Through Scroll Zoom & Interactive Depth
        // Uses native CSS position: sticky inside .tt-pt-pin-wrap (NO GSAP pin-spacer DOM re-parenting!)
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
            introTl.fromTo(
              frameLayer,
              { opacity: 0, scale: 0.92 },
              { opacity: 1, scale: 1, duration: 0.95 },
              0.05
            );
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

          // Interactive mouse-follow spotlight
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
                scrub: 0.75,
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

        // 5. Milestones Stacking Cards (.tp-panel-pin on /about)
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

        // 6. Scroll-driven horizontal helpers
        document.querySelectorAll<HTMLElement>(".left-to-right-ani").forEach((el) => {
          gsap.fromTo(
            el,
            { x: -120 },
            {
              x: 0,
              duration: 1.4,
              scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 20%", scrub: 1.5 },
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

        // 7. Count-up numbers (.count-text)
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

        // 8. Custom cursor dot
        const cursorDot = document.getElementById("cursorDot");
        const cursorOuter = document.getElementById("cursor-outer");
        if (cursorDot && cursorOuter && window.matchMedia("(pointer: fine)").matches) {
          gsap.set(cursorDot, { xPercent: -50, yPercent: -50, width: 14, height: 14, opacity: 1 });
          const moveX = gsap.quickTo(cursorDot, "x", { duration: 0.2, ease: "power3.out" });
          const moveY = gsap.quickTo(cursorDot, "y", { duration: 0.2, ease: "power3.out" });

          const onMouseMove = (e: MouseEvent) => {
            gsap.to(cursorOuter, { duration: 0.2, autoAlpha: 1 });
            moveX(e.clientX);
            moveY(e.clientY);
          };
          const onDocLeave = () => gsap.to(cursorOuter, { duration: 0.25, autoAlpha: 0 });
          document.addEventListener("mousemove", onMouseMove);
          document.addEventListener("mouseleave", onDocLeave);
          cleanups.push(() => {
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseleave", onDocLeave);
          });
        }
      });

      // 9. Swiper for Testimonials slider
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
