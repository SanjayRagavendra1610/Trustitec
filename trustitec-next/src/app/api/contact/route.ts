import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { cleanText, isValidEmail } from "@/lib/validation";

export async function POST(req: Request) {
  const limit = checkRateLimit("contact_form", getClientIp(req), 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many enquiries submitted. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const full_name = cleanText(body.full_name, 120);
    const company_name = cleanText(body.company_name, 160);
    const business_email = cleanText(body.business_email, 254).toLowerCase();
    const phone_number = cleanText(body.phone_number, 40);
    const country = cleanText(body.country, 80);
    const service_interested_in = cleanText(body.service_interested_in, 160);
    const estimated_volume = cleanText(body.estimated_volume, 200);
    const preferred_contact_method = cleanText(body.preferred_contact_method || "Email", 40) || "Email";
    const message = cleanText(body.message, 4000);

    if (!full_name || !company_name || !business_email || !phone_number || !country || !service_interested_in || !message) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }
    if (!isValidEmail(business_email)) {
      return NextResponse.json({ error: "Please enter a valid business email address." }, { status: 400 });
    }

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO contact_enquiries
         (full_name, company_name, business_email, phone_number, country, service_interested_in, estimated_volume, preferred_contact_method, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        full_name,
        company_name,
        business_email,
        phone_number,
        country,
        service_interested_in,
        estimated_volume,
        preferred_contact_method,
        message
      );

    return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json({ error: "Unable to submit enquiry right now." }, { status: 400 });
  }
}
