import type { Metadata } from "next";
import PageTitle from "@/components/PageTitle";
import QuoteForm from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: "Request a Business Quote – Mortgage & IT Proposals",
  description:
    "Request a tailored business quote for USA mortgage operations support, IT & software development, AI data annotation, cloud solutions or SaaS products from TrustITec Global IT Solutions.",
};

export default function QuotePage() {
  return (
    <>
      <PageTitle
        title="Request a Quote"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Contact Us", href: "/contact" },
          { label: "Request a Quote" },
        ]}
      />

      <section className="section-padding tt-section-main">
        <div className="container">
          <div className="section-title text-center mb-5">
            <div className="sub-title"><span>Business Proposal</span></div>
            <h2 className="title split-text split-in-right">Request a Tailored Business Quote</h2>
            <p className="tt-hero-desc mx-auto mt-3" style={{ maxWidth: 800 }}>
              Share your project scope, expected volume, turnaround time and preferred delivery model.
              Complete the dedicated Mortgage or IT specification blocks below where applicable.
            </p>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="tt-card">
                <QuoteForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
