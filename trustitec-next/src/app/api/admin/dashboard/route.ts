import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listSiteMedia } from "@/lib/media";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const enquiries = db.prepare("SELECT * FROM contact_enquiries ORDER BY id DESC").all();
  const quotes = db.prepare("SELECT * FROM quote_requests ORDER BY id DESC").all();
  const applications = db.prepare("SELECT * FROM career_applications ORDER BY id DESC").all();
  const insights = db.prepare("SELECT * FROM insights_articles ORDER BY id DESC").all();
  const roles = db.prepare("SELECT * FROM career_roles ORDER BY department ASC, id DESC").all();
  const media = listSiteMedia();
  const clientLogos = db.prepare("SELECT * FROM client_logos ORDER BY sort_order ASC, id DESC").all();

  return NextResponse.json({
    adminEmail: session.email,
    stats: {
      totalEnquiries: enquiries.length,
      newEnquiries: enquiries.filter((r) => (r as { status: string }).status === "new").length,
      totalQuotes: quotes.length,
      newQuotes: quotes.filter((r) => (r as { status: string }).status === "new").length,
      totalApplications: applications.length,
      newApplications: applications.filter((r) => (r as { status: string }).status === "new").length,
      publishedInsights: insights.filter((r) => (r as { published: number }).published === 1).length,
      activeRoles: roles.filter((r) => (r as { active: number }).active === 1).length,
      totalMedia: media.length,
      customMedia: media.filter((m) => m.current_url !== m.default_url).length,
      totalClientLogos: clientLogos.length,
    },
    enquiries,
    quotes,
    applications,
    insights,
    roles,
    media,
    clientLogos,
  });
}
