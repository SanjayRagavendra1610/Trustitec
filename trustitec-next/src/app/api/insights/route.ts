import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const articles = db
    .prepare("SELECT * FROM insights_articles WHERE published = 1 ORDER BY id ASC")
    .all();
  return NextResponse.json({ articles });
}
