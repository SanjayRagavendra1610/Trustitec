"use client";

import { useEffect, useRef } from "react";
import { subscribeLenisScroll } from "@/lib/lenisBus";

export default function ScrollProgressBar() {
  const fillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;

    const unsubscribe = subscribeLenisScroll(({ progress }) => {
      const clamped = progress < 0 ? 0 : progress > 1 ? 1 : progress;
      fill.style.transform = `scaleX(${clamped.toFixed(4)})`;
    });

    return unsubscribe;
  }, []);

  return (
    <div className="tt-scroll-progress" aria-hidden="true">
      <div
        ref={fillRef}
        className="tt-scroll-progress-fill"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
