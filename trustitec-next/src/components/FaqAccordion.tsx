"use client";

import Link from "next/link";
import { useState } from "react";

const FAQS = [
  {
    num: "01.",
    q: "What services does TrustITec provide?",
    a: "TrustITec provides US mortgage operations support, IT and software development, digital marketing, creative services, AI data annotation, cloud solutions, SaaS products, voice and chat support, and transcription and translation services.",
  },
  {
    num: "02.",
    q: "Does TrustITec provide end-to-end US mortgage support?",
    a: "TrustITec offers operational support across loan processing, title research, pre-closing, settlement coordination, closing, post-closing, quality audits, property preservation and inspection administration. Specific responsibilities depend on the client agreement.",
  },
  {
    num: "03.",
    q: "Does TrustITec provide property inspections?",
    a: "TrustITec can support inspection order coordination, documentation, report processing and quality review. Physical inspections are performed by qualified and authorized field inspectors or vendors.",
  },
  {
    num: "04.",
    q: "Does TrustITec provide settlement services?",
    a: "TrustITec provides administrative and operational settlement support, including file management, statement data processing and closing coordination. Regulated functions remain with appropriately authorized parties.",
  },
  {
    num: "05.",
    q: "Can TrustITec develop custom software?",
    a: "Yes. TrustITec offers website, web application, mobile application, enterprise software and business automation development.",
  },
  {
    num: "06.",
    q: "Does TrustITec provide AI annotation services?",
    a: "Yes. Its AI data service portfolio includes text, image, video and audio annotation, segmentation, dataset preparation and quality review.",
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="faq-box-style-1">
      <ul className="accordion-box">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <li
              key={item.num}
              className={`accordion block${isOpen ? " active-block" : ""}`}
            >
              <div
                className={`acc-btn${isOpen ? " active" : ""}`}
                role="button"
                tabIndex={0}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                onKeyDown={(e) => e.key === "Enter" && setOpenIndex(isOpen ? -1 : idx)}
              >
                <span>{item.num}</span> {item.q}
                <div className={`icon fa ${isOpen ? "fa-minus" : "fa-plus"}`} />
              </div>
              <div
                className={`acc-content${isOpen ? " current" : ""}`}
                style={{ display: isOpen ? "block" : "none" }}
              >
                <div className="content">
                  <div className="text">{item.a}</div>
                </div>
              </div>
            </li>
          );
        })}

        <li className={`accordion block${openIndex === 6 ? " active-block" : ""}`}>
          <div
            className={`acc-btn${openIndex === 6 ? " active" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => setOpenIndex(openIndex === 6 ? -1 : 6)}
            onKeyDown={(e) => e.key === "Enter" && setOpenIndex(openIndex === 6 ? -1 : 6)}
          >
            <span>07.</span> How can businesses request a proposal?
            <div className={`icon fa ${openIndex === 6 ? "fa-minus" : "fa-plus"}`} />
          </div>
          <div
            className={`acc-content${openIndex === 6 ? " current" : ""}`}
            style={{ display: openIndex === 6 ? "block" : "none" }}
          >
            <div className="content">
              <div className="text">
                Businesses can contact the company using the verified general enquiry email (
                <a
                  href="mailto:contact@globaltrustitec.com"
                  className="text-white text-decoration-underline"
                >
                  contact@globaltrustitec.com
                </a>
                ) or submit the{" "}
                <Link href="/quote" className="text-white text-decoration-underline">
                  Request a Quote
                </Link>{" "}
                form on the website.
              </div>
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
}
