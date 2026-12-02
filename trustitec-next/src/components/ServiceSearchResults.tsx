import Link from "next/link";

interface CatalogEntry {
  title: string;
  category: string;
  description: string;
  href: string;
  keywords: string[];
}

const SEARCH_CATALOG: CatalogEntry[] = [
  {
    title: "USA End-to-End Mortgage Services",
    category: "Mortgage Operations",
    description:
      "Loan origination, processing, title search, pre-closing, settlement, closing, post-closing audits, curative, property preservation and inspection coordination.",
    href: "/services#mortgage",
    keywords: ["mortgage", "us mortgage", "loan", "origination", "processing", "underwriting", "fha", "va", "heloc", "refinance", "lending"],
  },
  {
    title: "Title Search, Examination & Curative",
    category: "Mortgage Operations",
    description:
      "Full title search, current/two-owner search, chain-of-title research, lien/judgment checks and curative follow-up.",
    href: "/services#title-search",
    keywords: ["title", "title search", "curative", "chain of title", "lien", "judgment", "examination"],
  },
  {
    title: "Pre-Closing & Post-Closing Audits",
    category: "Mortgage Operations",
    description:
      "Pre-closing compliance & document QC checkpoints, post-closing signature verification, county recording status and investor delivery readiness.",
    href: "/services#pre-closing-audit",
    keywords: ["audit", "pre-closing", "post-closing", "qc", "quality", "recording", "closing", "settlement", "alta"],
  },
  {
    title: "Property Preservation & Inspection Support",
    category: "Mortgage Operations",
    description:
      "Vacant/distressed property securing, winterization, lawn care, debris removal, photo verification, vendor QC and inspection order administration.",
    href: "/services#property-preservation",
    keywords: ["property", "preservation", "inspection", "servicing", "winterization", "reo", "vacant"],
  },
  {
    title: "IT Services & Digital Transformation",
    category: "IT & Software",
    description:
      "Custom software, web & mobile application development, enterprise systems, API integration, UI/UX design, QA testing and technical support.",
    href: "/services#it",
    keywords: ["it", "software", "web", "mobile", "app", "development", "api", "ui/ux", "qa", "testing", "automation", "digital transformation"],
  },
  {
    title: "Cloud & Infrastructure Services (Microsoft Azure & AWS)",
    category: "Cloud & Partners",
    description:
      "Official Microsoft & AWS partner delivering cloud architecture, Azure & AWS migration, Microsoft 365, DevOps CI/CD, security and cost optimization.",
    href: "/services#cloud-services",
    keywords: ["cloud", "aws", "amazon", "microsoft", "azure", "devops", "migration", "hosting", "infrastructure", "partner", "365"],
  },
  {
    title: "AI Annotation, Segmentation & LLM Data Services",
    category: "AI & Data",
    description:
      "Text, image, video and audio annotation, object detection, dataset preparation, LLM training data and human-in-the-loop quality review.",
    href: "/services#ai-llm",
    keywords: ["ai", "llm", "annotation", "segmentation", "data", "labeling", "machine learning", "dataset", "training"],
  },
  {
    title: "Digital Marketing & Growth Solutions",
    category: "Digital & Growth",
    description:
      "SEO, Google Ads, Meta Ads (Facebook & Instagram), social media management, lead generation, content marketing and analytics.",
    href: "/services#digital-marketing",
    keywords: ["marketing", "seo", "google ads", "meta ads", "facebook", "instagram", "social media", "lead generation", "growth"],
  },
  {
    title: "Creative & Graphic Design",
    category: "Creative",
    description:
      "Brand identity, logo design, corporate branding, brochures, presentations, promotional creatives, video editing and motion graphics.",
    href: "/services#creative-design",
    keywords: ["design", "creative", "graphic", "logo", "branding", "video", "motion graphics", "brochure"],
  },
  {
    title: "24/7 Voice & Chat Support",
    category: "Customer Support",
    description:
      "Continuous inbound & outbound calling, live chat, email support, ticket management and escalation handling across global time zones.",
    href: "/services#voice-chat",
    keywords: ["voice", "chat", "support", "24/7", "call center", "bpo", "customer support", "helpdesk", "ticket"],
  },
  {
    title: "Transcription & Translation Services",
    category: "Language & Data",
    description:
      "Audio & video transcription, meeting transcripts, voice-to-text, multi-language translation, subtitling and AI dataset transcription.",
    href: "/services#transcription-translation",
    keywords: ["transcription", "translation", "audio", "video", "subtitles", "language", "voice-to-text"],
  },
  {
    title: "SaaS Products: HRMS, CRM, ERP, CMS & School Management",
    category: "Products",
    description:
      "Ready-to-deploy and customizable enterprise SaaS platforms including School Management System, HRMS, CRM, ERP, CMS and Custom SaaS.",
    href: "/products",
    keywords: ["saas", "product", "products", "hrms", "crm", "erp", "cms", "school", "management", "platform"],
  },
  {
    title: "Case Studies & Client Stories",
    category: "Proof & Results",
    description:
      "Real delivery outcomes across US mortgage operations, AI/LLM data pipelines, enterprise IT/SaaS, digital marketing and 24/7 support.",
    href: "/case-studies",
    keywords: ["case study", "case studies", "projects", "portfolio", "clients", "testimonials", "results"],
  },
  {
    title: "Careers & Open Roles (4 Departments)",
    category: "Careers",
    description:
      "Apply for open roles across Mortgage Operations, IT & Development, Digital & Creative, and AI & Data in India & USA.",
    href: "/careers",
    keywords: ["careers", "jobs", "hiring", "vacancy", "apply", "resume", "developer", "associate"],
  },
  {
    title: "Request a Tailored Business Quote",
    category: "Proposals",
    description:
      "Submit your US Mortgage, IT, Cloud, AI or SaaS requirements for a custom engagement proposal and turnaround schedule.",
    href: "/quote",
    keywords: ["quote", "proposal", "pricing", "consultation", "estimate", "rfp"],
  },
  {
    title: "India & USA Offices & Contact Channels",
    category: "Contact",
    description:
      "Perundurai (Head Office), Coimbatore, Chennai in India and Jacksonville, FL & Dover, DE in the USA.",
    href: "/contact",
    keywords: ["contact", "office", "phone", "email", "address", "india", "usa", "jacksonville", "coimbatore", "perundurai", "chennai", "dover"],
  },
];

export default function ServiceSearchResults({ query }: { query: string }) {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const terms = q.split(/\s+/).filter(Boolean);
  const matches = SEARCH_CATALOG.filter((item) => {
    const haystack = [item.title, item.category, item.description, ...item.keywords]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t)) || haystack.includes(q);
  });

  return (
    <section className="pt-5 pb-2 tt-section-main">
      <div className="container">
        <div className="tt-note-box d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <strong>Search Results for &ldquo;{query}&rdquo;:</strong>{" "}
            <span className="text-white fw-semibold">
              {matches.length} {matches.length === 1 ? "matching service" : "matching services"} found
            </span>
          </div>
          <Link href="/services" className="tt-pill">
            Clear Search
          </Link>
        </div>

        {matches.length === 0 ? (
          <div className="tt-card text-center py-4 mb-4">
            <h4 className="mb-2">No exact match found for &ldquo;{query}&rdquo;</h4>
            <p className="mb-3">
              Browse our full service portfolio below or tell us your exact requirement for a tailored proposal.
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Link href="/quote" className="tt-pill active">
                Request a Custom Quote
              </Link>
              <Link href="/services" className="tt-pill">
                View All Services
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-3 mb-4">
            {matches.map((item) => (
              <div className="col-lg-4 col-md-6" key={item.title}>
                <div className="tt-card d-flex flex-column h-100">
                  <span className="tt-badge align-self-start mb-2">{item.category}</span>
                  <h4 className="mb-2">
                    <Link href={item.href} className="text-white">
                      {item.title}
                    </Link>
                  </h4>
                  <p className="mb-3" style={{ fontSize: 14 }}>
                    {item.description}
                  </p>
                  <div className="mt-auto">
                    <Link href={item.href} className="text-white fw-semibold" style={{ fontSize: 14 }}>
                      Open Details <i className="far fa-long-arrow-right ms-1" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
