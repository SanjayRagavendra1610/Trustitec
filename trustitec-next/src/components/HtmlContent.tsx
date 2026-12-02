"use client";

import { useRouter } from "next/navigation";
import { MouseEvent, useEffect, useMemo, useRef } from "react";
import { useSiteMedia } from "./SiteMediaProvider";

interface HtmlContentProps {
  html: string;
}

const VIDEO_URL_RE = /\.(mp4|webm)(\?|$)/i;
const HERO_IMG_RE = /<img\b[^>]*class="[^"]*tt-hero-bg-img[^"]*"[^>]*>/i;

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function HtmlContent({ html }: HtmlContentProps) {
  const router = useRouter();
  const { byKey, overrides } = useSiteMedia();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const resolvedHtml = useMemo(() => {
    let out = html;

    // Handle Home Hero background slot directly (supports both MP4/WebM video and custom images)
    const heroMedia = byKey["hero_main"] || "/videos/trustitec-hero-bg.mp4";
    if (HERO_IMG_RE.test(out)) {
      const safeSrc = escapeAttr(heroMedia);
      if (VIDEO_URL_RE.test(heroMedia)) {
        out = out.replace(
          HERO_IMG_RE,
          `<video class="tt-hero-bg-video" src="${safeSrc}" poster="/images/trustitec-hero.jpg" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`
        );
      } else if (heroMedia && heroMedia !== "/images/trustitec-hero.jpg") {
        out = out.replace(HERO_IMG_RE, (imgTag) =>
          imgTag.replace(/src="[^"]*"/i, `src="${safeSrc}"`)
        );
      }
    }

    // Apply all other site media overrides safely (skip video URLs to avoid corrupting non-hero <img> tags)
    for (const [defUrl, curUrl] of Object.entries(overrides)) {
      if (!defUrl || !curUrl || defUrl === curUrl || VIDEO_URL_RE.test(curUrl)) continue;
      if (out.includes(defUrl)) {
        out = out.split(defUrl).join(curUrl);
      }
    }
    return out;
  }, [html, byKey, overrides]);

  // Ensure muted autoplay kicks off reliably after dangerouslySetInnerHTML mounts
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const videos = root.querySelectorAll<HTMLVideoElement>("video.tt-hero-bg-video");
    videos.forEach((video) => {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser blocked autoplay (e.g. Low Power Mode) — crisp poster image stays visible
        });
      }
    });
  }, [resolvedHtml]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest("a");
    if (!anchor) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const href = anchor.getAttribute("href");
    if (!href) return;
    if (
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("#") ||
      anchor.getAttribute("target") === "_blank"
    ) {
      return;
    }

    if (href.startsWith("/")) {
      e.preventDefault();
      router.push(href);
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: resolvedHtml }}
    />
  );
}
