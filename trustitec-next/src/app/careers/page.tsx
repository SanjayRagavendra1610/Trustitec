import type { Metadata } from "next";
import CareersClient from "@/components/CareersClient";
import PageTitle from "@/components/PageTitle";
import { getDb, type CareerRole } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers at TrustITec – Mortgage, IT, Digital & AI Roles",
  description:
    "Explore career opportunities across Mortgage Operations, IT & Development, Digital & Creative, and AI & Data at TrustITec Global IT Solutions Pvt Ltd.",
};

export default function CareersPage() {
  const db = getDb();
  const roles = (
    db
      .prepare("SELECT * FROM career_roles WHERE active = 1 ORDER BY id ASC")
      .all() as unknown as CareerRole[]
  ).map((r) => ({ ...r }));

  return (
    <>
      <PageTitle
        title="Careers at TrustITec"
        crumbs={[{ label: "Home", href: "/" }, { label: "Careers" }]}
      />
      <CareersClient roles={roles} />
    </>
  );
}
