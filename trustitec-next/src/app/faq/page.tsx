import type { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import PageTitle from "@/components/PageTitle";

export const metadata: Metadata = {
  title: "FAQ – TrustITec Global IT Solutions",
  description:
    "Frequently asked questions about TrustITec US mortgage operations support, property inspections, settlement support, custom software development, AI annotation and proposals.",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What services does TrustITec provide?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "TrustITec provides US mortgage operations support, IT and software development, digital marketing, creative services, AI data annotation, cloud solutions, SaaS products, voice and chat support, and transcription and translation services.",
      },
    },
    {
      "@type": "Question",
      name: "Does TrustITec provide end-to-end US mortgage support?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "TrustITec offers operational support across loan processing, title research, pre-closing, settlement coordination, closing, post-closing, quality audits, property preservation and inspection administration. Specific responsibilities depend on the client agreement.",
      },
    },
    {
      "@type": "Question",
      name: "Does TrustITec provide property inspections?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "TrustITec can support inspection order coordination, documentation, report processing and quality review. Physical inspections are performed by qualified and authorized field inspectors or vendors.",
      },
    },
    {
      "@type": "Question",
      name: "Does TrustITec provide settlement services?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "TrustITec provides administrative and operational settlement support, including file management, statement data processing and closing coordination. Regulated functions remain with appropriately authorized parties.",
      },
    },
    {
      "@type": "Question",
      name: "Can TrustITec develop custom software?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. TrustITec offers website, web application, mobile application, enterprise software and business automation development.",
      },
    },
    {
      "@type": "Question",
      name: "Does TrustITec provide AI annotation services?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Its AI data service portfolio includes text, image, video and audio annotation, segmentation, dataset preparation and quality review.",
      },
    },
    {
      "@type": "Question",
      name: "How can businesses request a proposal?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Businesses can contact the company using contact@globaltrustitec.com or submit the Request a Quote form on the website.",
      },
    },
  ],
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <PageTitle
        title="Frequently Asked Questions"
        crumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
      />

      <section className="section-padding tt-section-main">
        <div className="container">
          <div className="section-title text-center mb-5">
            <div className="sub-title"><span>FAQ</span></div>
            <h2 className="title split-text split-in-right">Common Questions About TrustITec</h2>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-10">
              <FaqAccordion />
            </div>
          </div>

          <div className="text-center mt-5">
            <Link href="/quote" className="theme-btn-main">
              <span className="theme-btn-arrow-left"><i className="far fa-long-arrow-right" /></span>
              <span className="theme-btn">Request a Proposal</span>
              <span className="theme-btn-arrow-right"><i className="far fa-long-arrow-right" /></span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
