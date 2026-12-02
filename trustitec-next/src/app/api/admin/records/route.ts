import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { deleteUploadedFile } from "@/lib/uploads";
import { ALLOWED_STATUSES, cleanText, isSafeHref } from "@/lib/validation";

type EntityType = "enquiry" | "quote" | "application" | "insight" | "role";

const TABLE_MAP: Record<EntityType, string> = {
  enquiry: "contact_enquiries",
  quote: "quote_requests",
  application: "career_applications",
  insight: "insights_articles",
  role: "career_roles",
};

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const entity = body.entity as EntityType;
    const db = getDb();

    if (entity === "insight") {
      const title = cleanText(body.title, 220);
      const category = cleanText(body.category, 100);
      const category_slug = cleanText(body.category_slug || "news", 60) || "news";
      const summary = cleanText(body.summary, 2000);
      const cta_label = cleanText(body.cta_label || "Learn More", 80) || "Learn More";
      const rawHref = cleanText(body.cta_href || "/services", 300) || "/services";
      const cta_href = isSafeHref(rawHref) ? rawHref : "/services";

      if (!title || !category || !summary) {
        return NextResponse.json({ error: "Title, category and summary are required." }, { status: 400 });
      }
      const res = db
        .prepare(
          `INSERT INTO insights_articles (title, category, category_slug, summary, cta_label, cta_href, published)
           VALUES (?, ?, ?, ?, ?, ?, 1)`
        )
        .run(title, category, category_slug, summary, cta_label, cta_href);
      return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
    }

    if (entity === "role") {
      const department = cleanText(body.department, 100);
      const title = cleanText(body.title, 160);
      const location = cleanText(body.location || "Perundurai / Coimbatore, India", 160) || "Perundurai / Coimbatore, India";
      const employment_type = cleanText(body.employment_type || "Full-Time", 60) || "Full-Time";
      if (!department || !title) {
        return NextResponse.json({ error: "Department and role title are required." }, { status: 400 });
      }
      const res = db
        .prepare(
          `INSERT INTO career_roles (department, title, location, employment_type, active)
           VALUES (?, ?, ?, ?, 1)`
        )
        .run(department, title, location, employment_type);
      return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
    }

    return NextResponse.json({ error: "Unsupported entity for creation." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const entity = body.entity as EntityType;
    const id = Number(body.id);
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ error: "Valid record id is required." }, { status: 400 });
    }

    const db = getDb();

    if (entity === "insight") {
      const title = cleanText(body.title, 220);
      const category = cleanText(body.category, 100);
      const category_slug = cleanText(body.category_slug || "news", 60) || "news";
      const summary = cleanText(body.summary, 2000);
      const cta_label = cleanText(body.cta_label || "Learn More", 80) || "Learn More";
      const rawHref = cleanText(body.cta_href || "/services", 300) || "/services";
      const cta_href = isSafeHref(rawHref) ? rawHref : "/services";

      if (!title || !category || !summary) {
        return NextResponse.json({ error: "Title, category and summary are required." }, { status: 400 });
      }
      db.prepare(
        `UPDATE insights_articles
         SET title = ?, category = ?, category_slug = ?, summary = ?, cta_label = ?, cta_href = ?
         WHERE id = ?`
      ).run(title, category, category_slug, summary, cta_label, cta_href, id);
      return NextResponse.json({ ok: true });
    }

    if (entity === "role") {
      const department = cleanText(body.department, 100);
      const title = cleanText(body.title, 160);
      const location = cleanText(body.location || "Perundurai / Coimbatore, India", 160) || "Perundurai / Coimbatore, India";
      const employment_type = cleanText(body.employment_type || "Full-Time", 60) || "Full-Time";
      if (!department || !title) {
        return NextResponse.json({ error: "Department and role title are required." }, { status: 400 });
      }
      db.prepare(
        `UPDATE career_roles
         SET department = ?, title = ?, location = ?, employment_type = ?
         WHERE id = ?`
      ).run(department, title, location, employment_type, id);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported entity for editing." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      entity?: EntityType;
      id?: number;
      status?: string;
      published?: number;
      active?: number;
    };
    if (!body.entity || !TABLE_MAP[body.entity] || !body.id) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const db = getDb();
    const table = TABLE_MAP[body.entity];

    if (body.entity === "insight" && typeof body.published === "number") {
      db.prepare(`UPDATE ${table} SET published = ? WHERE id = ?`).run(body.published ? 1 : 0, body.id);
      return NextResponse.json({ ok: true });
    }

    if (body.entity === "role" && typeof body.active === "number") {
      db.prepare(`UPDATE ${table} SET active = ? WHERE id = ?`).run(body.active ? 1 : 0, body.id);
      return NextResponse.json({ ok: true });
    }

    if (
      (body.entity === "enquiry" || body.entity === "quote" || body.entity === "application") &&
      typeof body.status === "string"
    ) {
      const nextStatus = body.status.trim();
      if (!ALLOWED_STATUSES[body.entity].has(nextStatus)) {
        return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
      }
      db.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(nextStatus, body.id);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as { entity?: EntityType; id?: number };
    if (!body.entity || !TABLE_MAP[body.entity] || !body.id) {
      return NextResponse.json({ error: "Invalid delete request." }, { status: 400 });
    }

    const db = getDb();

    if (body.entity === "quote") {
      const row = db
        .prepare("SELECT supporting_file_path FROM quote_requests WHERE id = ?")
        .get(body.id) as { supporting_file_path?: string } | undefined;
      if (row?.supporting_file_path) {
        deleteUploadedFile(row.supporting_file_path);
      }
    } else if (body.entity === "application") {
      const row = db
        .prepare("SELECT resume_file_path FROM career_applications WHERE id = ?")
        .get(body.id) as { resume_file_path?: string } | undefined;
      if (row?.resume_file_path) {
        deleteUploadedFile(row.resume_file_path);
      }
    }

    db.prepare(`DELETE FROM ${TABLE_MAP[body.entity]} WHERE id = ?`).run(body.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
}
