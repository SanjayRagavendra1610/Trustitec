import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { saveUploadedFile } from "@/lib/uploads";
import { cleanText, isValidEmail } from "@/lib/validation";

export async function GET() {
  const db = getDb();
  const roles = db
    .prepare("SELECT * FROM career_roles WHERE active = 1 ORDER BY department ASC, id ASC")
    .all();
  return NextResponse.json({ roles });
}

export async function POST(req: Request) {
  const limit = checkRateLimit("careers_form", getClientIp(req), 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many applications submitted. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }
  try {
    const form = await req.formData();
    const val = (key: string, maxLen = 300) => cleanText(form.get(key), maxLen);

    const full_name = val("full_name", 120);
    const email = val("email", 254).toLowerCase();
    const mobile_number = val("mobile_number", 40);
    const current_location = val("current_location", 160);
    const position = val("position", 160);
    const experience = val("experience", 80);
    const skills = val("skills", 500);

    if (!full_name || !email || !mobile_number || !current_location || !position || !experience || !skills) {
      return NextResponse.json({ error: "Please fill in all required application fields." }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const fileField = form.get("resume");
    const uploaded = fileField instanceof File ? await saveUploadedFile(fileField, "resume") : null;
    if (!uploaded) {
      return NextResponse.json({ error: "Please attach your resume (PDF, DOC, or DOCX)." }, { status: 400 });
    }

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO career_applications (
          full_name, email, mobile_number, current_location, position, experience, skills,
          current_salary, expected_salary, notice_period, resume_file_name, resume_file_path, additional_message
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        full_name,
        email,
        mobile_number,
        current_location,
        position,
        experience,
        skills,
        val("current_salary", 80),
        val("expected_salary", 80),
        val("notice_period", 80),
        uploaded.originalName,
        uploaded.storedName,
        val("additional_message", 3000)
      );

    return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unable to submit career application.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
