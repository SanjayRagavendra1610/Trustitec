import type { Metadata } from "next";
import HtmlContent from "@/components/HtmlContent";
import LenisHomeExperience from "@/components/LenisHomeExperience";
import { STATIC_PAGES } from "@/content/pages";

const page = STATIC_PAGES["home"];

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
};

const INTRO_MARKER = "<!-- Company Introduction -->";

export default function HomePage() {
  const splitIdx = page.html.indexOf(INTRO_MARKER);
  const topHeroAndPartners = splitIdx === -1 ? page.html : page.html.slice(0, splitIdx);

  return (
    <>
      <HtmlContent html={topHeroAndPartners} />
      <LenisHomeExperience />
    </>
  );
}
