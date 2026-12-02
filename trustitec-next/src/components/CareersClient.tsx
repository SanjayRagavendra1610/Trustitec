"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { CareerRole } from "@/lib/db";

interface CareersClientProps {
  roles: CareerRole[];
}

interface DeptVisualMeta {
  image: string;
  icon: string;
  summary: string;
}

const DEPT_VISUALS: Record<string, DeptVisualMeta> = {
  "Mortgage Operations": {
    image: "/images/ai/case-mortgage.jpg",
    icon: "fa-solid fa-landmark",
    summary:
      "Drive end-to-end US mortgage origination, title examination, settlement coordination, QC audits and property preservation workflows.",
  },
  "IT & Development": {
    image: "/images/ai/case-it-saas.jpg",
    icon: "fa-solid fa-code",
    summary:
      "Architect modern full-stack web & mobile apps, enterprise ERP/CRM/HRMS platforms, API integrations and cloud-native infrastructure.",
  },
  "Digital & Creative": {
    image: "/images/services/creative-design.jpg",
    icon: "fa-solid fa-palette",
    summary:
      "Craft high-impact corporate brand identities, SEO & paid growth campaigns, UI/UX interfaces and motion visuals for global brands.",
  },
  "AI & Data": {
    image: "/images/ai/case-ai-llm.jpg",
    icon: "fa-solid fa-microchip",
    summary:
      "Power intelligent AI & LLM systems with precision multi-modal annotation, dataset engineering and human-in-the-loop quality review.",
  },
};

function getDeptVisual(dept: string): DeptVisualMeta {
  if (DEPT_VISUALS[dept]) return DEPT_VISUALS[dept];
  const lower = dept.toLowerCase();
  if (lower.includes("mortgage")) return DEPT_VISUALS["Mortgage Operations"];
  if (lower.includes("it") || lower.includes("dev") || lower.includes("tech"))
    return DEPT_VISUALS["IT & Development"];
  if (lower.includes("digital") || lower.includes("creative") || lower.includes("market"))
    return DEPT_VISUALS["Digital & Creative"];
  if (lower.includes("ai") || lower.includes("data")) return DEPT_VISUALS["AI & Data"];
  return {
    image: "/images/trustitec-about.jpg",
    icon: "fa-solid fa-briefcase",
    summary:
      "Collaborate with cross-functional global teams delivering structured operations and enterprise technology solutions.",
  };
}

export default function CareersClient({ roles }: CareersClientProps) {
  const [selectedPosition, setSelectedPosition] = useState("");
  const [activeDeptIdx, setActiveDeptIdx] = useState<number | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  const departments = useMemo(() => {
    const map = new Map<string, CareerRole[]>();
    for (const r of roles) {
      const list = map.get(r.department) || [];
      list.push(r);
      map.set(r.department, list);
    }
    return Array.from(map.entries()).map(([name, deptRoles], idx) => ({
      name,
      roles: deptRoles,
      index: idx,
      code: String(idx + 1).padStart(2, "0"),
      visual: getDeptVisual(name),
    }));
  }, [roles]);

  // Smooth staggered scroll-reveal IntersectionObserver
  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".tt-vcard[data-card-id]");
    if (!cards.length) return;

    if (typeof IntersectionObserver === "undefined") {
      const all: Record<string, boolean> = {};
      cards.forEach((c) => {
        if (c.dataset.cardId) all[c.dataset.cardId] = true;
      });
      setRevealedIds(all);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: string[] = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.cardId;
            if (id) newlyVisible.push(id);
            observer.unobserve(entry.target);
          }
        });
        if (newlyVisible.length > 0) {
          setRevealedIds((prev) => {
            const next = { ...prev };
            newlyVisible.forEach((id) => {
              next[id] = true;
            });
            return next;
          });
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [departments.length]);

  // Body scroll lock + keyboard navigation while drawer is open
  useEffect(() => {
    if (activeDeptIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveDeptIdx(null);
      if (e.key === "ArrowRight" && departments.length > 0) {
        setActiveDeptIdx((prev) => (prev === null ? 0 : (prev + 1) % departments.length));
      }
      if (e.key === "ArrowLeft" && departments.length > 0) {
        setActiveDeptIdx((prev) =>
          prev === null ? 0 : (prev - 1 + departments.length) % departments.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeDeptIdx, departments.length]);

  const activeDept = activeDeptIdx !== null ? departments[activeDeptIdx] || null : null;

  const handleApplyClick = (title: string) => {
    setSelectedPosition(title);
    setActiveDeptIdx(null);
    window.setTimeout(() => {
      const el = document.getElementById("apply");
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }, 120);
  };

  const handleJumpToApply = () => {
    setActiveDeptIdx(null);
    window.setTimeout(() => {
      const el = document.getElementById("apply");
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }, 120);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessId(null);

    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit your application. Please verify required fields.");
      } else {
        setSuccessId(data.id);
        form.reset();
        setSelectedPosition("");
      }
    } catch {
      setError("Network error while submitting your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="section-padding tt-section-main">
        <div className="container">
          <div className="tt-explorer-header mb-5">
            <div className="tt-explorer-header-left">
              <div className="tt-explorer-eyebrow">
                <span className="tt-explorer-eyebrow-line" />
                <span>Join Our Global Team</span>
              </div>
              <h2 className="tt-explorer-headline">Build Your Career With TrustITec</h2>
              <p className="tt-explorer-intro">
                Explore open career tracks across US mortgage operations, software engineering,
                digital &amp; creative, and AI data — click any department to view open roles and
                apply directly.
              </p>
            </div>
            <div className="tt-explorer-stats">
              <span className="tt-explorer-stat">{departments.length} Departments</span>
              <span className="tt-explorer-stat">
                <span className="tt-explorer-stat-dot" aria-hidden="true">·</span>
                {roles.length} Active Openings
              </span>
              <span className="tt-explorer-stat">
                <span className="tt-explorer-stat-dot" aria-hidden="true">·</span>
                India &amp; USA
              </span>
            </div>
          </div>

          {/* Animated Visual Department Cards Grid */}
          <div className="tt-careers-grid mb-4">
            {departments.map((dept, idx) => {
              const cardId = `dept-${dept.code}`;
              const isRevealed = !!revealedIds[cardId];
              const staggerMs = (idx % 2) * 95;
              const previews = dept.roles.slice(0, 3);
              const extraCount = Math.max(0, dept.roles.length - previews.length);

              return (
                <article
                  key={dept.name}
                  data-card-id={cardId}
                  role="button"
                  tabIndex={0}
                  className={`tt-vcard${isRevealed ? " is-visible" : ""}`}
                  style={{ transitionDelay: isRevealed ? `${staggerMs}ms` : "0ms" }}
                  onClick={() => setActiveDeptIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveDeptIdx(idx);
                    }
                  }}
                >
                  {/* Visual Image Header */}
                  <div className="tt-vcard-media">
                    <img src={dept.visual.image} alt={dept.name} loading="lazy" />
                    <div className="tt-vcard-scrim" />
                    <div className="tt-vcard-media-top">
                      <span className="tt-vcard-code">DEPT {dept.code}</span>
                      <span className="tt-vcard-icon">
                        <i className={dept.visual.icon} />
                      </span>
                    </div>
                    <div className="tt-vcard-wf-tag">
                      <i className="fa-solid fa-briefcase" />
                      <span>
                        {dept.roles.length} {dept.roles.length === 1 ? "Open Role" : "Open Roles"}
                      </span>
                    </div>
                  </div>

                  {/* Compact Card Body */}
                  <div className="tt-vcard-body">
                    <h3 className="tt-vcard-title">{dept.name}</h3>
                    <p className="tt-vcard-summary">{dept.visual.summary}</p>

                    <ul className="tt-vcard-highlights">
                      {previews.map((r) => (
                        <li key={r.id}>
                          <i className="fa-solid fa-check" />
                          <span>{r.title}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="tt-vcard-footer">
                      <span className="tt-vcard-cta">
                        <span>Explore All {dept.roles.length} Roles</span>
                        <i className="fa-solid fa-arrow-right" />
                      </span>
                      {extraCount > 0 && <span className="tt-vcard-more">+{extraCount} more</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Silky Right-Side Slide-Over Drawer for Department Open Roles */}
      {activeDept && (
        <div
          className="tt-drawer-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeDept.name} Open Roles`}
          onClick={() => setActiveDeptIdx(null)}
        >
          <div
            className="tt-drawer-panel"
            key={activeDept.name}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Hero Visual Top */}
            <div className="tt-drawer-hero">
              <img src={activeDept.visual.image} alt={activeDept.name} />
              <div className="tt-drawer-hero-scrim" />
              <button
                type="button"
                className="tt-drawer-close"
                aria-label="Close department roles"
                onClick={() => setActiveDeptIdx(null)}
              >
                <i className="fa-solid fa-times" />
              </button>
              <div className="tt-drawer-hero-content">
                <div className="tt-drawer-kicker">
                  <i className={`${activeDept.visual.icon} me-2`} />
                  Department {activeDept.code} &nbsp;·&nbsp; {activeDept.roles.length} Open Roles
                </div>
                <h3 className="tt-drawer-title">{activeDept.name}</h3>
              </div>
            </div>

            {/* Scrollable Roles List */}
            <div className="tt-drawer-body">
              <p className="tt-drawer-summary">{activeDept.visual.summary}</p>

              <div className="tt-cap-block-title">
                Open Positions — Click Apply to Pre-Fill Application Form
              </div>

              <div className="tt-career-roles-stack">
                {activeDept.roles.map((role) => (
                  <div key={role.id} className="tt-career-role-row">
                    <div className="tt-career-role-info">
                      <h4 className="tt-career-role-title">{role.title}</h4>
                      <div className="tt-career-role-meta">
                        <span>
                          <i className="fa-solid fa-location-dot" />
                          {role.location || "India / USA"}
                        </span>
                        <span>
                          <i className="fa-solid fa-clock" />
                          {role.employment_type || "Full-Time"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tt-career-apply-btn"
                      onClick={() => handleApplyClick(role.title)}
                    >
                      <span>Apply Now</span>
                      <i className="fa-solid fa-arrow-right" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div className="tt-drawer-footer">
              <button
                type="button"
                className="tt-drawer-nav"
                onClick={() =>
                  setActiveDeptIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + departments.length) % departments.length
                  )
                }
              >
                <i className="fa-solid fa-arrow-left" />
                <span>Prev Dept</span>
              </button>

              <button
                type="button"
                className="tt-stage-cta border-0"
                onClick={handleJumpToApply}
              >
                <span>Go to Application Form</span>
                <i className="fa-solid fa-arrow-right" />
              </button>

              <button
                type="button"
                className="tt-drawer-nav"
                onClick={() =>
                  setActiveDeptIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % departments.length
                  )
                }
              >
                <span>Next Dept</span>
                <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application Form Section */}
      <section className="section-padding tt-section-alt" id="apply">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="tt-card">
                <div className="tt-contact-card-top">
                  <span className="tt-contact-icon-box">
                    <i className="fa-solid fa-paper-plane" />
                  </span>
                  <span className="tt-badge">Application Form</span>
                </div>
                <h3 className="mb-2">Apply to Join TrustITec</h3>
                <p className="mb-4">
                  Submit your application below or email your resume directly to{" "}
                  <a
                    href="mailto:hr@globaltrustitec.com"
                    className="text-white text-decoration-underline"
                  >
                    hr@globaltrustitec.com
                  </a>
                  .
                </p>

                <form className="tt-form" onSubmit={handleSubmit} encType="multipart/form-data">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="hr_name">
                        <i className="fa-solid fa-user tt-label-icon" />Full Name *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_name"
                        name="full_name"
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="hr_email">
                        <i className="fa-solid fa-envelope tt-label-icon" />Email Address *
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        id="hr_email"
                        name="email"
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="hr_mobile">
                        <i className="fa-solid fa-phone tt-label-icon" />Mobile Number *
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        id="hr_mobile"
                        name="mobile_number"
                        placeholder="+91 / +1 ..."
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="hr_location">
                        <i className="fa-solid fa-location-dot tt-label-icon" />Current Location *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_location"
                        name="current_location"
                        placeholder="City, State, Country"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="hr_position">
                        <i className="fa-solid fa-briefcase tt-label-icon" />Position Applied For *
                      </label>
                      <select
                        className="form-select"
                        id="hr_position"
                        name="position"
                        value={selectedPosition}
                        onChange={(e) => setSelectedPosition(e.target.value)}
                        required
                      >
                        <option value="">Select position</option>
                        {departments.map((dept) => (
                          <optgroup label={dept.name} key={dept.name}>
                            {dept.roles.map((r) => (
                              <option key={r.id} value={r.title}>
                                {r.title}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="hr_exp">
                        <i className="fa-solid fa-clock tt-label-icon" />Years of Experience *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_exp"
                        name="experience"
                        placeholder="e.g., 2 years / Fresher"
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label" htmlFor="hr_skills">
                        <i className="fa-solid fa-code tt-label-icon" />Relevant Skills *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_skills"
                        name="skills"
                        placeholder="Key tools, technologies or mortgage process skills"
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label" htmlFor="hr_curr_sal">
                        Current Salary (Optional)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_curr_sal"
                        name="current_salary"
                        placeholder="Optional"
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label" htmlFor="hr_exp_sal">
                        Expected Salary (Optional)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_exp_sal"
                        name="expected_salary"
                        placeholder="Optional"
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label" htmlFor="hr_notice">
                        Notice Period
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="hr_notice"
                        name="notice_period"
                        placeholder="Immediate / 30 days / 60 days"
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label" htmlFor="hr_resume">
                        <i className="fa-solid fa-file-lines tt-label-icon" />Resume Upload (PDF,
                        DOC, DOCX) *
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="hr_resume"
                        name="resume"
                        accept=".pdf,.doc,.docx"
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label" htmlFor="hr_message">
                        <i className="fa-solid fa-comments tt-label-icon" />Additional Message
                      </label>
                      <textarea
                        className="form-control"
                        id="hr_message"
                        name="additional_message"
                        rows={4}
                        placeholder="Tell us about your background and career goals"
                      />
                    </div>
                    <div className="col-12">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="hr_consent"
                          required
                        />
                        <label className="form-check-label" htmlFor="hr_consent">
                          I consent to TrustITec Global IT Solutions Pvt Ltd processing my
                          application information in accordance with the{" "}
                          <Link
                            href="/legal#careers-privacy"
                            className="text-white text-decoration-underline"
                          >
                            Careers Privacy Notice
                          </Link>
                          .
                        </label>
                      </div>
                    </div>
                    <div className="col-12 mt-3">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="theme-btn-main border-0 bg-transparent p-0"
                      >
                        <span className="theme-btn-arrow-left">
                          <i className="far fa-long-arrow-right" />
                        </span>
                        <span className="theme-btn">
                          {submitting ? "Submitting..." : "Submit Application"}
                        </span>
                        <span className="theme-btn-arrow-right">
                          <i className="far fa-long-arrow-right" />
                        </span>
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
                      Thank you for applying to TrustITec Global IT Solutions Pvt Ltd! Your
                      application (Ref #{successId}) and resume have been received by our HR team at{" "}
                      <a
                        href="mailto:hr@globaltrustitec.com"
                        className="text-white text-decoration-underline"
                      >
                        hr@globaltrustitec.com
                      </a>
                      .
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
