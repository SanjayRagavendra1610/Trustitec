import type { Metadata } from "next";
import PageTitle from "@/components/PageTitle";
import ServiceSearchResults from "@/components/ServiceSearchResults";
import ServicesHub from "@/components/ServicesHub";
import { STATIC_PAGES } from "@/content/pages";

const page = STATIC_PAGES["services"];

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q || "").trim();

  return (
    <>
      <PageTitle title={page.bannerTitle} crumbs={page.crumbs} />
      {query && <ServiceSearchResults query={query} />}
      <ServicesHub standardsHtml={page.html} />
    </>
  );
}
