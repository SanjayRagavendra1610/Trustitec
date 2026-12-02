import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { saveUploadedFile } from "@/lib/uploads";
import { cleanText, isValidEmail } from "@/lib/validation";

export async function POST(req: Request) {
  const limit = checkRateLimit("quote_form", getClientIp(req), 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many quote requests submitted. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }
  try {
    const form = await req.formData();
    const val = (key: string, maxLen = 300) => cleanText(form.get(key), maxLen);

    const full_name = val("full_name", 120);
    const business_email = val("business_email", 254).toLowerCase();
    const phone = val("phone", 40);
    const company = val("company", 160);
    const industry = val("industry", 120);
    const service = val("service", 160);
    const description = val("description", 5000);

    if (!full_name || !business_email || !phone || !company || !industry || !service || !description) {
      return NextResponse.json({ error: "Please complete all required quote fields." }, { status: 400 });
    }
    if (!isValidEmail(business_email)) {
      return NextResponse.json({ error: "Please enter a valid business email address." }, { status: 400 });
    }

    const fileField = form.get("supporting_docs");
    const uploaded = fileField instanceof File ? await saveUploadedFile(fileField, "quote") : null;

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO quote_requests (
          full_name, business_email, phone, company, industry, service, description,
          expected_volume, required_tat, delivery_model, start_date,
          supporting_file_name, supporting_file_path,
          mortgage_process, files_per_month, loan_type, mortgage_platform, mortgage_tat, mortgage_qc, mortgage_engagement,
          it_project_type, existing_tech, integrations, platform_preference, it_timeline, it_support
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        full_name,
        business_email,
        phone,
        company,
        industry,
        service,
        description,
        val("expected_volume", 160),
        val("required_tat", 120),
        val("delivery_model", 100),
        val("start_date", 40),
        uploaded?.originalName || "",
        uploaded?.storedName || "",
        val("mortgage_process", 300),
        val("files_per_month", 120),
        val("loan_type", 200),
        val("mortgage_platform", 200),
        val("mortgage_tat", 120),
        val("mortgage_qc", 200),
        val("mortgage_engagement", 100),
        val("it_project_type", 200),
        val("existing_tech", 200),
        val("integrations", 250),
        val("platform_preference", 200),
        val("it_timeline", 120),
        val("it_support", 200)
      );

    return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unable to submit quote request.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
