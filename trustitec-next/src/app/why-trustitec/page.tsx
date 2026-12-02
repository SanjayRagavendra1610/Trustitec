import type { Metadata } from "next";
import HtmlContent from "@/components/HtmlContent";
import PageTitle from "@/components/PageTitle";
import { STATIC_PAGES } from "@/content/pages";

const page = STATIC_PAGES["why-trustitec"];

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
};

export default function WhyTrustITecPage() {
  return (
    <>
      <PageTitle title={page.bannerTitle} crumbs={page.crumbs} />
      <HtmlContent html={page.html} />
    </>
  );
}
