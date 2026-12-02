import type { Metadata } from "next";
import InsightsClient from "@/components/InsightsClient";
import PageTitle from "@/components/PageTitle";
import { getDb, type InsightArticle } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insights & Resources – Mortgage, AI, Cloud & SaaS",
  description:
    "Read operational guides and insights on the US mortgage lifecycle, pre/post-closing audits, title search, property preservation, custom software, AI annotation and SaaS platforms.",
};

export default function InsightsPage() {
  const db = getDb();
  const articles = (
    db
      .prepare("SELECT * FROM insights_articles WHERE published = 1 ORDER BY id ASC")
      .all() as unknown as InsightArticle[]
  ).map((a) => ({ ...a }));

  return (
    <>
      <PageTitle
        title="Insights & Resources"
        crumbs={[{ label: "Home", href: "/" }, { label: "Insights" }]}
      />
      <InsightsClient articles={articles} />
    </>
  );
}
