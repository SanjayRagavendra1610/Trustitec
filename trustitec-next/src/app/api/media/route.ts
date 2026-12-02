import { NextResponse } from "next/server";
import { getSiteMediaMap } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET() {
  const map = getSiteMediaMap();
  return NextResponse.json(map, {
    headers: { "Cache-Control": "no-store" },
  });
}
