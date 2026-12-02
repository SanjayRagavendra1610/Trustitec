"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

const IT_RELATED_SERVICES = new Set([
  "IT Services & Digital Transformation",
  "Cloud Services",
  "SaaS Products / Demo",
  "AI & LLM Data Services",
]);

export default function QuoteForm() {
  const [selectedService, setSelectedService] = useState("");
  const [showMortgageSpecs, setShowMortgageSpecs] = useState(false);
  const [showItSpecs, setShowItSpecs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  // Smart context pre-selection when arriving via #mortgage-quote or #it-quote
  useEffect(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash === "#mortgage-quote") {
      setSelectedService("USA End-to-End Mortgage Services");
      setShowMortgageSpecs(true);
      setShowItSpecs(false);
    } else if (hash === "#it-quote") {
      setSelectedService("IT Services & Digital Transformation");
      setShowItSpecs(true);
      setShowMortgageSpecs(false);
    }
  }, []);

  const handleServiceChange = (value: string) => {
    setSelectedService(value);
    if (value === "USA End-to-End Mortgage Services") {
      setShowMortgageSpecs(true);
      setShowItSpecs(false);
    } else if (IT_RELATED_SERVICES.has(value)) {
      setShowItSpecs(true);
      setShowMortgageSpecs(false);
    } else {
      setShowMortgageSpecs(false);
      setShowItSpecs(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessId(null);

    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit quote request. Please check your inputs.");
      } else {
        setSuccessId(data.id);
        form.reset();
        setSelectedService("");
        setShowMortgageSpecs(false);
        setShowItSpecs(false);
      }
    } catch {
      setError("Network error while submitting your quote request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="tt-form" onSubmit={handleSubmit} encType="multipart/form-data">
      <h4 className="text-white mb-3">1. Contact &amp; Company Information</h4>
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_name">Full Name *</label>
          <input type="text" className="form-control" id="q_name" name="full_name" placeholder="Your full name" required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_email">Business Email *</label>
          <input type="email" className="form-control" id="q_email" name="business_email" placeholder="name@company.com" required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_phone">Phone Number *</label>
          <input type="tel" className="form-control" id="q_phone" name="phone" placeholder="+1 / +91 ..." required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_company">Company Name *</label>
          <input type="text" className="form-control" id="q_company" name="company" placeholder="Company name" required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_industry">Industry *</label>
          <select className="form-select" id="q_industry" name="industry" required>
            <option value="">Select industry</option>
            <option>Mortgage &amp; Financial Services</option>
            <option>Real Estate</option>
            <option>Banking &amp; Financial Operations</option>
            <option>Education</option>
            <option>Healthcare</option>
            <option>Retail &amp; E-commerce</option>
            <option>IT &amp; Technology</option>
            <option>Professional Services</option>
            <option>Startups</option>
            <option>Media &amp; Marketing</option>
            <option>Other</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_service">Service Selection *</label>
          <select
            className="form-select"
            id="q_service"
            name="service"
            value={selectedService}
            onChange={(e) => handleServiceChange(e.target.value)}
            required
          >
            <option value="">Select primary service</option>
            <option value="USA End-to-End Mortgage Services">USA End-to-End Mortgage Services</option>
            <option value="IT Services & Digital Transformation">IT Services &amp; Digital Transformation</option>
            <option value="Digital Marketing Services">Digital Marketing Services</option>
            <option value="Creative & Designing Services">Creative &amp; Designing Services</option>
            <option value="AI & LLM Data Services">AI &amp; LLM Data Services</option>
            <option value="Cloud Services">Cloud Services</option>
            <option value="SaaS Products / Demo">SaaS Products / Demo</option>
            <option value="24/7 Voice & Chat Support">24/7 Voice &amp; Chat Support</option>
            <option value="Transcription & Translation Services">Transcription &amp; Translation Services</option>
          </select>
        </div>
      </div>

      <h4 className="text-white mb-3 pt-3 border-top" style={{ borderColor: "var(--trustitec-border)" }}>
        2. Project / Process Scope &amp; Delivery
      </h4>
      <div className="row g-3 mb-4">
        <div className="col-12">
          <label className="form-label" htmlFor="q_desc">Project / Process Description *</label>
          <textarea className="form-control" id="q_desc" name="description" rows={4} placeholder="Describe your operational workflows, goals or technical deliverables" required />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="q_volume">Expected Volume</label>
          <input type="text" className="form-control" id="q_volume" name="expected_volume" placeholder="e.g., 500 files/mo, 10k labels" />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="q_tat">Required Turnaround Time (TAT)</label>
          <input type="text" className="form-control" id="q_tat" name="required_tat" placeholder="e.g., 24 hours, 48 hours, milestone" />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="q_delivery">Preferred Delivery Model</label>
          <select className="form-select" id="q_delivery" name="delivery_model">
            <option value="">Select model</option>
            <option>Dedicated Team</option>
            <option>Per-File / Transaction-Based</option>
            <option>Project-Based</option>
            <option>Process-Based / Hybrid</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_start">Expected Start Date</label>
          <input type="date" className="form-control" id="q_start" name="start_date" />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="q_docs">Supporting Documents (RFP / Scope — No PII)</label>
          <input type="file" className="form-control" id="q_docs" name="supporting_docs" accept=".pdf,.doc,.docx,.xlsx,.pptx,.txt" />
        </div>
      </div>

      {/* Optional Specification Toggles */}
      <div className="d-flex flex-wrap gap-2 pt-3 mb-3 border-top" style={{ borderColor: "var(--trustitec-border)" }}>
        <button
          type="button"
          className={`tt-pill${showMortgageSpecs ? " active" : ""}`}
          onClick={() => setShowMortgageSpecs((v) => !v)}
        >
          <i className={`fa-regular ${showMortgageSpecs ? "fa-check" : "fa-plus"} me-2`} />
          US Mortgage Specifications
        </button>
        <button
          type="button"
          className={`tt-pill${showItSpecs ? " active" : ""}`}
          onClick={() => setShowItSpecs((v) => !v)}
        >
          <i className={`fa-regular ${showItSpecs ? "fa-check" : "fa-plus"} me-2`} />
          IT &amp; Cloud Specifications
        </button>
      </div>

      {/* Mortgage Specifications */}
      <div
        className="tt-anchor-target pt-2 mb-4"
        id="mortgage-quote"
        style={{ display: showMortgageSpecs ? "block" : "none" }}
      >
        <span className="tt-badge mb-2">US Mortgage Services</span>
        <h4 className="text-white mb-3">3. Mortgage Quote Specifications</h4>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" htmlFor="mq_process">Process Required</label>
            <input type="text" className="form-control" id="mq_process" name="mortgage_process" placeholder="Origination, Title Search, Pre-Closing, Settlement, Post-Closing, Preservation..." />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="mq_files">Estimated Files Per Month</label>
            <input type="text" className="form-control" id="mq_files" name="files_per_month" placeholder="e.g., 250 – 1,000 files/month" />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="mq_loantype">Loan Type</label>
            <input type="text" className="form-control" id="mq_loantype" name="loan_type" placeholder="Conventional, FHA, VA, Refinance, Commercial, HELOC..." />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="mq_software">Current Software / Platform</label>
            <input type="text" className="form-control" id="mq_software" name="mortgage_platform" placeholder="LOS, title production or servicing platform" />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="mq_tat">Required Mortgage TAT</label>
            <input type="text" className="form-control" id="mq_tat" name="mortgage_tat" placeholder="e.g., Same-day / 24h / 48h" />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="mq_qc">Quality-Control Requirements</label>
            <input type="text" className="form-control" id="mq_qc" name="mortgage_qc" placeholder="Audit checklist / QC checkpoints" />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="mq_engagement">Engagement Preference</label>
            <select className="form-select" id="mq_engagement" name="mortgage_engagement">
              <option value="">Select preference</option>
              <option>Dedicated Team</option>
              <option>Per-File Pricing</option>
              <option>Hybrid Model</option>
            </select>
          </div>
        </div>
      </div>

      {/* IT Specifications */}
      <div
        className="tt-anchor-target pt-2 mb-4"
        id="it-quote"
        style={{ display: showItSpecs ? "block" : "none" }}
      >
        <span className="tt-badge mb-2">IT, Cloud &amp; Software Projects</span>
        <h4 className="text-white mb-3">4. IT &amp; Digital Quote Specifications</h4>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" htmlFor="iq_type">Project Type</label>
            <input type="text" className="form-control" id="iq_type" name="it_project_type" placeholder="Custom Software, Web App, Mobile App, SaaS, ERP/CRM, Cloud..." />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="iq_tech">Existing Technology</label>
            <input type="text" className="form-control" id="iq_tech" name="existing_tech" placeholder="Current stack, database or legacy systems" />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="iq_integrations">Integrations</label>
            <input type="text" className="form-control" id="iq_integrations" name="integrations" placeholder="Payment gateways, CRM, ERP, REST APIs..." />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="iq_platform">Platform Preference</label>
            <input type="text" className="form-control" id="iq_platform" name="platform_preference" placeholder="Web, Android, iOS, AWS, Azure..." />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="iq_timeline">Target Timeline</label>
            <input type="text" className="form-control" id="iq_timeline" name="it_timeline" placeholder="e.g., 8–12 weeks / Q3 launch" />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="iq_support">Support Requirements</label>
            <input type="text" className="form-control" id="iq_support" name="it_support" placeholder="Maintenance, SLA monitoring, ongoing enhancements" />
          </div>
        </div>
      </div>

      <div className="tt-note-box mb-4">
        <strong>Security Reminder:</strong> Do not upload confidential borrower information, property
        records or personal financial documents via this public quote form. Dedicated secure exchange
        channels are provisioned during client onboarding.
      </div>

      <div className="form-check mb-4">
        <input className="form-check-input" type="checkbox" id="q_privacy" required />
        <label className="form-check-label" htmlFor="q_privacy">
          I agree to the{" "}
          <Link href="/legal#privacy-policy" className="text-white text-decoration-underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/legal#terms" className="text-white text-decoration-underline">
            Terms &amp; Conditions
          </Link>
          .
        </label>
      </div>

      <button type="submit" disabled={submitting} className="theme-btn-main border-0 bg-transparent p-0">
        <span className="theme-btn-arrow-left"><i className="far fa-long-arrow-right" /></span>
        <span className="theme-btn">{submitting ? "Submitting..." : "Submit Quote Request"}</span>
        <span className="theme-btn-arrow-right"><i className="far fa-long-arrow-right" /></span>
      </button>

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
          Thank you! Your business quote request (Ref #{successId}) has been recorded securely. Our
          solutions team will review your requirements and reach out promptly—you may also email{" "}
          <a href="mailto:contact@globaltrustitec.com" className="text-white text-decoration-underline">
            contact@globaltrustitec.com
          </a>
          .
        </div>
      )}
    </form>
  );
}
