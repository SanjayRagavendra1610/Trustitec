export interface ServiceSubGroup {
  title: string;
  items: string[];
}

export interface ServiceAuditRow {
  area: string;
  review: string;
}

export interface ServiceItem {
  id: string;
  code: string;
  shortLabel: string;
  title: string;
  icon: string;
  image: string;
  summary: string;
  capabilities?: string[];
  groups?: ServiceSubGroup[];
  table?: {
    col1: string;
    col2: string;
    rows: ServiceAuditRow[];
  };
  workflow?: string[];
  deliverables?: string;
  note?: string;
  quoteHref: string;
}

export interface ServicePillar {
  key: "mortgage" | "it" | "supporting";
  verticalLabel: string;
  tabNum: string;
  tabLabel: string;
  headline: string;
  intro: string;
  stats: string[];
  items: ServiceItem[];
}

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    key: "mortgage",
    verticalLabel: "Flagship Vertical 01 · USA Mortgage Operations",
    tabNum: "01",
    tabLabel: "USA Mortgage Operations",
    headline: "From Loan Origination to Post-Closing. From Title Research to Property Preservation.",
    intro:
      "Specialized US mortgage operations support for lenders, title companies, servicers, investors and asset managers — covering 13 structured lifecycle stages with 99.9% QC accuracy and strict TAT adherence.",
    stats: ["13 Lifecycle Stages", "99.9% QC Accuracy", "Strict TAT Adherence"],
    items: [
      {
        id: "loan-origination",
        code: "4.1",
        shortLabel: "Loan Origination",
        title: "Loan Origination & Application Support",
        icon: "fa-solid fa-file-signature",
        image: "/images/ai/case-mortgage.jpg",
        summary:
          "Early-stage mortgage operations covering application data entry, document collection and structured loan-file setup.",
        capabilities: [
          "Mortgage application data entry",
          "Borrower information processing",
          "Loan file setup and data organization",
          "Document collection and indexing",
          "Income and employment document processing",
          "Asset and financial document processing",
          "Credit document processing support",
          "Data validation and discrepancy identification",
          "Condition tracking and workflow updates",
        ],
        workflow: [
          "Receive Application Docs",
          "Set Up Loan File",
          "Enter & Validate Data",
          "Check Completeness",
          "Flag Missing Items",
          "Update Mortgage System",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "loan-processing",
        code: "4.2",
        shortLabel: "Loan Processing",
        title: "Loan Processing & Document Verification",
        icon: "fa-solid fa-folder-open",
        image: "/images/trustitec-about.jpg",
        summary:
          "Organizing, validating and tracking every borrower & property document required throughout underwriting.",
        capabilities: [
          "Document classification and indexing",
          "Loan information validation",
          "Borrower and property data checks",
          "Document checklist management",
          "Outstanding condition tracking",
          "Missing document follow-up support",
          "Loan status updates",
          "Quality checks against client-defined procedures",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "title-search",
        code: "4.3",
        shortLabel: "Title Search & Exam",
        title: "Title Search & Title Examination",
        icon: "fa-solid fa-magnifying-glass",
        image: "/images/services/title-search.jpg",
        summary:
          "Deep chain-of-title research, vesting review and lien identification protecting property transactions.",
        groups: [
          {
            title: "Title Search Services",
            items: [
              "Full Title Search; Current Owner Search; Two Owner Search",
              "Chain of Title Research",
              "Deed and mortgage searches",
              "Tax lien and judgment searches",
              "Property tax research",
              "Public records retrieval",
              "Legal description review support",
            ],
          },
          {
            title: "Title Examination Support",
            items: [
              "Ownership and vesting review",
              "Deed history examination",
              "Mortgage and lien identification",
              "Judgment research",
              "Easement and restriction identification",
              "Title commitment preparation support",
              "Exception identification and reporting",
            ],
          },
        ],
        deliverables:
          "Title search results, document copies, ownership history and exception reports, according to client instructions and applicable scope.",
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "pre-closing",
        code: "4.4",
        shortLabel: "Pre-Closing Ops",
        title: "Pre-Closing Services",
        icon: "fa-solid fa-clipboard-check",
        image: "/images/ai/services-quality.jpg",
        summary:
          "Preparing mortgage files, tracking payoff statements and coordinating clean closing packages prior to settlement.",
        capabilities: [
          "Pre-closing file review",
          "Title commitment review support",
          "Borrower and property data validation",
          "Closing document preparation support",
          "Insurance and tax information review",
          "Payoff statement tracking",
          "Lien clearance follow-up",
          "Outstanding condition monitoring",
          "Settlement statement data review support",
          "Closing package coordination",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "pre-closing-audit",
        code: "4.5",
        shortLabel: "Pre-Closing Audit",
        title: "Pre-Closing Audit",
        icon: "fa-solid fa-shield-check",
        image: "/images/services/title-search.jpg",
        summary:
          "Pre-settlement quality-control checkpoint identifying document gaps and figure discrepancies before closing.",
        table: {
          col1: "Audit Area",
          col2: "What We Review",
          rows: [
            { area: "Borrower details", review: "Names, identity data and loan information" },
            { area: "Property information", review: "Property address and legal description" },
            { area: "Title documents", review: "Title commitment and available supporting records" },
            { area: "Liens and payoffs", review: "Identified liens and payoff documentation" },
            { area: "Insurance and taxes", review: "Required information and supporting documents" },
            { area: "Closing documents", review: "Data consistency and document completeness" },
            { area: "Settlement figures", review: "Figures against authorized instructions" },
            { area: "Conditions", review: "Outstanding requirements and exceptions" },
          ],
        },
        deliverables:
          "Pre-closing audit checklist, missing document report, discrepancy & exception report, outstanding condition report and QC summary.",
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "settlement-services",
        code: "4.6",
        shortLabel: "Settlement Services",
        title: "Settlement Services",
        icon: "fa-solid fa-handshake",
        image: "/images/ai/case-mortgage.jpg",
        summary:
          "Administrative settlement coordination across Closing Disclosures, ALTA statements, signing appointments and file indexing.",
        groups: [
          {
            title: "A. Settlement File Management",
            items: [
              "Settlement file setup & transaction data entry",
              "Borrower and seller information processing",
              "Closing date & status coordination",
              "Lender & title-company communication support",
              "Settlement workflow tracking",
            ],
          },
          {
            title: "B. Settlement Statement Support",
            items: [
              "Closing Disclosure & ALTA Settlement Statement processing",
              "HUD-1 support where applicable",
              "Fee, charge, buyer & seller figure checks",
              "Payoff amount & proration data review",
              "Reconciliation against authorized instructions",
            ],
          },
          {
            title: "C. Closing Coordination",
            items: [
              "Closing package preparation support",
              "Signing appointment & package distribution coordination",
              "Document status & execution monitoring",
              "Closing confirmation tracking",
            ],
          },
          {
            title: "D. Settlement Documentation",
            items: [
              "Document collection, classification & indexing",
              "Settlement file organization & final packages",
              "Reporting and exception tracking",
            ],
          },
        ],
        note: "Operational Boundary: TrustITec delivers administrative and operational settlement support. Funds handling, escrow administration, legal decisions, notarization and regulated settlement activities remain with authorized parties.",
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "closing-funding",
        code: "4.7",
        shortLabel: "Closing & Funding",
        title: "Closing & Funding Support",
        icon: "fa-solid fa-landmark",
        image: "/images/trustitec-hero.jpg",
        summary:
          "Closing package verification, execution tracking and funding condition management keeping disbursements on schedule.",
        capabilities: [
          "Closing package preparation support",
          "Closing checklist verification",
          "Borrower data validation",
          "Document execution status tracking",
          "Missing signature identification",
          "Closing package organization",
          "Funding condition tracking",
          "Document delivery coordination",
          "Closing status reporting",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "post-closing",
        code: "4.8",
        shortLabel: "Post-Closing Ops",
        title: "Post-Closing Services",
        icon: "fa-solid fa-list-check",
        image: "/images/ai/services-quality.jpg",
        summary:
          "Collecting, verifying, indexing and preparing executed files for county recording, final title policies and investor delivery.",
        capabilities: [
          "Executed document collection & verification",
          "Mortgage package review",
          "Document scanning and indexing",
          "Signature and date checks",
          "Original document tracking",
          "County recording package preparation support",
          "Recording status follow-up & recorded doc collection",
          "Final title policy documentation support",
          "Mortgage file completion & system uploads",
          "Investor delivery package preparation support",
        ],
        workflow: [
          "Receive Executed Docs",
          "Checklist Review",
          "Flag Inconsistencies",
          "Index & Organize",
          "Track Recording",
          "Update Systems & Report",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "post-closing-audit",
        code: "4.9",
        shortLabel: "Post-Closing Audit",
        title: "Post-Closing Audit",
        icon: "fa-solid fa-shield-check",
        image: "/images/trustitec-about.jpg",
        summary:
          "Final file quality audit catching execution defects, missing signatures and county recording exceptions.",
        table: {
          col1: "Audit Category",
          col2: "Audit Activities",
          rows: [
            { area: "Document completeness", review: "Confirm required documents are present" },
            { area: "Execution review", review: "Check signatures, dates, initials and applicable notarization details" },
            { area: "Mortgage document audit", review: "Review note, mortgage/deed of trust and property details" },
            { area: "Recording audit", review: "Check recording status and available instrument details" },
            { area: "Final file audit", review: "Review document organization and delivery status" },
            { area: "Exception management", review: "Record missing documents, defects and unresolved issues" },
          ],
        },
        deliverables:
          "Post-closing audit checklist, missing document report, signature exception report, recording status report, defect report and final QC report.",
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "property-preservation",
        code: "4.10",
        shortLabel: "Property Preservation",
        title: "Property Preservation Services",
        icon: "fa-solid fa-house",
        image: "/images/services/property-preservation.jpg",
        summary:
          "Work-order administration, vendor coordination and photo QC for vacant, distressed or lender-managed properties.",
        capabilities: [
          "Property securing: lock changes, doors/windows securing & vendor assignment",
          "Lawn & landscape: grass/weed maintenance, seasonal upkeep & tree care",
          "Winterization: work-order coordination, plumbing protection & water tracking",
          "Debris removal & cleaning: work orders, waste logs & before/after photos",
          "Repairs & maintenance: minor repair tracking, damage logs & vendor follow-up",
          "Quality control: work-order review, photo verification, invoice & exception QC",
        ],
        workflow: [
          "Receive Order",
          "Review Scope",
          "Coordinate Vendors",
          "Track Field Work",
          "Collect Photos & Docs",
          "QC & Submit Reports",
        ],
        note: "Physical property work is performed by qualified and appropriately authorized local vendors. TrustITec covers coordination, reporting, back-office processing and quality review per client contract.",
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "property-inspection",
        code: "4.11",
        shortLabel: "Property Inspections",
        title: "Property Inspection Services",
        icon: "fa-solid fa-camera",
        image: "/images/services/property-preservation.jpg",
        summary:
          "Administration, field inspector coordination and photo report QC for occupancy, REO and damage inspections.",
        groups: [
          {
            title: "Inspection Types",
            items: [
              "Occupancy verification",
              "Exterior & authorized interior inspections",
              "Vacant property condition inspections",
              "Property damage inspections (storm, fire, water, vandalism)",
              "Construction progress & renovation completion inspections",
              "REO and pre-foreclosure inspection support",
            ],
          },
          {
            title: "Reporting & Documentation",
            items: [
              "Inspection checklist management",
              "Property condition reports",
              "Occupancy status reports",
              "Photo documentation",
              "Damage and exception reporting",
              "Inspection completion tracking",
            ],
          },
        ],
        workflow: [
          "Receive Inspection Order",
          "Verify Scope & Property",
          "Coordinate Field Inspector",
          "Collect Photos & Results",
          "Review Reports",
          "Submit Completed Docs",
        ],
        note: "Physical inspections are performed by qualified and authorized field inspectors or vendors. TrustITec provides coordination, report processing and quality review.",
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "title-curative",
        code: "4.12",
        shortLabel: "Title Curative",
        title: "Title Curative Services",
        icon: "fa-solid fa-scale-balanced",
        image: "/images/services/title-search.jpg",
        summary:
          "Resolving title defects, lien releases, mortgage satisfactions and judgment exceptions to clear closings.",
        capabilities: [
          "Title curative review",
          "Clearing title defects support",
          "Lien release processing",
          "Mortgage satisfaction research",
          "Document retrieval",
          "Judgment research",
          "Release tracking",
          "Exception follow-up",
          "Public record research support",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
      {
        id: "document-retrieval",
        code: "4.13",
        shortLabel: "Document Retrieval",
        title: "Document Retrieval & Management",
        icon: "fa-solid fa-box-archive",
        image: "/images/ai/case-mortgage.jpg",
        summary:
          "Fast deed, mortgage & lien document retrieval combined with high-volume digitization, indexing and validation.",
        capabilities: [
          "Deed retrieval",
          "Mortgage document retrieval",
          "Lien release and satisfaction documents",
          "Judgment and tax record retrieval",
          "Public records research",
          "Document indexing and classification",
          "Scanning and digitization",
          "Data entry and validation",
          "Mortgage file management",
        ],
        quoteHref: "/quote#mortgage-quote",
      },
    ],
  },
  {
    key: "it",
    verticalLabel: "Flagship Vertical 02 · IT, Cloud & AI Solutions",
    tabNum: "02",
    tabLabel: "IT, Cloud & AI Solutions",
    headline: "Building Technology, Cloud & AI Systems That Move Businesses Forward.",
    intro:
      "Full-lifecycle software engineering, custom web & mobile apps, AWS & Microsoft Azure cloud infrastructure, AI & LLM data services, UI/UX and QA testing engineered for reliability and scale.",
    stats: ["11 Tech, Cloud & AI Capabilities", "Official AWS & Microsoft Partner", "Milestone-Based Execution"],
    items: [
      {
        id: "custom-software",
        code: "5.1",
        shortLabel: "Custom Software",
        title: "Custom Software Development",
        icon: "fa-solid fa-code",
        image: "/images/ai/case-it-saas.jpg",
        summary:
          "Tailored business applications automating workflows, modernizing legacy operations and connecting enterprise systems.",
        capabilities: [
          "Business process automation software",
          "Enterprise application development",
          "Custom workflow systems",
          "Business management applications",
          "Database-driven applications",
          "Software modernization",
          "Third-party system integration",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "website-development",
        code: "5.2",
        shortLabel: "Website Development",
        title: "Website Development",
        icon: "fa-solid fa-globe",
        image: "/images/services/creative-design.jpg",
        summary:
          "High-performance corporate websites, CMS platforms, e-commerce storefronts and conversion-ready web portals.",
        capabilities: [
          "Corporate and business websites",
          "Dynamic websites",
          "CMS-based websites",
          "E-commerce websites",
          "Web portals",
          "Landing pages",
          "Website maintenance and optimization",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "web-applications",
        code: "5.3",
        shortLabel: "Web Applications",
        title: "Web Application Development",
        icon: "fa-solid fa-laptop-code",
        image: "/images/trustitec-hero.jpg",
        summary:
          "Interactive customer portals, employee dashboards, approval engines and scalable API-driven web platforms.",
        capabilities: [
          "Custom web applications",
          "Customer portals",
          "Employee portals",
          "Business dashboards",
          "Admin management systems",
          "Workflow and approval systems",
          "API-driven applications",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "mobile-apps",
        code: "5.4",
        shortLabel: "Mobile Apps",
        title: "Mobile Application Development",
        icon: "fa-solid fa-mobile-screen",
        image: "/images/ai/case-it-saas.jpg",
        summary:
          "Native Android, iOS and cross-platform mobile apps engineered for enterprise mobility and customer engagement.",
        capabilities: [
          "Android application development",
          "iOS application development",
          "Cross-platform applications",
          "Enterprise mobile applications",
          "Customer-facing mobile apps",
          "Mobile UI/UX design",
          "Application maintenance",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "enterprise-solutions",
        code: "5.5",
        shortLabel: "Enterprise Solutions",
        title: "Enterprise Solutions",
        icon: "fa-solid fa-building",
        image: "/images/trustitec-about.jpg",
        summary:
          "Integrated ERP, CRM, HRMS, CMS, School & Inventory platforms unifying operations under one scalable architecture.",
        capabilities: [
          "ERP systems",
          "CRM systems",
          "HRMS platforms",
          "CMS solutions",
          "School Management Systems",
          "Inventory Management Systems",
          "Accounting and Finance applications",
          "Custom business platforms",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "api-integration",
        code: "5.6",
        shortLabel: "API & Integrations",
        title: "API & System Integration",
        icon: "fa-solid fa-plug",
        image: "/images/services/cloud-infra.jpg",
        summary:
          "REST API development, payment gateway connections and seamless real-time sync across CRM, ERP & third-party tools.",
        capabilities: [
          "REST API development",
          "Third-party API integration",
          "Payment gateway integration",
          "CRM and ERP integration",
          "Data synchronization",
          "Workflow integration",
          "System connectivity and automation",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "ui-ux-design",
        code: "5.7",
        shortLabel: "UI/UX & Product Design",
        title: "UI/UX & Product Design",
        icon: "fa-solid fa-pen-nib",
        image: "/images/services/creative-design.jpg",
        summary:
          "Research-backed wireframes, interactive prototypes and cohesive design systems crafted for effortless adoption.",
        capabilities: [
          "User research",
          "Wireframes",
          "Interactive prototypes",
          "Website and mobile app UI design",
          "User experience optimization",
          "Design systems",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "qa-testing",
        code: "5.8",
        shortLabel: "Testing & QA",
        title: "Software Testing & Quality Assurance",
        icon: "fa-solid fa-bug",
        image: "/images/ai/services-quality.jpg",
        summary:
          "Functional, regression, performance and UAT verification ensuring defect-free production software releases.",
        capabilities: [
          "Functional testing",
          "Regression testing",
          "User acceptance testing support",
          "Application performance testing",
          "Bug tracking",
          "Release validation",
          "Quality documentation",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "it-consulting",
        code: "5.9",
        shortLabel: "Consulting & Support",
        title: "IT Consulting & Technical Support",
        icon: "fa-solid fa-headset",
        image: "/images/ai/case-support.jpg",
        summary:
          "Strategic technology roadmapping, infrastructure support, migration planning and ongoing application maintenance.",
        capabilities: [
          "Technology consulting",
          "IT infrastructure support",
          "Application support",
          "Software maintenance",
          "Technical troubleshooting",
          "Technology migration planning",
          "IT process improvement",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "cloud-services",
        code: "5.10",
        shortLabel: "Cloud Services",
        title: "Cloud Services (AWS & Azure)",
        icon: "fa-solid fa-cloud",
        image: "/images/services/cloud-infra.jpg",
        summary: "Secure, Scalable and Flexible Cloud Solutions backed by Official Microsoft & AWS Expertise.",
        capabilities: [
          "Cloud consulting",
          "Cloud infrastructure setup",
          "Cloud migration support",
          "AWS solutions",
          "Microsoft Azure solutions",
          "Cloud storage management",
          "Database hosting",
          "Backup and recovery planning",
          "Infrastructure monitoring",
          "Cloud cost optimization",
        ],
        quoteHref: "/quote#it-quote",
      },
      {
        id: "ai-llm",
        code: "5.11",
        shortLabel: "AI & LLM Data",
        title: "AI & LLM Data Services",
        icon: "fa-solid fa-microchip",
        image: "/images/ai/case-ai-llm.jpg",
        summary: "High-Quality Data Solutions for Intelligent AI Systems.",
        capabilities: [
          "Text annotation and classification",
          "Image annotation and segmentation",
          "Video annotation",
          "Object detection labeling",
          "Audio annotation",
          "Data categorization",
          "Dataset preparation",
          "LLM training data support",
          "Human-in-the-loop quality review",
          "Data validation and consistency checks",
        ],
        quoteHref: "/quote",
      },
    ],
  },
  {
    key: "supporting",
    verticalLabel: "Flagship Vertical 03 · Digital, Creative & BPO Support",
    tabNum: "03",
    tabLabel: "Digital, Creative & BPO Support",
    headline: "Digital Growth, Brand Creative & 24/7 Business Support",
    intro:
      "Integrated digital marketing, brand creative & video production, 24/7 voice & chat customer support, and transcription & translation services under one unified delivery framework.",
    stats: ["4 Specialized Practices", "24/7 Multi-Time-Zone Delivery", "Strict Quality & TAT"],
    items: [
      {
        id: "digital-marketing",
        code: "6.1",
        shortLabel: "Digital Marketing",
        title: "Digital Marketing Services",
        icon: "fa-solid fa-bullhorn",
        image: "/images/ai/case-marketing.jpg",
        summary: "Grow Your Brand. Reach the Right Audience. Generate Business Opportunities.",
        capabilities: [
          "Search Engine Optimization (SEO)",
          "Google Ads and search advertising",
          "Meta Ads – Facebook and Instagram",
          "Social media management",
          "Lead generation campaigns",
          "Content marketing",
          "Website optimization",
          "Email marketing",
          "Analytics and performance reporting",
          "Local SEO and business visibility",
        ],
        quoteHref: "/quote",
      },
      {
        id: "creative-design",
        code: "6.2",
        shortLabel: "Creative & Design",
        title: "Creative & Designing Services",
        icon: "fa-solid fa-palette",
        image: "/images/services/creative-design.jpg",
        summary: "Creative Ideas. Stronger Brand Experiences.",
        capabilities: [
          "Brand identity development",
          "Logo design",
          "Corporate branding",
          "Social media creatives",
          "Promotional posters",
          "Brochure and catalogue design",
          "Presentation design",
          "Video editing",
          "Corporate video production",
          "Motion graphics",
          "Marketing campaign creatives",
        ],
        quoteHref: "/quote",
      },
      {
        id: "voice-chat",
        code: "6.3",
        shortLabel: "24/7 Voice & Chat",
        title: "24/7 Voice & Chat Support",
        icon: "fa-solid fa-headset",
        image: "/images/ai/case-support.jpg",
        summary: "Continuous Customer Support for Businesses Across Time Zones.",
        capabilities: [
          "Inbound voice support",
          "Outbound calling support",
          "Customer query handling",
          "Live chat support",
          "Email support",
          "Ticket management",
          "Customer follow-up",
          "Escalation management",
          "Customer service reporting",
        ],
        quoteHref: "/quote",
      },
      {
        id: "transcription-translation",
        code: "6.4",
        shortLabel: "Transcription & Translation",
        title: "Transcription & Translation Services",
        icon: "fa-solid fa-language",
        image: "/images/ai/case-ai-llm.jpg",
        summary: "Converting Audio, Video and Language Into Usable Data.",
        capabilities: [
          "Audio transcription",
          "Video transcription",
          "Interview and meeting transcription",
          "Voice-to-text conversion",
          "Language translation",
          "Subtitle preparation",
          "Transcript formatting",
          "Transcription quality review",
          "AI dataset transcription support",
        ],
        quoteHref: "/quote",
      },
    ],
  },
];

export const MORTGAGE_CLIENTS = [
  "Mortgage lenders",
  "Banks & financial institutions",
  "Title companies",
  "Mortgage brokers",
  "Loan servicers",
  "Real estate investors",
  "Property preservation companies",
  "Asset management companies",
  "Mortgage service providers",
];

export const SOFTWARE_PROCESS_STEPS = [
  { num: "01", title: "Discovery", desc: "Business goals, workflows & constraints" },
  { num: "02", title: "Architecture", desc: "Scalable data structures & roadmap" },
  { num: "03", title: "UI/UX Design", desc: "Wireframes, prototypes & design systems" },
  { num: "04", title: "Development", desc: "Clean modular builds & API integration" },
  { num: "05", title: "QA & Testing", desc: "Functional, regression & UAT validation" },
  { num: "06", title: "Deployment", desc: "Structured rollout & team onboarding" },
  { num: "07", title: "Support", desc: "Monitoring, updates & enhancements" },
];
