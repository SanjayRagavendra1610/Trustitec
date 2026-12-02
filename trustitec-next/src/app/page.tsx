import type { Metadata } from "next";
import HtmlContent from "@/components/HtmlContent";
import { STATIC_PAGES } from "@/content/pages";

const page = STATIC_PAGES["home"];

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
};

export default function HomePage() {
  return <HtmlContent html={page.html} />;
}
