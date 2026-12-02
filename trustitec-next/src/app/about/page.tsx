import type { Metadata } from "next";
import HtmlContent from "@/components/HtmlContent";
import OurClientsMarquee from "@/components/OurClientsMarquee";
import PageTitle from "@/components/PageTitle";
import { STATIC_PAGES } from "@/content/pages";
import { getDb, type ClientLogo } from "@/lib/db";

export const dynamic = "force-dynamic";

const page = STATIC_PAGES["about"];
const CLIENTS_SLOT = "<!-- TT_OUR_CLIENTS_SLOT -->";

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
};

export default function AboutPage() {
  const db = getDb();
  const clientLogos = (
    db
      .prepare("SELECT * FROM client_logos WHERE active = 1 ORDER BY sort_order ASC, id ASC")
      .all() as unknown as ClientLogo[]
  ).map((r) => ({ ...r }));

  const parts = page.html.split(CLIENTS_SLOT);

  return (
    <>
      <PageTitle title={page.bannerTitle} crumbs={page.crumbs} />
      {parts.length === 2 ? (
        <>
          <HtmlContent html={parts[0]} />
          <OurClientsMarquee logos={clientLogos} />
          <HtmlContent html={parts[1]} />
        </>
      ) : (
        <>
          <HtmlContent html={page.html} />
          <OurClientsMarquee logos={clientLogos} />
        </>
      )}
    </>
  );
}
