"use client";

import { createContext, useContext } from "react";
import type { SiteMediaMap } from "@/lib/media";

const SiteMediaContext = createContext<SiteMediaMap>({
  byKey: {},
  overrides: {},
});

export function SiteMediaProvider({
  initialMedia,
  children,
}: {
  initialMedia: SiteMediaMap;
  children: React.ReactNode;
}) {
  return (
    <SiteMediaContext.Provider value={initialMedia}>
      {children}
    </SiteMediaContext.Provider>
  );
}

export function useSiteMedia(): SiteMediaMap {
  return useContext(SiteMediaContext);
}

export function useMediaUrl(slotKey: string, fallbackUrl: string): string {
  const { byKey } = useSiteMedia();
  return byKey[slotKey] || fallbackUrl;
}
