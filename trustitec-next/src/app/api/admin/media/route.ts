import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb, type SiteMediaItem } from "@/lib/db";
import { listSiteMedia, removeManagedMediaFile, saveMediaImage } from "@/lib/media";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ media: listSiteMedia() });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const fd = await req.formData();
    const slotKey = String(fd.get("slot_key") || "").trim();
    const file = fd.get("file");

    if (!slotKey || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Image slot key and image file are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM site_media WHERE slot_key = ?")
      .get(slotKey) as unknown as SiteMediaItem | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Unknown image slot." }, { status: 404 });
    }

    const saved = await saveMediaImage(slotKey, file);

    // Clean up previous custom upload if any
    if (existing.current_url && existing.current_url !== existing.default_url) {
      removeManagedMediaFile(existing.current_url);
    }

    db.prepare(
      "UPDATE site_media SET current_url = ?, updated_at = datetime('now') WHERE slot_key = ?"
    ).run(saved.publicUrl, slotKey);

    const updated = {
      ...(db
        .prepare("SELECT * FROM site_media WHERE slot_key = ?")
        .get(slotKey) as unknown as SiteMediaItem),
    };

    return NextResponse.json({
      ok: true,
      item: updated,
      optimization: {
        optimized: saved.optimized,
        originalBytes: saved.originalBytes,
        optimizedBytes: saved.optimizedBytes,
        mediaType: saved.mediaType,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload image.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as { slot_key?: string };
    const slotKey = String(body.slot_key || "").trim();
    if (!slotKey) {
      return NextResponse.json({ error: "slot_key is required." }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM site_media WHERE slot_key = ?")
      .get(slotKey) as unknown as SiteMediaItem | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Unknown image slot." }, { status: 404 });
    }

    if (existing.current_url && existing.current_url !== existing.default_url) {
      removeManagedMediaFile(existing.current_url);
    }

    db.prepare(
      "UPDATE site_media SET current_url = default_url, updated_at = datetime('now') WHERE slot_key = ?"
    ).run(slotKey);

    const updated = {
      ...(db
        .prepare("SELECT * FROM site_media WHERE slot_key = ?")
        .get(slotKey) as unknown as SiteMediaItem),
    };

    return NextResponse.json({ ok: true, item: updated });
  } catch {
    return NextResponse.json({ error: "Failed to reset image." }, { status: 400 });
  }
}
