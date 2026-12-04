"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useMediaUrl } from "./SiteMediaProvider";

interface Crumb {
  label: string;
  href?: string;
}

interface PageTitleProps {
  title: string;
  crumbs: Crumb[];
  eyebrow?: string;
}

const VIDEO_URL_RE = /\.(mp4|webm)(\?|$)/i;

export default function PageTitle({
  title,
  crumbs,
  eyebrow = "TrustITec Global IT Solutions",
}: PageTitleProps) {
  const bannerBg = useMediaUrl("page_title_bg", "/videos/trustitec-banner-bg.mp4");
  const isVideo = VIDEO_URL_RE.test(bannerBg);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!isVideo || !video) return;
    const tryPlay = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };
    tryPlay();

    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) tryPlay();
        else video.pause();
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [isVideo, bannerBg]);

  return (
    <div className="tt-pt-pin-wrap">
      <section
        className={`page-title${isVideo ? " tt-pt-has-video" : ""}`}
        style={isVideo ? undefined : { backgroundImage: `url(${bannerBg})` }}
      >
        <div
          className="tt-pt-bg"
          style={isVideo ? undefined : { backgroundImage: `url(${bannerBg})` }}
        >
          {isVideo && (
            <video
              ref={videoRef}
              className="tt-pt-bg-video"
              src={bannerBg}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
            />
          )}
        </div>
        <div className="tt-pt-spotlight" />
        <div className="tt-pt-grid" />
        <div className="tt-pt-frame" />
        <div className="tt-pt-ring" />
        <div className="tt-pt-ring-inner" />
        <div className="tt-pt-watermark" aria-hidden="true">
          {title}
        </div>

        <div className="auto-container">
          <div className="title-outer text-center">
            <div className="tt-pt-eyebrow">{eyebrow}</div>
            <h1 className="title">{title}</h1>
            <ul className="page-breadcrumb">
              {crumbs.map((c, idx) => (
                <li key={idx}>
                  {c.href ? <Link href={c.href}>{c.label}</Link> : c.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="tt-pt-scroll-cue" aria-hidden="true">
          <span>Scroll to explore</span>
          <i />
        </div>
      </section>
    </div>
  );
}
