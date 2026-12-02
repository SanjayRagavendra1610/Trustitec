"use client";

import { useState } from "react";

interface OfficeBranch {
  id: string;
  title: string;
  role: string;
  entity?: string;
  shortAddress: string;
  fullAddress: string;
  phone?: string;
  phoneHref?: string;
  email?: string;
  note?: string;
}

const OFFICE_BRANCHES: OfficeBranch[] = [
  {
    id: "perundurai",
    title: "Perundurai, India",
    role: "India Head Office",
    entity: "TrustITec Global IT Solutions Pvt Ltd",
    shortAddress:
      "SF.No. 376/1D, SIPCOT SEZ, Near CRI Pump, Perundurai, Erode, TN 638052",
    fullAddress:
      "SF.No. 376/1D, SIPCOT SEZ, Near CRI Pump, Vannakattu Thottam, Perundurai, Erode, Tamil Nadu – 638052, India.",
    phone: "+91 99449 09049",
    phoneHref: "tel:+919944909049",
  },
  {
    id: "coimbatore",
    title: "Coimbatore, India",
    role: "India Office",
    entity: "TrustITec IT Solutions",
    shortAddress:
      "2nd Floor, Mayflower Valencia, 3B Avinashi Road, Coimbatore, TN 641037",
    fullAddress:
      "2nd Floor, Mayflower Valencia, 3B, Avinashi Road, Near NAVA India, Coimbatore, Tamil Nadu – 641037, India.",
    phone: "+91 73395 19503",
    phoneHref: "tel:+917339519503",
  },
  {
    id: "chennai",
    title: "Chennai, India",
    role: "India Presence",
    entity: "Regional Operations Hub",
    shortAddress:
      "Chennai, Tamil Nadu, India — Client Coordination & Regional Operations",
    fullAddress:
      "Chennai, Tamil Nadu, India. City-level business presence supporting client coordination and regional operations.",
    email: "contact@globaltrustitec.com",
  },
  {
    id: "jacksonville",
    title: "Jacksonville, USA",
    role: "USA Office",
    entity: "TrustITec US Business Listing",
    shortAddress:
      "12220 Atlantic Blvd, Suite 130, #1048, Jacksonville, FL 32225, USA",
    fullAddress:
      "12220 Atlantic Blvd, Suite 130, #1048, Jacksonville, FL 32225, USA.",
    phone: "+1 904-593-8545",
    phoneHref: "tel:+19045938545",
  },
  {
    id: "dover",
    title: "Dover, USA",
    role: "USA Presence",
    entity: "North America Delivery Desk",
    shortAddress:
      "Dover, Delaware, USA — North American Mortgage & Technology Engagements",
    fullAddress:
      "Dover, Delaware, USA. US business presence supporting North American mortgage and technology engagements.",
    email: "contact@globaltrustitec.com",
  },
];

function PaperPlaneIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M23.5 4.5L3.8 12.1c-.9.35-.86 1.63.06 1.92l7.46 2.34 2.34 7.46c.29.92 1.57.96 1.92.06L23.5 4.5z" />
      <path d="M11.3 16.4L23.2 4.8" />
    </svg>
  );
}

export default function OfficeFlipCards() {
  const [flippedId, setFlippedId] = useState<string | null>(null);

  const toggleCard = (id: string) => {
    setFlippedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="tt-branches-wrap">
      <div className="tt-branches-header text-center">
        <div className="tt-branches-eyebrow">
          <i className="fa-solid fa-angles-up" aria-hidden="true" />
          <span>Our Branches</span>
        </div>
        <h2 className="tt-branches-title">Worldwide Office Locations</h2>
        <p className="tt-branches-subtitle">
          Hover or tap any office card to view full branch details and connect directly with our
          India &amp; USA delivery teams.
        </p>
      </div>

      <div className="tt-branches-grid">
        {OFFICE_BRANCHES.map((office) => {
          const isFlipped = flippedId === office.id;
          return (
            <div
              key={office.id}
              className={`tt-branch-card${isFlipped ? " is-flipped" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={`${office.title} — ${office.role}. Activate to flip for direct contact details.`}
              onClick={() => toggleCard(office.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleCard(office.id);
                }
              }}
            >
              <div className="tt-branch-card-inner">
                {/* FRONT FACE */}
                <div className="tt-branch-face tt-branch-face--front">
                  <div className="tt-branch-icon-box">
                    <PaperPlaneIcon />
                  </div>
                  <h3 className="tt-branch-name">{office.title}</h3>
                  <p className="tt-branch-address">{office.shortAddress}</p>
                  <span className="tt-branch-role">{office.role}</span>
                </div>

                {/* BACK FACE (3D Y-Axis Flipped Deep Royal Blue Card) */}
                <div className="tt-branch-face tt-branch-face--back">
                  <span className="tt-branch-back-role">{office.role}</span>
                  <h3 className="tt-branch-back-name">{office.title}</h3>
                  {office.entity && (
                    <div className="tt-branch-back-entity">{office.entity}</div>
                  )}
                  <p className="tt-branch-back-address">{office.fullAddress}</p>

                  <div className="tt-branch-back-actions">
                    {office.phone && office.phoneHref ? (
                      <a
                        href={office.phoneHref}
                        className="tt-branch-contact-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <i className="fa-solid fa-phone" aria-hidden="true" />
                        <span>{office.phone}</span>
                      </a>
                    ) : office.email ? (
                      <a
                        href={`mailto:${office.email}`}
                        title={office.email}
                        className="tt-branch-contact-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <i className="fa-solid fa-envelope" aria-hidden="true" />
                        <span>Email Our Team</span>
                      </a>
                    ) : null}

                    <a
                      href="#enquiry-form"
                      className="tt-branch-enquiry-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Send Enquiry</span>
                      <i className="fa-regular fa-arrow-right" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
