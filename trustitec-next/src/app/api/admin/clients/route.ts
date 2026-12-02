import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb, type ClientLogo } from "@/lib/db";
import { removeManagedMediaFile, saveMediaImage } from "@/lib/media";
import { cleanText } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const logos = (
    db.prepare("SELECT * FROM client_logos ORDER BY sort_order ASC, id DESC").all() as unknown as ClientLogo[]
  ).map((r) => ({ ...r }));
  return NextResponse.json({ logos });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const fd = await req.formData();
    const name = cleanText(fd.get("name"), 120);
    const file = fd.get("file");

    if (!name) {
      return NextResponse.json({ error: "Client company name is required." }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select a client logo image (PNG, JPG, WEBP, SVG)." }, { status: 400 });
    }

    const saved = await saveMediaImage("client_logo", file);
    const db = getDb();
    const maxRow = db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM client_logos").get() as { m: number };
    const res = db
      .prepare("INSERT INTO client_logos (name, logo_url, active, sort_order) VALUES (?, ?, 1, ?)")
      .run(name, saved.publicUrl, (maxRow?.m || 0) + 1);

    const created = {
      ...(db.prepare("SELECT * FROM client_logos WHERE id = ?").get(Number(res.lastInsertRowid)) as unknown as ClientLogo),
    };

    return NextResponse.json(
      {
        ok: true,
        logo: created,
        optimization: {
          optimized: saved.optimized,
          originalBytes: saved.originalBytes,
          optimizedBytes: saved.optimizedBytes,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload client logo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as { id?: number; active?: number; name?: string };
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: "Valid client logo id is required." }, { status: 400 });

    const db = getDb();
    if (typeof body.active === "number") {
      db.prepare("UPDATE client_logos SET active = ? WHERE id = ?").run(body.active ? 1 : 0, id);
    }
    if (typeof body.name === "string" && body.name.trim()) {
      db.prepare("UPDATE client_logos SET name = ? WHERE id = ?").run(cleanText(body.name, 120), id);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as { id?: number };
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: "Valid client logo id is required." }, { status: 400 });

    const db = getDb();
    const existing = db.prepare("SELECT * FROM client_logos WHERE id = ?").get(id) as unknown as ClientLogo | undefined;
    if (existing?.logo_url) {
      removeManagedMediaFile(existing.logo_url);
    }
    db.prepare("DELETE FROM client_logos WHERE id = ?").run(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete client logo." }, { status: 400 });
  }
}
