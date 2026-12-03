import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export function getDataRootDir(): string {
  if (process.env.TRUSTITEC_DATA_DIR) {
    return process.env.TRUSTITEC_DATA_DIR;
  }
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "trustitec-data");
  }
  return path.join(process.cwd(), "data");
}

export interface ContactEnquiry {
  id: number;
  full_name: string;
  company_name: string;
  business_email: string;
  phone_number: string;
  country: string;
  service_interested_in: string;
  estimated_volume: string;
  preferred_contact_method: string;
  message: string;
  status: string;
  created_at: string;
}

export interface QuoteRequest {
  id: number;
  full_name: string;
  business_email: string;
  phone: string;
  company: string;
  industry: string;
  service: string;
  description: string;
  expected_volume: string;
  required_tat: string;
  delivery_model: string;
  start_date: string;
  supporting_file_name: string;
  supporting_file_path: string;
  mortgage_process: string;
  files_per_month: string;
  loan_type: string;
  mortgage_platform: string;
  mortgage_tat: string;
  mortgage_qc: string;
  mortgage_engagement: string;
  it_project_type: string;
  existing_tech: string;
  integrations: string;
  platform_preference: string;
  it_timeline: string;
  it_support: string;
  status: string;
  created_at: string;
}

export interface CareerApplication {
  id: number;
  full_name: string;
  email: string;
  mobile_number: string;
  current_location: string;
  position: string;
  experience: string;
  skills: string;
  current_salary: string;
  expected_salary: string;
  notice_period: string;
  resume_file_name: string;
  resume_file_path: string;
  additional_message: string;
  status: string;
  created_at: string;
}

export interface InsightArticle {
  id: number;
  title: string;
  category: string;
  category_slug: string;
  summary: string;
  cta_label: string;
  cta_href: string;
  published: number;
  created_at: string;
}

export interface CareerRole {
  id: number;
  department: string;
  title: string;
  location: string;
  employment_type: string;
  active: number;
  created_at: string;
}

export interface SiteMediaItem {
  slot_key: string;
  label: string;
  section: string;
  used_on: string;
  default_url: string;
  current_url: string;
  sort_order: number;
  updated_at: string;
}

export interface ClientLogo {
  id: number;
  name: string;
  logo_url: string;
  active: number;
  sort_order: number;
  created_at: string;
}

const SCHEMA_VERSION = 5;

const globalForDb = globalThis as unknown as {
  __trustitecDb?: DatabaseSync;
  __trustitecSchemaVersion?: number;
};

function initDatabase(): DatabaseSync {
  const dataDir = getDataRootDir();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "trustitec.db");
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS contact_enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      company_name TEXT NOT NULL,
      business_email TEXT NOT NULL,
      phone_number TEXT NOT NULL,
      country TEXT NOT NULL,
      service_interested_in TEXT NOT NULL,
      estimated_volume TEXT DEFAULT '',
      preferred_contact_method TEXT DEFAULT 'Email',
      message TEXT NOT NULL,
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quote_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      business_email TEXT NOT NULL,
      phone TEXT NOT NULL,
      company TEXT NOT NULL,
      industry TEXT NOT NULL,
      service TEXT NOT NULL,
      description TEXT NOT NULL,
      expected_volume TEXT DEFAULT '',
      required_tat TEXT DEFAULT '',
      delivery_model TEXT DEFAULT '',
      start_date TEXT DEFAULT '',
      supporting_file_name TEXT DEFAULT '',
      supporting_file_path TEXT DEFAULT '',
      mortgage_process TEXT DEFAULT '',
      files_per_month TEXT DEFAULT '',
      loan_type TEXT DEFAULT '',
      mortgage_platform TEXT DEFAULT '',
      mortgage_tat TEXT DEFAULT '',
      mortgage_qc TEXT DEFAULT '',
      mortgage_engagement TEXT DEFAULT '',
      it_project_type TEXT DEFAULT '',
      existing_tech TEXT DEFAULT '',
      integrations TEXT DEFAULT '',
      platform_preference TEXT DEFAULT '',
      it_timeline TEXT DEFAULT '',
      it_support TEXT DEFAULT '',
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS career_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile_number TEXT NOT NULL,
      current_location TEXT NOT NULL,
      position TEXT NOT NULL,
      experience TEXT NOT NULL,
      skills TEXT NOT NULL,
      current_salary TEXT DEFAULT '',
      expected_salary TEXT DEFAULT '',
      notice_period TEXT DEFAULT '',
      resume_file_name TEXT DEFAULT '',
      resume_file_path TEXT DEFAULT '',
      additional_message TEXT DEFAULT '',
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS insights_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      summary TEXT NOT NULL,
      cta_label TEXT DEFAULT 'Learn More',
      cta_href TEXT DEFAULT '/services',
      published INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS career_roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      department TEXT NOT NULL,
      title TEXT NOT NULL,
      location TEXT DEFAULT 'Perundurai / Coimbatore, India',
      employment_type TEXT DEFAULT 'Full-Time',
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_media (
      slot_key TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      section TEXT NOT NULL,
      used_on TEXT NOT NULL,
      default_url TEXT NOT NULL,
      current_url TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS client_logos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Seed default Insights (8 PDF articles) if empty
  const insightCount = db.prepare("SELECT COUNT(*) as c FROM insights_articles").get() as { c: number };
  if (insightCount.c === 0) {
    const insertInsight = db.prepare(`
      INSERT INTO insights_articles (title, category, category_slug, summary, cta_label, cta_href, published)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    const seedInsights = [
      [
        "Understanding the US Mortgage Loan Lifecycle",
        "US Mortgage Industry",
        "mortgage",
        "A practical breakdown of each operational stage from loan origination, processing and title search to pre-closing, settlement, closing, post-closing audits and property preservation.",
        "Explore Mortgage Lifecycle",
        "/services#mortgage",
      ],
      [
        "Pre-Closing Audit vs Post-Closing Audit",
        "Pre-Closing and Post-Closing",
        "closing",
        "How pre-closing quality checkpoints catch data inconsistencies before settlement while post-closing audits verify executed signatures, county recording status and investor delivery readiness.",
        "Compare Audit Scope",
        "/services#pre-closing-audit",
      ],
      [
        "The Role of Title Search in Mortgage Transactions",
        "Title & Settlement Operations",
        "title",
        "Why full title searches, current/two-owner searches, chain-of-title research and curative follow-up protect lenders and buyers by identifying liens, judgments and easements early.",
        "View Title Search Services",
        "/services#title-search",
      ],
      [
        "How Settlement Services Support the Closing Process",
        "Title & Settlement Operations",
        "title",
        "Coordinating settlement file setup, Closing Disclosure and ALTA statement data checks, signing appointments and post-execution document indexing among authorized transaction participants.",
        "View Settlement Support",
        "/services#settlement-services",
      ],
      [
        "Property Preservation: An Overview for Mortgage Servicers",
        "Property Preservation",
        "preservation",
        "How servicers and asset managers coordinate property securing, winterization, lawn care, debris removal, photo verification and vendor QC workflows for vacant and distressed properties.",
        "Explore Property Preservation",
        "/services#property-preservation",
      ],
      [
        "How Businesses Can Benefit From Custom Software",
        "Software Development",
        "software",
        "Streamlining workflows, automating manual processes, integrating third-party APIs and modernizing legacy operations with purpose-built enterprise software.",
        "Explore IT Services",
        "/services#it",
      ],
      [
        "How AI Annotation Supports LLM Development",
        "Artificial Intelligence & LLM Data",
        "ai llm",
        "The importance of structured text classification, image segmentation, audio/video labeling and human-in-the-loop quality review in building reliable AI and LLM datasets.",
        "Explore AI & LLM Data Services",
        "/services#ai-llm",
      ],
      [
        "Choosing the Right SaaS Platform for Business Operations",
        "Cloud & Technology",
        "cloud software",
        "Evaluating HRMS, CRM, ERP, CMS, School Management Systems and custom SaaS architectures to match your organization's operational scale and security requirements.",
        "Explore SaaS Products",
        "/products",
      ],
    ];
    for (const row of seedInsights) {
      insertInsight.run(...row);
    }
  } else {
    // Migrate legacy sub-service insight links to the unified /services page
    db.exec(`
      UPDATE insights_articles SET cta_href = '/services#mortgage' WHERE cta_href = '/services/mortgage';
      UPDATE insights_articles SET cta_href = '/services#it' WHERE cta_href = '/services/it';
      UPDATE insights_articles SET cta_href = '/services#supporting' WHERE cta_href = '/services/supporting';
      UPDATE insights_articles SET cta_href = REPLACE(cta_href, '/services/mortgage#', '/services#') WHERE cta_href LIKE '/services/mortgage#%';
      UPDATE insights_articles SET cta_href = REPLACE(cta_href, '/services/it#', '/services#') WHERE cta_href LIKE '/services/it#%';
      UPDATE insights_articles SET cta_href = REPLACE(cta_href, '/services/supporting#', '/services#') WHERE cta_href LIKE '/services/supporting#%';
    `);
  }

  // Seed default Career Roles (27 PDF roles across 4 departments) if empty
  const roleCount = db.prepare("SELECT COUNT(*) as c FROM career_roles").get() as { c: number };
  if (roleCount.c === 0) {
    const insertRole = db.prepare(`
      INSERT INTO career_roles (department, title, location, employment_type, active)
      VALUES (?, ?, 'Perundurai / Coimbatore, India', 'Full-Time', 1)
    `);
    const seedRoles: Array<[string, string]> = [
      ["Mortgage Operations", "Mortgage Process Associate"],
      ["Mortgage Operations", "Title Search Executive"],
      ["Mortgage Operations", "Title Curative Associate"],
      ["Mortgage Operations", "Pre-Closing Associate"],
      ["Mortgage Operations", "Post-Closing Associate"],
      ["Mortgage Operations", "Mortgage Quality Analyst"],
      ["Mortgage Operations", "Property Preservation Coordinator"],
      ["Mortgage Operations", "Inspection Coordinator"],
      ["IT & Development", "Python Developer"],
      ["IT & Development", "Full Stack Developer"],
      ["IT & Development", "Web Developer"],
      ["IT & Development", "Mobile Application Developer"],
      ["IT & Development", "UI/UX Designer"],
      ["IT & Development", "Software Tester"],
      ["IT & Development", "Cloud Engineer"],
      ["Digital & Creative", "Digital Marketing Executive"],
      ["Digital & Creative", "SEO Specialist"],
      ["Digital & Creative", "Meta Ads Specialist"],
      ["Digital & Creative", "Google Ads Specialist"],
      ["Digital & Creative", "Graphic Designer"],
      ["Digital & Creative", "Video Editor"],
      ["Digital & Creative", "Content Creator"],
      ["AI & Data", "AI Data Annotator"],
      ["AI & Data", "Image Segmentation Associate"],
      ["AI & Data", "Data Quality Analyst"],
      ["AI & Data", "Transcription Associate"],
      ["AI & Data", "Translation Associate"],
    ];
    for (const [dept, title] of seedRoles) {
      insertRole.run(dept, title);
    }
  }

  // Seed editable Site Media slots (idempotent INSERT OR IGNORE for existing DBs)
  const insertMedia = db.prepare(`
    INSERT OR IGNORE INTO site_media (slot_key, label, section, used_on, default_url, current_url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const seedMedia: Array<[string, string, string, string, string, number]> = [
    ["site_logo", "Official Site Logo", "Brand & Identity", "Header, Sticky Header, Mobile Menu, Footer & Admin", "/images/trustitec-logo-official.png", 1],
    ["site_emblem", "Circular Badge Emblem", "Brand & Identity", "Home & About Circular Quality Badge", "/images/trustitec-emblem.svg", 2],
    ["hero_main", "Home Hero Visual (Image / Video)", "Hero & Banners", "Home Page Full-Bleed Hero Showcase", "/videos/trustitec-hero-bg.mp4", 3],
    ["page_title_bg", "Inner Page Banner (Image / Video)", "Hero & Banners", "All Inner Page Title Banners (About, Services, Products, Careers, Contact)", "/videos/trustitec-banner-bg.mp4", 4],
    ["hero_bg_pattern", "Hero Background Texture", "Hero & Banners", "Home Hero Background Layer", "/images/home-2/hero/hero-bg.png", 5],
    ["about_main", "About & Why TrustITec Visual", "About & Services", "Home, About Us & Why TrustITec Pages", "/images/trustitec-about.jpg", 6],
    ["services_quality", "Services Quality Visual", "About & Services", "Services Overview & Quality Commitment", "/images/ai/services-quality.jpg", 7],
    ["case_mortgage", "Case Study: US Mortgage Ops", "Case Studies", "Home & Case Studies Page (Mortgage)", "/images/ai/case-mortgage.jpg", 8],
    ["case_ai_llm", "Case Study: AI & LLM Data", "Case Studies", "Home & Case Studies Page (AI / LLM)", "/images/ai/case-ai-llm.jpg", 9],
    ["case_it_saas", "Case Study: Enterprise IT & SaaS", "Case Studies", "Home & Case Studies Page (IT & SaaS)", "/images/ai/case-it-saas.jpg", 10],
    ["case_marketing", "Case Study: Digital Marketing", "Case Studies", "Case Studies Page (Digital Growth)", "/images/ai/case-marketing.jpg", 11],
    ["case_support", "Case Study: 24/7 Support Ops", "Case Studies", "Case Studies Page (Voice & Chat Support)", "/images/ai/case-support.jpg", 12],
    ["avatar_exec_1", "Client Avatar 01", "Client Stories", "Home & Testimonials Slider", "/images/ai/avatar-exec-1.jpg", 13],
    ["avatar_exec_2", "Client Avatar 02", "Client Stories", "Home & Testimonials Slider", "/images/ai/avatar-exec-2.jpg", 14],
    ["avatar_exec_3", "Client Avatar 03", "Client Stories", "Home & Testimonials Slider", "/images/ai/avatar-exec-3.jpg", 15],
    ["avatar_exec_4", "Client Avatar 04", "Client Stories", "Home & Testimonials Slider", "/images/ai/avatar-exec-4.jpg", 16],
  ];
  for (const [key, label, section, usedOn, url, order] of seedMedia) {
    insertMedia.run(key, label, section, usedOn, url, url, order);
  }

  // One-time v5 migration: switch default Hero & Inner Page Banner slots to Royal Blue looping videos
  // (Tracked via PRAGMA user_version so future admin uploads are never overwritten)
  const userVersionRow = db.prepare("PRAGMA user_version").get() as { user_version: number } | undefined;
  const currentUserVersion = Number(userVersionRow?.user_version ?? 0);
  if (currentUserVersion < 5) {
    db.exec(`
      UPDATE site_media
      SET default_url = '/videos/trustitec-hero-bg.mp4',
          current_url = '/videos/trustitec-hero-bg.mp4',
          label = 'Home Hero Visual (Image / Video)',
          used_on = 'Home Page Full-Bleed Hero Showcase',
          updated_at = datetime('now')
      WHERE slot_key = 'hero_main';

      UPDATE site_media
      SET default_url = '/videos/trustitec-banner-bg.mp4',
          current_url = '/videos/trustitec-banner-bg.mp4',
          label = 'Inner Page Banner (Image / Video)',
          used_on = 'All Inner Page Title Banners (About, Services, Products, Careers, Contact)',
          updated_at = datetime('now')
      WHERE slot_key = 'page_title_bg';

      PRAGMA user_version = 5;
    `);
  }

  // Seed default Client Logos if empty (Admin can add/replace/delete real client company logos anytime)
  const clientLogoCount = db.prepare("SELECT COUNT(*) as c FROM client_logos").get() as { c: number };
  if (clientLogoCount.c === 0) {
    const insertLogo = db.prepare(
      "INSERT INTO client_logos (name, logo_url, active, sort_order) VALUES (?, ?, 1, ?)"
    );
    const seedClients: Array<[string, string, number]> = [
      ["Microsoft Partner", "/images/clients/client-microsoft.svg", 1],
      ["AWS Partner", "/images/clients/client-aws.svg", 2],
      ["US Mortgage Lending", "/images/clients/client-mortgage.svg", 3],
      ["Title & Settlement", "/images/clients/client-title.svg", 4],
      ["Enterprise SaaS", "/images/clients/client-saas.svg", 5],
      ["AI & Data Cloud", "/images/clients/client-ai.svg", 6],
    ];
    for (const [name, url, order] of seedClients) {
      insertLogo.run(name, url, order);
    }
  }

  return db;
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__trustitecDb || globalForDb.__trustitecSchemaVersion !== SCHEMA_VERSION) {
    globalForDb.__trustitecDb = initDatabase();
    globalForDb.__trustitecSchemaVersion = SCHEMA_VERSION;
  }
  return globalForDb.__trustitecDb;
}
