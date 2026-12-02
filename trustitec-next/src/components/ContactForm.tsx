"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessId(null);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      full_name: String(fd.get("full_name") || ""),
      company_name: String(fd.get("company_name") || ""),
      business_email: String(fd.get("business_email") || ""),
      phone_number: String(fd.get("phone_number") || ""),
      country: String(fd.get("country") || ""),
      service_interested_in: String(fd.get("service_interested_in") || ""),
      estimated_volume: String(fd.get("estimated_volume") || ""),
      preferred_contact_method: String(fd.get("preferred_contact_method") || "Email"),
      message: String(fd.get("message") || ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please check required fields.");
      } else {
        setSuccessId(data.id);
        form.reset();
      }
    } catch {
      setError("Network error while submitting your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="tt-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_name">
            <i className="fa-solid fa-user tt-label-icon" />Full Name *
          </label>
          <input type="text" className="form-control" id="c_name" name="full_name" placeholder="Your full name" required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_company">
            <i className="fa-solid fa-building tt-label-icon" />Company Name *
          </label>
          <input type="text" className="form-control" id="c_company" name="company_name" placeholder="Your organization" required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_email">
            <i className="fa-solid fa-envelope tt-label-icon" />Business Email *
          </label>
          <input type="email" className="form-control" id="c_email" name="business_email" placeholder="name@company.com" required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_phone">
            <i className="fa-solid fa-phone tt-label-icon" />Phone Number *
          </label>
          <input type="tel" className="form-control" id="c_phone" name="phone_number" placeholder="+1 / +91 ..." required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_country">
            <i className="fa-solid fa-globe tt-label-icon" />Country *
          </label>
          <input type="text" className="form-control" id="c_country" name="country" placeholder="United States, India, UK..." required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_service">
            <i className="fa-solid fa-briefcase tt-label-icon" />Service Interested In *
          </label>
          <select className="form-select" id="c_service" name="service_interested_in" required>
            <option value="">Select a service</option>
            <option value="USA End-to-End Mortgage Services">USA End-to-End Mortgage Services</option>
            <option value="IT Services & Digital Transformation">IT Services &amp; Digital Transformation</option>
            <option value="Digital Marketing Services">Digital Marketing Services</option>
            <option value="Creative & Designing Services">Creative &amp; Designing Services</option>
            <option value="AI & LLM Data Services">AI &amp; LLM Data Services</option>
            <option value="Cloud Services">Cloud Services</option>
            <option value="SaaS Products">SaaS Products</option>
            <option value="24/7 Voice & Chat Support">24/7 Voice &amp; Chat Support</option>
            <option value="Transcription & Translation Services">Transcription &amp; Translation Services</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_volume">
            <i className="fa-solid fa-clock tt-label-icon" />Estimated Project Volume or Scope
          </label>
          <input type="text" className="form-control" id="c_volume" name="estimated_volume" placeholder="e.g., 500 files/month or custom web portal" />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c_method">
            <i className="fa-solid fa-headset tt-label-icon" />Preferred Contact Method
          </label>
          <select className="form-select" id="c_method" name="preferred_contact_method" defaultValue="Email">
            <option value="Email">Email</option>
            <option value="Phone Call">Phone Call</option>
            <option value="Video Consultation">Video Consultation</option>
          </select>
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="c_message">
            <i className="fa-solid fa-comments tt-label-icon" />Message *
          </label>
          <textarea
            className="form-control"
            id="c_message"
            name="message"
            rows={5}
            placeholder="Share your operational or technology requirements (please do not include confidential borrower PII or financial documents)"
            required
          />
        </div>
        <div className="col-12">
          <div className="form-check">
            <input className="form-check-input" type="checkbox" id="c_privacy" required />
            <label className="form-check-label" htmlFor="c_privacy">
              I acknowledge the{" "}
              <Link href="/legal#privacy-policy" className="text-white text-decoration-underline">
                Privacy Policy
              </Link>{" "}
              and consent to TrustITec Global IT Solutions Pvt Ltd processing this enquiry.
            </label>
          </div>
        </div>
        <div className="col-12 mt-3">
          <button
            type="submit"
            disabled={submitting}
            className="theme-btn-main border-0 bg-transparent p-0"
          >
            <span className="theme-btn-arrow-left"><i className="far fa-long-arrow-right" /></span>
            <span className="theme-btn">{submitting ? "Submitting..." : "Submit Enquiry"}</span>
            <span className="theme-btn-arrow-right"><i className="far fa-long-arrow-right" /></span>
          </button>
        </div>
      </div>

      {error && (
        <div
          className="mt-4 p-3 rounded"
          style={{
            background: "rgba(220, 53, 69, 0.14)",
            border: "1px solid rgba(220, 53, 69, 0.45)",
            color: "#ff9ea8",
          }}
        >
          {error}
        </div>
      )}

      {successId !== null && (
        <div className="tt-form-feedback" style={{ display: "block" }}>
          Thank you for contacting TrustITec Global IT Solutions Pvt Ltd. Your enquiry (Ref #{successId}) has been saved and routed to our solutions team. You can also email us directly at{" "}
          <a href="mailto:contact@globaltrustitec.com" className="text-white text-decoration-underline">
            contact@globaltrustitec.com
          </a>.
        </div>
      )}
    </form>
  );
}
