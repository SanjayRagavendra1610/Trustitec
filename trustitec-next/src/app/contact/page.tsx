import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import OfficeFlipCards from "@/components/OfficeFlipCards";
import PageTitle from "@/components/PageTitle";

export const metadata: Metadata = {
  title: "Contact TrustITec – Worldwide Office Locations (India & USA)",
  description:
    "Connect with TrustITec Global IT Solutions Pvt Ltd across India (Perundurai, Coimbatore, Chennai) and the USA (Jacksonville, FL & Dover, DE) for US mortgage operations, IT services and AI data solutions.",
};

const CONTACT_CHANNELS = [
  {
    icon: "fa-solid fa-envelope",
    label: "General Enquiries",
    value: "contact@globaltrustitec.com",
    href: "mailto:contact@globaltrustitec.com",
  },
  {
    icon: "fa-solid fa-briefcase",
    label: "Careers & Hiring",
    value: "hr@globaltrustitec.com",
    href: "mailto:hr@globaltrustitec.com",
  },
  {
    icon: "fa-solid fa-globe",
    label: "Official Website",
    value: "www.globaltrustitec.com",
    href: "https://www.globaltrustitec.com",
    external: true,
  },
  {
    icon: "fa-solid fa-phone",
    label: "India – Perundurai HQ",
    value: "+91 99449 09049",
    href: "tel:+919944909049",
  },
  {
    icon: "fa-solid fa-phone",
    label: "India – Coimbatore",
    value: "+91 73395 19503",
    href: "tel:+917339519503",
  },
  {
    icon: "fa-solid fa-phone",
    label: "USA – Jacksonville",
    value: "+1 904-593-8545",
    href: "tel:+19045938545",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageTitle
        title="Contact Us"
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      {/* Worldwide Office Locations — 3D Flip Cards */}
      <section className="section-padding tt-section-main tt-branches-section">
        <div className="container tt-branches-container">
          <OfficeFlipCards />

          {/* Quick-Connect Direct Channels Grid */}
          <div className="tt-channels-block">
            <div className="tt-contact-section-head mb-4">
              <span className="tt-contact-section-icon">
                <i className="fa-solid fa-headset" />
              </span>
              <h3 className="text-white mb-0">General Contact Channels</h3>
            </div>

            <div className="tt-channel-grid">
              {CONTACT_CHANNELS.map((ch) => (
                <a
                  key={ch.label}
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noreferrer" : undefined}
                  className="tt-channel-tile"
                >
                  <span className="tt-channel-tile-icon">
                    <i className={ch.icon} />
                  </span>
                  <span className="tt-channel-tile-text">
                    <span className="tt-channel-tile-label">{ch.label}</span>
                    <span className="tt-channel-tile-value">{ch.value}</span>
                  </span>
                  <i className="fa-regular fa-arrow-up-right tt-channel-tile-arrow" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Enquiry Form + Business Proposals & Confidentiality Sidebar */}
      <section className="section-padding tt-section-alt" id="enquiry-form">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8">
              <div className="tt-card">
                <div className="tt-contact-card-top">
                  <span className="tt-contact-icon-box">
                    <i className="fa-solid fa-paper-plane" />
                  </span>
                  <span className="tt-badge">General Enquiry</span>
                </div>
                <h3 className="mb-2">Send Us a Message</h3>
                <p className="mb-4">
                  Complete the form below and our team will respond through your preferred contact
                  method. Looking for a detailed project or mortgage quote?{" "}
                  <Link href="/quote" className="text-white text-decoration-underline">
                    Use our dedicated Request a Quote form
                  </Link>
                  .
                </p>
                <ContactForm />
              </div>
            </div>

            <div className="col-lg-4 d-flex flex-column gap-4">
              <div className="tt-card h-auto">
                <div className="tt-contact-card-top">
                  <span className="tt-contact-icon-box">
                    <i className="fa-solid fa-file-lines" />
                  </span>
                  <span className="tt-badge">Business Proposals</span>
                </div>
                <h4>Need a Detailed Quote?</h4>
                <p className="mb-4">
                  For structured US Mortgage process quotes (monthly volume, loan type,
                  software/platform, TAT &amp; QC specs) or IT project scoping, submit our dedicated
                  business quote form.
                </p>
                <Link href="/quote" className="tt-btn-outline w-100 justify-content-center">
                  <span>Go to Request a Quote</span>
                  <i className="far fa-long-arrow-right" />
                </Link>
              </div>
              <div className="tt-card h-auto">
                <div className="tt-contact-card-top">
                  <span className="tt-contact-icon-box">
                    <i className="fa-solid fa-shield-check" />
                  </span>
                  <span className="tt-badge">Data Protection Notice</span>
                </div>
                <h4>Confidential Information</h4>
                <p className="mb-0">
                  For mortgage and enterprise services, please do not submit borrower personal
                  information, property records or confidential financial documents through public
                  website forms. Secure transfer channels are established upon onboarding.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lets-talk-section fix pt-100" id="contact">
        <div className="object-shape1 tm-gsap-animate-circle d-none d-xxl-block">
          <img src="/images/home-2/object-1.png" alt="" />
        </div>
        <div className="object-shape2 tm-gsap-animate-circle d-none d-xxl-block">
          <img src="/images/home-2/object-2.png" alt="" />
        </div>
        <div className="lets-talk-area">
          <div className="container">
            <div className="text-center">
              <Link href="/quote" className="arrow-icon">
                <i className="fa-regular fa-arrow-up-right" />
              </Link>
            </div>
            <h2 className="title split-text split-in-right">
              Ready to Streamline Your{" "}
              <span className="d-xl-block">Global Operations?</span>
            </h2>
          </div>
        </div>
      </section>
    </>
  );
}
