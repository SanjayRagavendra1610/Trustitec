import { NextResponse } from "next/server";
import { getDb, type ClientLogo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const logos = (
    db
      .prepare("SELECT * FROM client_logos WHERE active = 1 ORDER BY sort_order ASC, id ASC")
      .all() as unknown as ClientLogo[]
  ).map((r) => ({ ...r }));
  return NextResponse.json({ logos });
}
