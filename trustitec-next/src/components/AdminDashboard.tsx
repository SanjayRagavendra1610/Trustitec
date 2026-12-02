"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { useMediaUrl } from "./SiteMediaProvider";
import ThemeToggle from "./ThemeToggle";
import type {
  CareerApplication,
  CareerRole,
  ClientLogo,
  ContactEnquiry,
  InsightArticle,
  QuoteRequest,
  SiteMediaItem,
} from "@/lib/db";

interface DashboardPayload {
  adminEmail: string;
  stats: {
    totalEnquiries: number;
    newEnquiries: number;
    totalQuotes: number;
    newQuotes: number;
    totalApplications: number;
    newApplications: number;
    publishedInsights: number;
    activeRoles: number;
    totalMedia: number;
    customMedia: number;
    totalClientLogos: number;
  };
  enquiries: ContactEnquiry[];
  quotes: QuoteRequest[];
  applications: CareerApplication[];
  insights: InsightArticle[];
  roles: CareerRole[];
  media: SiteMediaItem[];
  clientLogos: ClientLogo[];
}

type TabKey = "overview" | "media" | "clients" | "enquiries" | "quotes" | "applications" | "insights" | "roles";

function csvEscape(val: unknown): string {
  let s = String(val ?? "");
  // Prevent CSV/Excel formula injection
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  const normalized = iso.includes("T") ? iso : `${iso.replace(" ", "T")}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboard({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const defaultLogoUrl = useMediaUrl("site_logo", "/images/trustitec-logo-official.png");
  const [tab, setTab] = useState<TabKey>("overview");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mediaSection, setMediaSection] = useState("All");
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; kind: "ok" | "err" } | null>(null);

  const [inspectQuote, setInspectQuote] = useState<QuoteRequest | null>(null);
  const [inspectApp, setInspectApp] = useState<CareerApplication | null>(null);
  const [editInsight, setEditInsight] = useState<InsightArticle | null>(null);
  const [editRole, setEditRole] = useState<CareerRole | null>(null);

  // CMS Creation form state
  const [newInsight, setNewInsight] = useState({
    title: "",
    category: "US Mortgage Industry",
    category_slug: "mortgage",
    summary: "",
    cta_label: "Learn More",
    cta_href: "/services",
  });
  const [newRole, setNewRole] = useState({
    department: "Mortgage Operations",
    title: "",
    location: "Perundurai / Coimbatore, India",
    employment_type: "Full-Time",
  });
  const [newClientName, setNewClientName] = useState("");
  const [newClientFile, setNewClientFile] = useState<File | null>(null);
  const [uploadingClient, setUploadingClient] = useState(false);

  const showToast = (text: string, kind: "ok" | "err" = "ok") => {
    setToast({ text, kind });
    window.setTimeout(() => setToast(null), 3800);
  };

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to load dashboard data.", "err");
        return;
      }
      const json = (await res.json()) as DashboardPayload;
      setData(json);
    } catch {
      showToast("Network error while loading dashboard.", "err");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const updateRecord = async (payload: Record<string, unknown>, message: string) => {
    try {
      const res = await fetch("/api/admin/records", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(message, "ok");
        fetchDashboard();
      } else {
        showToast(json.error || "Update failed.", "err");
      }
    } catch {
      showToast("Network error while updating record.", "err");
    }
  };

  const deleteRecord = async (entity: string, id: number) => {
    if (!window.confirm("Delete this record permanently?")) return;
    try {
      const res = await fetch("/api/admin/records", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, id }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Record deleted.", "ok");
        fetchDashboard();
      } else {
        showToast(json.error || "Delete failed.", "err");
      }
    } catch {
      showToast("Network error while deleting record.", "err");
    }
  };

  const handleCreateInsight = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "insight", ...newInsight }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("New Insight article published to /insights!", "ok");
        setNewInsight({
          title: "",
          category: "US Mortgage Industry",
          category_slug: "mortgage",
          summary: "",
          cta_label: "Learn More",
          cta_href: "/services",
        });
        fetchDashboard();
      } else {
        showToast(json.error || "Unable to publish insight.", "err");
      }
    } catch {
      showToast("Network error while publishing insight.", "err");
    }
  };

  const handleSaveEditInsight = async (e: FormEvent) => {
    e.preventDefault();
    if (!editInsight) return;
    try {
      const res = await fetch("/api/admin/records", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "insight", ...editInsight }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Insight article updated!", "ok");
        setEditInsight(null);
        fetchDashboard();
      } else {
        showToast(json.error || "Unable to save insight changes.", "err");
      }
    } catch {
      showToast("Network error while updating insight.", "err");
    }
  };

  const handleMediaUpload = async (slotKey: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingSlot(slotKey);
    setMediaError(null);

    try {
      const fd = new FormData();
      fd.append("slot_key", slotKey);
      fd.append("file", file);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setMediaError(json.error || "Image upload failed.");
      } else {
        const opt = json.optimization as
          | {
              optimized: boolean;
              originalBytes: number;
              optimizedBytes: number;
              mediaType?: "image" | "video";
            }
          | undefined;
        const fmt = (b: number) =>
          b >= 1024 * 1024
            ? `${(b / (1024 * 1024)).toFixed(2)} MB`
            : `${Math.max(1, Math.round(b / 1024))} KB`;
        if (opt?.mediaType === "video") {
          showToast(`Hero video uploaded live (${fmt(opt.optimizedBytes)})!`, "ok");
        } else if (opt?.optimized && opt.originalBytes > 0) {
          showToast(`Optimized to WebP (${fmt(opt.originalBytes)} → ${fmt(opt.optimizedBytes)})!`, "ok");
        } else {
          showToast("Image updated live across the site!", "ok");
        }
        await fetchDashboard();
        router.refresh();
      }
    } catch {
      setMediaError("Network error while uploading image.");
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleMediaReset = async (slotKey: string) => {
    if (!window.confirm("Reset this image back to the original TrustITec default?")) return;
    setUploadingSlot(slotKey);
    setMediaError(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot_key: slotKey }),
      });
      if (res.ok) {
        showToast("Image reset to default.", "ok");
        await fetchDashboard();
        router.refresh();
      } else {
        const json = await res.json().catch(() => ({}));
        setMediaError(json.error || "Unable to reset image.");
      }
    } catch {
      setMediaError("Network error while resetting image.");
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleUploadClientLogo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newClientName.trim() || !newClientFile) {
      showToast("Please enter company name and select a logo image.", "err");
      return;
    }
    setUploadingClient(true);
    const formEl = e.currentTarget;
    try {
      const fd = new FormData();
      fd.append("name", newClientName.trim());
      fd.append("file", newClientFile);
      const res = await fetch("/api/admin/clients", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(`Added "${newClientName.trim()}" logo to About Us marquee!`, "ok");
        setNewClientName("");
        setNewClientFile(null);
        formEl.reset();
        fetchDashboard();
      } else {
        showToast(json.error || "Failed to upload client logo.", "err");
      }
    } catch {
      showToast("Network error while uploading client logo.", "err");
    } finally {
      setUploadingClient(false);
    }
  };

  const handleToggleClientLogo = async (logo: ClientLogo) => {
    try {
      const res = await fetch("/api/admin/clients", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: logo.id, active: logo.active ? 0 : 1 }),
      });
      if (res.ok) {
        showToast(logo.active ? "Client logo hidden." : "Client logo visible.", "ok");
        fetchDashboard();
      } else {
        showToast("Unable to update client logo.", "err");
      }
    } catch {
      showToast("Network error.", "err");
    }
  };

  const handleDeleteClientLogo = async (logo: ClientLogo) => {
    if (!window.confirm(`Delete client logo "${logo.name}" permanently?`)) return;
    try {
      const res = await fetch("/api/admin/clients", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: logo.id }),
      });
      if (res.ok) {
        showToast("Client logo deleted.", "ok");
        fetchDashboard();
      } else {
        showToast("Unable to delete client logo.", "err");
      }
    } catch {
      showToast("Network error.", "err");
    }
  };

  const handleCreateRole = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "role", ...newRole }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("New Career role published to /careers!", "ok");
        setNewRole({
          department: "Mortgage Operations",
          title: "",
          location: "Perundurai / Coimbatore, India",
          employment_type: "Full-Time",
        });
        fetchDashboard();
      } else {
        showToast(json.error || "Unable to add career role.", "err");
      }
    } catch {
      showToast("Network error while adding career role.", "err");
    }
  };

  const handleSaveEditRole = async (e: FormEvent) => {
    e.preventDefault();
    if (!editRole) return;
    try {
      const res = await fetch("/api/admin/records", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "role", ...editRole }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast("Career role updated!", "ok");
        setEditRole(null);
        fetchDashboard();
      } else {
        showToast(json.error || "Unable to update career role.", "err");
      }
    } catch {
      showToast("Network error while updating career role.", "err");
    }
  };

  const q = search.trim().toLowerCase();

  const filteredEnquiries = (data?.enquiries || []).filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (!q) return true;
    return [item.full_name, item.company_name, item.business_email, item.service_interested_in, item.message]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const filteredQuotes = (data?.quotes || []).filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (!q) return true;
    return [item.full_name, item.company, item.business_email, item.service, item.industry, item.description]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const filteredApps = (data?.applications || []).filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (!q) return true;
    return [item.full_name, item.email, item.position, item.skills, item.current_location]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const exportEnquiriesCsv = () => {
    downloadCsv(
      `trustitec-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Date", "Name", "Company", "Email", "Phone", "Country", "Service", "Volume", "Contact Method", "Status", "Message"],
      filteredEnquiries.map((e) => [
        e.id, e.created_at, e.full_name, e.company_name, e.business_email, e.phone_number,
        e.country, e.service_interested_in, e.estimated_volume, e.preferred_contact_method, e.status, e.message,
      ])
    );
    showToast(`Exported ${filteredEnquiries.length} enquiry record(s) to CSV.`, "ok");
  };

  const exportQuotesCsv = () => {
    downloadCsv(
      `trustitec-quotes-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "ID", "Date", "Name", "Company", "Email", "Phone", "Industry", "Service", "Delivery Model",
        "Volume", "TAT", "Start Date", "Status", "Description", "Mortgage Process", "Files/Mo",
        "Loan Type", "IT Project Type", "Existing Tech", "Target Timeline",
      ],
      filteredQuotes.map((qt) => [
        qt.id, qt.created_at, qt.full_name, qt.company, qt.business_email, qt.phone, qt.industry,
        qt.service, qt.delivery_model, qt.expected_volume, qt.required_tat, qt.start_date, qt.status,
        qt.description, qt.mortgage_process, qt.files_per_month, qt.loan_type, qt.it_project_type,
        qt.existing_tech, qt.it_timeline,
      ])
    );
    showToast(`Exported ${filteredQuotes.length} quote request(s) to CSV.`, "ok");
  };

  const exportAppsCsv = () => {
    downloadCsv(
      `trustitec-applications-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Date", "Name", "Email", "Mobile", "Location", "Position", "Experience", "Skills", "Current Salary", "Expected Salary", "Notice Period", "Status", "Message"],
      filteredApps.map((ap) => [
        ap.id, ap.created_at, ap.full_name, ap.email, ap.mobile_number, ap.current_location,
        ap.position, ap.experience, ap.skills, ap.current_salary, ap.expected_salary,
        ap.notice_period, ap.status, ap.additional_message,
      ])
    );
    showToast(`Exported ${filteredApps.length} career application(s) to CSV.`, "ok");
  };

  const navItems: Array<{ key: TabKey; label: string; icon: string; count?: number }> = [
    { key: "overview", label: "Overview", icon: "fa-regular fa-grid-2" },
    { key: "media", label: "Site Images", icon: "fa-regular fa-images", count: data?.stats.totalMedia },
    { key: "clients", label: "Client Logos", icon: "fa-regular fa-handshake", count: data?.stats.totalClientLogos },
    { key: "enquiries", label: "Contact Enquiries", icon: "fa-regular fa-envelope", count: data?.stats.totalEnquiries },
    { key: "quotes", label: "Quote Requests", icon: "fa-regular fa-file-invoice", count: data?.stats.totalQuotes },
    { key: "applications", label: "Career Applications", icon: "fa-regular fa-user-tie", count: data?.stats.totalApplications },
    { key: "insights", label: "Insights CMS", icon: "fa-regular fa-newspaper", count: data?.stats.publishedInsights },
    { key: "roles", label: "Career Roles CMS", icon: "fa-regular fa-briefcase", count: data?.stats.activeRoles },
  ];

  const liveLogoUrl =
    data?.media?.find((m) => m.slot_key === "site_logo")?.current_url || defaultLogoUrl;

  const mediaSections = [
    "All",
    ...Array.from(new Set((data?.media || []).map((m) => m.section))),
  ];

  const filteredMedia = (data?.media || []).filter((item) => {
    if (mediaSection !== "All" && item.section !== mediaSection) return false;
    if (!q) return true;
    return [item.label, item.section, item.used_on, item.slot_key].join(" ").toLowerCase().includes(q);
  });

  return (
    <div className="tt-admin-root">
      <div className="tt-admin-layout">
        {/* Sidebar */}
        <aside className="tt-admin-sidebar">
          <div className="tt-admin-logo">
            <img src={liveLogoUrl} alt="TrustITec" />
          </div>

          <nav className="tt-admin-nav">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`tt-admin-nav-btn${tab === item.key ? " active" : ""}`}
                onClick={() => {
                  setTab(item.key);
                  setSearch("");
                  setStatusFilter("all");
                }}
              >
                <span className="d-flex align-items-center gap-2">
                  <i className={item.icon} />
                  {item.label}
                </span>
                {typeof item.count === "number" && (
                  <span className="tt-admin-nav-count">{item.count}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-3 tt-admin-sidebar-footer" style={{ borderTop: "1px solid var(--adm-border)" }}>
            <Link href="/" className="tt-admin-btn w-100 justify-content-center mb-2">
              <i className="fa-regular fa-arrow-up-right-from-square" />
              View Live Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="tt-admin-btn tt-admin-btn--danger w-100 justify-content-center"
            >
              <i className="fa-regular fa-right-from-bracket" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="tt-admin-main">
          <header className="tt-admin-topbar">
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "var(--adm-text)" }}>
                {navItems.find((n) => n.key === tab)?.label}
              </h1>
              <span style={{ fontSize: 12.5, color: "var(--adm-muted)" }}>
                Signed in as {data?.adminEmail || initialEmail}
              </span>
            </div>

            <div className="d-flex align-items-center flex-wrap gap-2">
              {toast && (
                <span className={`tt-admin-pill ${toast.kind === "err" ? "tt-admin-pill--err" : "tt-admin-pill--ok"}`}>
                  {toast.text}
                </span>
              )}
              <button type="button" onClick={fetchDashboard} className="tt-admin-btn">
                <i className="fa-regular fa-arrows-rotate" />
                Refresh
              </button>
              <ThemeToggle />
            </div>
          </header>

          <div className="tt-admin-content">
            {loading && !data ? (
              <div className="tt-admin-card text-center py-5">Loading dashboard data...</div>
            ) : (
              <>
                {/* OVERVIEW TAB */}
                {tab === "overview" && data && (
                  <>
                    <div className="tt-admin-stat-grid">
                      <div className="tt-admin-card" style={{ cursor: "pointer" }} onClick={() => setTab("enquiries")}>
                        <div className="tt-admin-stat-label">Contact Enquiries</div>
                        <div className="d-flex align-items-baseline justify-content-between">
                          <span className="tt-admin-stat-value">{data.stats.totalEnquiries}</span>
                          {data.stats.newEnquiries > 0 && (
                            <span className="tt-admin-pill tt-admin-pill--new">
                              {data.stats.newEnquiries} new
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="tt-admin-card" style={{ cursor: "pointer" }} onClick={() => setTab("quotes")}>
                        <div className="tt-admin-stat-label">Quote Requests</div>
                        <div className="d-flex align-items-baseline justify-content-between">
                          <span className="tt-admin-stat-value">{data.stats.totalQuotes}</span>
                          {data.stats.newQuotes > 0 && (
                            <span className="tt-admin-pill tt-admin-pill--new">
                              {data.stats.newQuotes} new
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="tt-admin-card" style={{ cursor: "pointer" }} onClick={() => setTab("applications")}>
                        <div className="tt-admin-stat-label">Career Applications</div>
                        <div className="d-flex align-items-baseline justify-content-between">
                          <span className="tt-admin-stat-value">{data.stats.totalApplications}</span>
                          {data.stats.newApplications > 0 && (
                            <span className="tt-admin-pill tt-admin-pill--new">
                              {data.stats.newApplications} new
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="tt-admin-card" style={{ cursor: "pointer" }} onClick={() => setTab("insights")}>
                        <div className="tt-admin-stat-label">Published Insights</div>
                        <div className="tt-admin-stat-value">{data.stats.publishedInsights}</div>
                      </div>
                      <div className="tt-admin-card" style={{ cursor: "pointer" }} onClick={() => setTab("roles")}>
                        <div className="tt-admin-stat-label">Active Career Roles</div>
                        <div className="tt-admin-stat-value">{data.stats.activeRoles}</div>
                      </div>
                      <div className="tt-admin-card" style={{ cursor: "pointer" }} onClick={() => setTab("media")}>
                        <div className="tt-admin-stat-label">Managed Site Images</div>
                        <div className="d-flex align-items-baseline justify-content-between">
                          <span className="tt-admin-stat-value">{data.stats.totalMedia}</span>
                          <span className="tt-admin-pill tt-admin-pill--ok">
                            {data.stats.customMedia} custom
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="row g-4">
                      <div className="col-lg-6">
                        <div className="tt-admin-card h-100">
                          <div className="d-flex align-items-center justify-content-between mb-3">
                            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Recent Contact Enquiries</h3>
                            <button type="button" className="tt-admin-btn" onClick={() => setTab("enquiries")}>
                              View All
                            </button>
                          </div>
                          {data.enquiries.length === 0 ? (
                            <p style={{ color: "var(--adm-muted)", fontSize: 13.5 }}>No enquiries yet. Submissions from /contact appear here instantly.</p>
                          ) : (
                            <div className="d-flex flex-column gap-2">
                              {data.enquiries.slice(0, 5).map((e) => (
                                <div key={e.id} className="p-3 rounded" style={{ background: "var(--adm-surface-2)", border: "1px solid var(--adm-border)" }}>
                                  <div className="d-flex justify-content-between gap-2">
                                    <strong>{e.full_name} — {e.company_name}</strong>
                                    <span className="tt-admin-pill">{e.status}</span>
                                  </div>
                                  <div style={{ fontSize: 12.5, color: "var(--adm-muted)" }}>
                                    {e.service_interested_in} • {e.business_email} • {formatDate(e.created_at)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="col-lg-6">
                        <div className="tt-admin-card h-100">
                          <div className="d-flex align-items-center justify-content-between mb-3">
                            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Recent Quote &amp; Career Activity</h3>
                            <button type="button" className="tt-admin-btn" onClick={() => setTab("quotes")}>
                              Quotes
                            </button>
                          </div>
                          {data.quotes.length === 0 && data.applications.length === 0 ? (
                            <p style={{ color: "var(--adm-muted)", fontSize: 13.5 }}>No quotes or applications yet. Submissions from /quote and /careers appear here.</p>
                          ) : (
                            <div className="d-flex flex-column gap-2">
                              {data.quotes.slice(0, 3).map((qt) => (
                                <div key={`q-${qt.id}`} className="p-3 rounded" style={{ background: "var(--adm-surface-2)", border: "1px solid var(--adm-border)" }}>
                                  <div className="d-flex justify-content-between gap-2">
                                    <strong>Quote: {qt.company}</strong>
                                    <span className="tt-admin-pill tt-admin-pill--new">{qt.status}</span>
                                  </div>
                                  <div style={{ fontSize: 12.5, color: "var(--adm-muted)" }}>
                                    {qt.service} • {qt.full_name} • {formatDate(qt.created_at)}
                                  </div>
                                </div>
                              ))}
                              {data.applications.slice(0, 3).map((ap) => (
                                <div key={`a-${ap.id}`} className="p-3 rounded" style={{ background: "var(--adm-surface-2)", border: "1px solid var(--adm-border)" }}>
                                  <div className="d-flex justify-content-between gap-2">
                                    <strong>Applicant: {ap.full_name}</strong>
                                    <span className="tt-admin-pill">{ap.status}</span>
                                  </div>
                                  <div style={{ fontSize: 12.5, color: "var(--adm-muted)" }}>
                                    {ap.position} • {ap.experience} • {formatDate(ap.created_at)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* SITE IMAGES / MEDIA MANAGER TAB */}
                {tab === "media" && data && (
                  <>
                    <div className="tt-admin-card mb-4">
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
                        <div>
                          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
                            Manage All Website Images ({data.media.length} Slots)
                          </h3>
                          <p style={{ fontSize: 13, color: "var(--adm-muted)", margin: "4px 0 0" }}>
                            Upload PNG, JPG, WEBP, SVG or GIF (up to 15 MB), or MP4 / WebM looping videos (up to 30 MB) for the Home Hero &amp; Inner Page Banner slots.
                          </p>
                        </div>
                        <div style={{ minWidth: 260 }}>
                          <input
                            type="search"
                            className="tt-admin-input"
                            placeholder="Search image name or page..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="tt-media-filter-bar">
                        {mediaSections.map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            className={`tt-media-filter-btn${mediaSection === sec ? " active" : ""}`}
                            onClick={() => setMediaSection(sec)}
                          >
                            {sec}
                          </button>
                        ))}
                      </div>

                      {mediaError && (
                        <div
                          className="mt-3 p-3 rounded"
                          style={{
                            background: "rgba(239, 68, 68, 0.14)",
                            border: "1px solid rgba(239, 68, 68, 0.35)",
                            color: "#f87171",
                            fontSize: 13,
                          }}
                        >
                          {mediaError}
                        </div>
                      )}
                    </div>

                    <div className="tt-media-grid">
                      {filteredMedia.map((item) => {
                        const isCustom = item.current_url !== item.default_url;
                        const isBusy = uploadingSlot === item.slot_key;
                        const isLogoLike =
                          item.slot_key === "site_logo" || item.slot_key === "site_emblem";
                        const supportsVideo =
                          item.slot_key === "hero_main" || item.slot_key === "page_title_bg";
                        const isCurrentVideo = /\.(mp4|webm)(\?|$)/i.test(item.current_url || "");
                        const videoPoster =
                          item.slot_key === "page_title_bg"
                            ? "/images/background/page-title.jpg"
                            : "/images/trustitec-hero.jpg";
                        const badgeText = isCurrentVideo
                          ? isCustom
                            ? "Custom Video"
                            : "Default Video"
                          : isCustom
                            ? "Custom"
                            : "Default";
                        return (
                          <div className="tt-media-card" key={item.slot_key}>
                            <div className="tt-media-preview">
                              {isCurrentVideo ? (
                                <video
                                  src={item.current_url}
                                  poster={videoPoster}
                                  autoPlay
                                  muted
                                  loop
                                  playsInline
                                  className="tt-media-cover"
                                />
                              ) : (
                                <img
                                  src={item.current_url}
                                  alt={item.label}
                                  className={isLogoLike ? "tt-media-contain" : "tt-media-cover"}
                                />
                              )}
                              <span
                                className={`tt-admin-pill ${isCustom ? "tt-admin-pill--ok" : ""}`}
                                style={{ position: "absolute", top: 10, right: 10, backdropFilter: "blur(8px)" }}
                              >
                                {badgeText}
                              </span>
                            </div>

                            <div className="tt-media-body">
                              <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                <strong style={{ fontSize: 15 }}>{item.label}</strong>
                                <span className="tt-admin-pill" style={{ fontSize: 11 }}>
                                  {item.section}
                                </span>
                              </div>
                              <p
                                style={{
                                  fontSize: 12.5,
                                  color: "var(--adm-muted)",
                                  margin: "0 0 14px",
                                  lineHeight: 1.45,
                                }}
                              >
                                <i className="fa-regular fa-location-dot me-1" />
                                {item.used_on}
                                {supportsVideo && (
                                  <span className="d-block mt-1" style={{ color: "#7aa2ff" }}>
                                    <i className="fa-regular fa-film me-1" />
                                    Supports Image or MP4 / WebM Looping Video (max 30 MB)
                                  </span>
                                )}
                              </p>

                              <div className="mt-auto d-flex flex-wrap gap-2">
                                <label
                                  className="tt-admin-btn tt-admin-btn--primary"
                                  style={{ cursor: isBusy ? "wait" : "pointer", opacity: isBusy ? 0.65 : 1 }}
                                >
                                  <i className={isBusy ? "fa-regular fa-spinner fa-spin" : "fa-regular fa-upload"} />
                                  {isBusy
                                    ? "Uploading..."
                                    : supportsVideo
                                      ? "Change Image / Video"
                                      : "Change Image"}
                                  <input
                                    type="file"
                                    accept={
                                      supportsVideo
                                        ? ".png,.jpg,.jpeg,.webp,.svg,.gif,.mp4,.webm,image/*,video/mp4,video/webm"
                                        : ".png,.jpg,.jpeg,.webp,.svg,.gif,image/*"
                                    }
                                    disabled={isBusy}
                                    style={{ display: "none" }}
                                    onChange={(e) => handleMediaUpload(item.slot_key, e)}
                                  />
                                </label>

                                <a
                                  href={item.current_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="tt-admin-btn"
                                  title="Open full image"
                                >
                                  <i className="fa-regular fa-eye" />
                                </a>

                                {isCustom && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    className="tt-admin-btn tt-admin-btn--danger"
                                    onClick={() => handleMediaReset(item.slot_key)}
                                  >
                                    <i className="fa-regular fa-rotate-left" />
                                    Reset
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* CLIENT LOGOS MANAGER TAB */}
                {tab === "clients" && data && (
                  <div className="row g-4">
                    <div className="col-lg-4">
                      <div className="tt-admin-card">
                        <h3 style={{ fontSize: 16, fontWeight: 700 }} className="mb-2">
                          Add Client Company Logo
                        </h3>
                        <p style={{ fontSize: 12.5, color: "var(--adm-muted)" }} className="mb-3">
                          Uploaded logos appear immediately as crisp white rounded cards in the sliding{" "}
                          <strong>Our Clients</strong> marquee on the About Us page.
                        </p>
                        <form onSubmit={handleUploadClientLogo} className="d-flex flex-column gap-3">
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Company Name *</label>
                            <input
                              className="tt-admin-input mt-1"
                              value={newClientName}
                              onChange={(e) => setNewClientName(e.target.value)}
                              placeholder="e.g., V-Guard, Apex Lending LLC..."
                              required
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Logo Image (PNG, JPG, WEBP, SVG) *</label>
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp,.svg,image/*"
                              className="tt-admin-input mt-1"
                              onChange={(e) => setNewClientFile(e.target.files?.[0] || null)}
                              required
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={uploadingClient}
                            className="tt-admin-btn tt-admin-btn--primary justify-content-center"
                          >
                            <i className={uploadingClient ? "fa-regular fa-spinner fa-spin" : "fa-regular fa-upload"} />
                            {uploadingClient ? "Uploading..." : "Upload Client Logo"}
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="col-lg-8">
                      <div className="tt-admin-card">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
                            Active Client Logos ({data.clientLogos?.length || 0})
                          </h3>
                          <Link href="/about#our-clients" className="tt-admin-btn">
                            <i className="fa-regular fa-eye" />
                            Preview on About Us
                          </Link>
                        </div>

                        {!data.clientLogos || data.clientLogos.length === 0 ? (
                          <p style={{ color: "var(--adm-muted)", fontSize: 13.5 }}>
                            No client logos added yet. Upload your first client company logo on the left!
                          </p>
                        ) : (
                          <div className="tt-media-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
                            {data.clientLogos.map((logo) => (
                              <div className="tt-media-card" key={logo.id}>
                                <div
                                  style={{
                                    height: 112,
                                    background: "#ffffff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "16px 20px",
                                    borderBottom: "1px solid var(--adm-border)",
                                    position: "relative",
                                  }}
                                >
                                  <img
                                    src={logo.logo_url}
                                    alt={logo.name}
                                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                                  />
                                  <span
                                    className={`tt-admin-pill ${logo.active ? "tt-admin-pill--ok" : ""}`}
                                    style={{ position: "absolute", top: 8, right: 8, fontSize: 10.5 }}
                                  >
                                    {logo.active ? "Visible" : "Hidden"}
                                  </span>
                                </div>
                                <div className="tt-media-body" style={{ padding: 12 }}>
                                  <strong style={{ fontSize: 14, marginBottom: 10 }}>{logo.name}</strong>
                                  <div className="d-flex gap-2 mt-auto">
                                    <button
                                      type="button"
                                      className="tt-admin-btn"
                                      style={{ padding: "6px 10px", fontSize: 12.5 }}
                                      onClick={() => handleToggleClientLogo(logo)}
                                    >
                                      {logo.active ? "Hide" : "Show"}
                                    </button>
                                    <button
                                      type="button"
                                      className="tt-admin-btn tt-admin-btn--danger"
                                      style={{ padding: "6px 10px", fontSize: 12.5 }}
                                      onClick={() => handleDeleteClientLogo(logo)}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* CONTACT ENQUIRIES TAB */}
                {tab === "enquiries" && data && (
                  <div className="tt-admin-card">
                    <div className="row g-2 mb-3 align-items-center">
                      <div className="col-md-6">
                        <input
                          type="search"
                          className="tt-admin-input"
                          placeholder="Search name, company, email, service or message..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                      <div className="col-md-3">
                        <select
                          className="tt-admin-select"
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="all">All Statuses</option>
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                      <div className="col-md-3 text-md-end">
                        <button
                          type="button"
                          className="tt-admin-btn tt-admin-btn--primary w-100 justify-content-center"
                          onClick={exportEnquiriesCsv}
                          disabled={filteredEnquiries.length === 0}
                        >
                          <i className="fa-regular fa-file-csv" />
                          Export CSV ({filteredEnquiries.length})
                        </button>
                      </div>
                    </div>

                    <div className="tt-admin-table-wrap">
                      <table className="tt-admin-table">
                        <thead>
                          <tr>
                            <th># / Date</th>
                            <th>Contact</th>
                            <th>Service &amp; Scope</th>
                            <th>Message</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredEnquiries.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-4">No enquiries found.</td></tr>
                          ) : (
                            filteredEnquiries.map((item) => (
                              <tr key={item.id}>
                                <td style={{ whiteSpace: "nowrap" }}>
                                  <strong>#{item.id}</strong>
                                  <div style={{ fontSize: 11.5, color: "var(--adm-muted)" }}>
                                    {formatDate(item.created_at)}
                                  </div>
                                </td>
                                <td>
                                  <strong>{item.full_name}</strong>
                                  <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                    {item.company_name} ({item.country})<br />
                                    {item.business_email} • {item.phone_number}
                                  </div>
                                </td>
                                <td>
                                  <div>{item.service_interested_in}</div>
                                  <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                    Vol: {item.estimated_volume || "—"} • Via: {item.preferred_contact_method}
                                  </div>
                                </td>
                                <td style={{ maxWidth: 300 }}>{item.message}</td>
                                <td>
                                  <select
                                    className="tt-admin-select"
                                    style={{ minWidth: 130 }}
                                    value={item.status}
                                    onChange={(e) =>
                                      updateRecord(
                                        { entity: "enquiry", id: item.id, status: e.target.value },
                                        `Enquiry #${item.id} marked ${e.target.value}`
                                      )
                                    }
                                  >
                                    <option value="new">New</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="closed">Closed</option>
                                  </select>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="tt-admin-btn tt-admin-btn--danger"
                                    onClick={() => deleteRecord("enquiry", item.id)}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* QUOTE REQUESTS TAB */}
                {tab === "quotes" && data && (
                  <div className="tt-admin-card">
                    <div className="row g-2 mb-3 align-items-center">
                      <div className="col-md-6">
                        <input
                          type="search"
                          className="tt-admin-input"
                          placeholder="Search quote company, name, service, industry..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                      <div className="col-md-3">
                        <select
                          className="tt-admin-select"
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="all">All Statuses</option>
                          <option value="new">New</option>
                          <option value="reviewing">Reviewing</option>
                          <option value="quoted">Quoted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                      <div className="col-md-3 text-md-end">
                        <button
                          type="button"
                          className="tt-admin-btn tt-admin-btn--primary w-100 justify-content-center"
                          onClick={exportQuotesCsv}
                          disabled={filteredQuotes.length === 0}
                        >
                          <i className="fa-regular fa-file-csv" />
                          Export CSV ({filteredQuotes.length})
                        </button>
                      </div>
                    </div>

                    <div className="tt-admin-table-wrap">
                      <table className="tt-admin-table">
                        <thead>
                          <tr>
                            <th># / Date</th>
                            <th>Client</th>
                            <th>Service &amp; Delivery</th>
                            <th>Attachment</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredQuotes.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-4">No quote requests found.</td></tr>
                          ) : (
                            filteredQuotes.map((qt) => (
                              <tr key={qt.id}>
                                <td style={{ whiteSpace: "nowrap" }}>
                                  <strong>#{qt.id}</strong>
                                  <div style={{ fontSize: 11.5, color: "var(--adm-muted)" }}>
                                    {formatDate(qt.created_at)}
                                  </div>
                                </td>
                                <td>
                                  <strong>{qt.company}</strong>
                                  <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                    {qt.full_name} • {qt.industry}<br />
                                    {qt.business_email} • {qt.phone}
                                  </div>
                                </td>
                                <td>
                                  <div>{qt.service}</div>
                                  <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                    Model: {qt.delivery_model || "—"} • TAT: {qt.required_tat || "—"}
                                  </div>
                                </td>
                                <td>
                                  {qt.supporting_file_path ? (
                                    <a
                                      href={`/api/admin/files/${encodeURIComponent(qt.supporting_file_path)}`}
                                      className="tt-admin-btn"
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <i className="fa-regular fa-download" />
                                      File
                                    </a>
                                  ) : (
                                    <span style={{ color: "var(--adm-muted)" }}>None</span>
                                  )}
                                </td>
                                <td>
                                  <select
                                    className="tt-admin-select"
                                    style={{ minWidth: 130 }}
                                    value={qt.status}
                                    onChange={(e) =>
                                      updateRecord(
                                        { entity: "quote", id: qt.id, status: e.target.value },
                                        `Quote #${qt.id} updated`
                                      )
                                    }
                                  >
                                    <option value="new">New</option>
                                    <option value="reviewing">Reviewing</option>
                                    <option value="quoted">Quoted</option>
                                    <option value="closed">Closed</option>
                                  </select>
                                </td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <button
                                      type="button"
                                      className="tt-admin-btn"
                                      onClick={() => setInspectQuote(qt)}
                                    >
                                      Details
                                    </button>
                                    <button
                                      type="button"
                                      className="tt-admin-btn tt-admin-btn--danger"
                                      onClick={() => deleteRecord("quote", qt.id)}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* CAREER APPLICATIONS TAB */}
                {tab === "applications" && data && (
                  <div className="tt-admin-card">
                    <div className="row g-2 mb-3 align-items-center">
                      <div className="col-md-6">
                        <input
                          type="search"
                          className="tt-admin-input"
                          placeholder="Search applicant name, position, skills or location..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                      <div className="col-md-3">
                        <select
                          className="tt-admin-select"
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="all">All Statuses</option>
                          <option value="new">New</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="interview">Interview</option>
                          <option value="hired">Hired</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                      <div className="col-md-3 text-md-end">
                        <button
                          type="button"
                          className="tt-admin-btn tt-admin-btn--primary w-100 justify-content-center"
                          onClick={exportAppsCsv}
                          disabled={filteredApps.length === 0}
                        >
                          <i className="fa-regular fa-file-csv" />
                          Export CSV ({filteredApps.length})
                        </button>
                      </div>
                    </div>

                    <div className="tt-admin-table-wrap">
                      <table className="tt-admin-table">
                        <thead>
                          <tr>
                            <th># / Date</th>
                            <th>Candidate</th>
                            <th>Role &amp; Experience</th>
                            <th>Resume</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredApps.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-4">No applications found.</td></tr>
                          ) : (
                            filteredApps.map((ap) => (
                              <tr key={ap.id}>
                                <td style={{ whiteSpace: "nowrap" }}>
                                  <strong>#{ap.id}</strong>
                                  <div style={{ fontSize: 11.5, color: "var(--adm-muted)" }}>
                                    {formatDate(ap.created_at)}
                                  </div>
                                </td>
                                <td>
                                  <strong>{ap.full_name}</strong>
                                  <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                    {ap.email} • {ap.mobile_number}<br />
                                    {ap.current_location}
                                  </div>
                                </td>
                                <td>
                                  <div><strong>{ap.position}</strong></div>
                                  <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                    Exp: {ap.experience} • Notice: {ap.notice_period || "—"}
                                  </div>
                                </td>
                                <td>
                                  {ap.resume_file_path ? (
                                    <a
                                      href={`/api/admin/files/${encodeURIComponent(ap.resume_file_path)}`}
                                      className="tt-admin-btn"
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <i className="fa-regular fa-file-arrow-down" />
                                      Resume
                                    </a>
                                  ) : (
                                    <span style={{ color: "var(--adm-muted)" }}>None</span>
                                  )}
                                </td>
                                <td>
                                  <select
                                    className="tt-admin-select"
                                    style={{ minWidth: 130 }}
                                    value={ap.status}
                                    onChange={(e) =>
                                      updateRecord(
                                        { entity: "application", id: ap.id, status: e.target.value },
                                        `Application #${ap.id} marked ${e.target.value}`
                                      )
                                    }
                                  >
                                    <option value="new">New</option>
                                    <option value="shortlisted">Shortlisted</option>
                                    <option value="interview">Interview</option>
                                    <option value="hired">Hired</option>
                                    <option value="rejected">Rejected</option>
                                  </select>
                                </td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <button
                                      type="button"
                                      className="tt-admin-btn"
                                      onClick={() => setInspectApp(ap)}
                                    >
                                      Details
                                    </button>
                                    <button
                                      type="button"
                                      className="tt-admin-btn tt-admin-btn--danger"
                                      onClick={() => deleteRecord("application", ap.id)}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* INSIGHTS CMS TAB */}
                {tab === "insights" && data && (
                  <div className="row g-4">
                    <div className="col-lg-4">
                      <div className="tt-admin-card">
                        <h3 style={{ fontSize: 16, fontWeight: 700 }} className="mb-3">
                          Publish New Insight
                        </h3>
                        <form onSubmit={handleCreateInsight} className="d-flex flex-column gap-3">
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Article Title *</label>
                            <input
                              className="tt-admin-input mt-1"
                              value={newInsight.title}
                              onChange={(e) => setNewInsight({ ...newInsight, title: e.target.value })}
                              placeholder="e.g., AI Quality Checks in Mortgage Audits"
                              required
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Category Label *</label>
                            <input
                              className="tt-admin-input mt-1"
                              value={newInsight.category}
                              onChange={(e) => setNewInsight({ ...newInsight, category: e.target.value })}
                              required
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Filter Tag</label>
                            <select
                              className="tt-admin-select mt-1"
                              value={newInsight.category_slug}
                              onChange={(e) => setNewInsight({ ...newInsight, category_slug: e.target.value })}
                            >
                              <option value="mortgage">mortgage</option>
                              <option value="title">title</option>
                              <option value="closing">closing</option>
                              <option value="preservation">preservation</option>
                              <option value="software">software</option>
                              <option value="cloud">cloud</option>
                              <option value="ai">ai</option>
                              <option value="llm">llm</option>
                              <option value="marketing">marketing</option>
                              <option value="news">news</option>
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Summary *</label>
                            <textarea
                              className="tt-admin-textarea mt-1"
                              rows={3}
                              value={newInsight.summary}
                              onChange={(e) => setNewInsight({ ...newInsight, summary: e.target.value })}
                              required
                            />
                          </div>
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: 12.5, fontWeight: 600 }}>CTA Label</label>
                              <input
                                className="tt-admin-input mt-1"
                                value={newInsight.cta_label}
                                onChange={(e) => setNewInsight({ ...newInsight, cta_label: e.target.value })}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: 12.5, fontWeight: 600 }}>CTA Path</label>
                              <input
                                className="tt-admin-input mt-1"
                                value={newInsight.cta_href}
                                onChange={(e) => setNewInsight({ ...newInsight, cta_href: e.target.value })}
                              />
                            </div>
                          </div>
                          <button type="submit" className="tt-admin-btn tt-admin-btn--primary justify-content-center">
                            <i className="fa-regular fa-plus" />
                            Publish Article
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="col-lg-8">
                      <div className="tt-admin-card">
                        <h3 style={{ fontSize: 16, fontWeight: 700 }} className="mb-3">
                          All Insight Articles ({data.insights.length})
                        </h3>
                        <div className="tt-admin-table-wrap">
                          <table className="tt-admin-table">
                            <thead>
                              <tr>
                                <th>Title &amp; Summary</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {data.insights.map((art) => (
                                <tr key={art.id}>
                                  <td>
                                    <strong>{art.title}</strong>
                                    <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                      {art.summary.slice(0, 110)}...
                                    </div>
                                  </td>
                                  <td><span className="tt-admin-pill">{art.category}</span></td>
                                  <td>
                                    <span className={`tt-admin-pill ${art.published ? "tt-admin-pill--ok" : ""}`}>
                                      {art.published ? "Published" : "Draft"}
                                    </span>
                                  </td>
                                  <td>
                                    <div className="d-flex flex-wrap gap-2">
                                      <button
                                        type="button"
                                        className="tt-admin-btn"
                                        onClick={() => setEditInsight({ ...art })}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="tt-admin-btn"
                                        onClick={() =>
                                          updateRecord(
                                            { entity: "insight", id: art.id, published: art.published ? 0 : 1 },
                                            art.published ? "Moved to Draft" : "Article Published"
                                          )
                                        }
                                      >
                                        {art.published ? "Unpublish" : "Publish"}
                                      </button>
                                      <button
                                        type="button"
                                        className="tt-admin-btn tt-admin-btn--danger"
                                        onClick={() => deleteRecord("insight", art.id)}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CAREER ROLES CMS TAB */}
                {tab === "roles" && data && (
                  <div className="row g-4">
                    <div className="col-lg-4">
                      <div className="tt-admin-card">
                        <h3 style={{ fontSize: 16, fontWeight: 700 }} className="mb-3">
                          Add Open Career Role
                        </h3>
                        <form onSubmit={handleCreateRole} className="d-flex flex-column gap-3">
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Department *</label>
                            <select
                              className="tt-admin-select mt-1"
                              value={newRole.department}
                              onChange={(e) => setNewRole({ ...newRole, department: e.target.value })}
                            >
                              <option>Mortgage Operations</option>
                              <option>IT &amp; Development</option>
                              <option>Digital &amp; Creative</option>
                              <option>AI &amp; Data</option>
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Role Title *</label>
                            <input
                              className="tt-admin-input mt-1"
                              value={newRole.title}
                              onChange={(e) => setNewRole({ ...newRole, title: e.target.value })}
                              placeholder="e.g., Senior Next.js Engineer"
                              required
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Location</label>
                            <input
                              className="tt-admin-input mt-1"
                              value={newRole.location}
                              onChange={(e) => setNewRole({ ...newRole, location: e.target.value })}
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Employment Type</label>
                            <input
                              className="tt-admin-input mt-1"
                              value={newRole.employment_type}
                              onChange={(e) => setNewRole({ ...newRole, employment_type: e.target.value })}
                            />
                          </div>
                          <button type="submit" className="tt-admin-btn tt-admin-btn--primary justify-content-center">
                            <i className="fa-regular fa-plus" />
                            Add Open Role
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="col-lg-8">
                      <div className="tt-admin-card">
                        <h3 style={{ fontSize: 16, fontWeight: 700 }} className="mb-3">
                          Career Openings ({data.roles.length})
                        </h3>
                        <div className="tt-admin-table-wrap">
                          <table className="tt-admin-table">
                            <thead>
                              <tr>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Status</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {data.roles.map((r) => (
                                <tr key={r.id}>
                                  <td>
                                    <strong>{r.title}</strong>
                                    <div style={{ fontSize: 12, color: "var(--adm-muted)" }}>
                                      {r.location} • {r.employment_type}
                                    </div>
                                  </td>
                                  <td><span className="tt-admin-pill">{r.department}</span></td>
                                  <td>
                                    <span className={`tt-admin-pill ${r.active ? "tt-admin-pill--ok" : ""}`}>
                                      {r.active ? "Active" : "Closed"}
                                    </span>
                                  </td>
                                  <td>
                                    <div className="d-flex flex-wrap gap-2">
                                      <button
                                        type="button"
                                        className="tt-admin-btn"
                                        onClick={() => setEditRole({ ...r })}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="tt-admin-btn"
                                        onClick={() =>
                                          updateRecord(
                                            { entity: "role", id: r.id, active: r.active ? 0 : 1 },
                                            r.active ? "Role Closed" : "Role Re-opened"
                                          )
                                        }
                                      >
                                        {r.active ? "Close" : "Activate"}
                                      </button>
                                      <button
                                        type="button"
                                        className="tt-admin-btn tt-admin-btn--danger"
                                        onClick={() => deleteRecord("role", r.id)}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quote Details Modal */}
      {inspectQuote && (
        <div className="tt-admin-modal-backdrop" onClick={() => setInspectQuote(null)}>
          <div className="tt-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
                Quote Request #{inspectQuote.id} — {inspectQuote.company}
              </h3>
              <button type="button" className="tt-admin-btn" onClick={() => setInspectQuote(null)}>
                Close
              </button>
            </div>
            <div className="d-flex flex-column gap-2" style={{ fontSize: 13.5 }}>
              <div><strong>Submitted:</strong> {formatDate(inspectQuote.created_at)}</div>
              <div><strong>Contact:</strong> {inspectQuote.full_name} ({inspectQuote.business_email} / {inspectQuote.phone})</div>
              <div><strong>Industry / Service:</strong> {inspectQuote.industry} — {inspectQuote.service}</div>
              <div><strong>Scope Description:</strong> {inspectQuote.description}</div>
              <div><strong>Volume / TAT / Model / Start:</strong> {inspectQuote.expected_volume || "—"} | {inspectQuote.required_tat || "—"} | {inspectQuote.delivery_model || "—"} | {inspectQuote.start_date || "—"}</div>
              {(inspectQuote.mortgage_process || inspectQuote.files_per_month || inspectQuote.loan_type) && (
                <div className="p-3 rounded mt-2" style={{ background: "var(--adm-surface-2)", border: "1px solid var(--adm-border)" }}>
                  <strong>Mortgage Specs</strong>
                  <div>Process: {inspectQuote.mortgage_process || "—"}</div>
                  <div>Files/Mo: {inspectQuote.files_per_month || "—"} | Loan Type: {inspectQuote.loan_type || "—"}</div>
                  <div>Platform: {inspectQuote.mortgage_platform || "—"} | TAT: {inspectQuote.mortgage_tat || "—"}</div>
                  <div>QC: {inspectQuote.mortgage_qc || "—"} | Engagement: {inspectQuote.mortgage_engagement || "—"}</div>
                </div>
              )}
              {(inspectQuote.it_project_type || inspectQuote.existing_tech || inspectQuote.integrations) && (
                <div className="p-3 rounded mt-2" style={{ background: "var(--adm-surface-2)", border: "1px solid var(--adm-border)" }}>
                  <strong>IT Specs</strong>
                  <div>Type: {inspectQuote.it_project_type || "—"} | Tech: {inspectQuote.existing_tech || "—"}</div>
                  <div>Integrations: {inspectQuote.integrations || "—"} | Platform: {inspectQuote.platform_preference || "—"}</div>
                  <div>Timeline: {inspectQuote.it_timeline || "—"} | Support: {inspectQuote.it_support || "—"}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Application Details Modal */}
      {inspectApp && (
        <div className="tt-admin-modal-backdrop" onClick={() => setInspectApp(null)}>
          <div className="tt-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
                Application #{inspectApp.id} — {inspectApp.full_name}
              </h3>
              <button type="button" className="tt-admin-btn" onClick={() => setInspectApp(null)}>
                Close
              </button>
            </div>
            <div className="d-flex flex-column gap-2" style={{ fontSize: 13.5 }}>
              <div><strong>Applied On:</strong> {formatDate(inspectApp.created_at)}</div>
              <div><strong>Position:</strong> {inspectApp.position}</div>
              <div><strong>Email / Phone:</strong> {inspectApp.email} / {inspectApp.mobile_number}</div>
              <div><strong>Location:</strong> {inspectApp.current_location}</div>
              <div><strong>Experience:</strong> {inspectApp.experience}</div>
              <div><strong>Skills:</strong> {inspectApp.skills}</div>
              <div><strong>Salary (Current / Expected):</strong> {inspectApp.current_salary || "—"} / {inspectApp.expected_salary || "—"}</div>
              <div><strong>Notice Period:</strong> {inspectApp.notice_period || "—"}</div>
              <div><strong>Additional Message:</strong> {inspectApp.additional_message || "—"}</div>
              {inspectApp.resume_file_path && (
                <div className="mt-2">
                  <a
                    href={`/api/admin/files/${encodeURIComponent(inspectApp.resume_file_path)}`}
                    className="tt-admin-btn tt-admin-btn--primary"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="fa-regular fa-file-arrow-down" />
                    Download Resume ({inspectApp.resume_file_name})
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Insight Modal */}
      {editInsight && (
        <div className="tt-admin-modal-backdrop" onClick={() => setEditInsight(null)}>
          <div className="tt-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Edit Insight Article</h3>
              <button type="button" className="tt-admin-btn" onClick={() => setEditInsight(null)}>
                Cancel
              </button>
            </div>
            <form onSubmit={handleSaveEditInsight} className="d-flex flex-column gap-3">
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Article Title *</label>
                <input
                  className="tt-admin-input mt-1"
                  value={editInsight.title}
                  onChange={(e) => setEditInsight({ ...editInsight, title: e.target.value })}
                  required
                />
              </div>
              <div className="row g-2">
                <div className="col-md-6">
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>Category Label *</label>
                  <input
                    className="tt-admin-input mt-1"
                    value={editInsight.category}
                    onChange={(e) => setEditInsight({ ...editInsight, category: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>Filter Tag</label>
                  <input
                    className="tt-admin-input mt-1"
                    value={editInsight.category_slug}
                    onChange={(e) => setEditInsight({ ...editInsight, category_slug: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Summary *</label>
                <textarea
                  className="tt-admin-textarea mt-1"
                  rows={4}
                  value={editInsight.summary}
                  onChange={(e) => setEditInsight({ ...editInsight, summary: e.target.value })}
                  required
                />
              </div>
              <div className="row g-2">
                <div className="col-md-6">
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>CTA Label</label>
                  <input
                    className="tt-admin-input mt-1"
                    value={editInsight.cta_label}
                    onChange={(e) => setEditInsight({ ...editInsight, cta_label: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>CTA Path</label>
                  <input
                    className="tt-admin-input mt-1"
                    value={editInsight.cta_href}
                    onChange={(e) => setEditInsight({ ...editInsight, cta_href: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="tt-admin-btn tt-admin-btn--primary justify-content-center">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {editRole && (
        <div className="tt-admin-modal-backdrop" onClick={() => setEditRole(null)}>
          <div className="tt-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Edit Career Role</h3>
              <button type="button" className="tt-admin-btn" onClick={() => setEditRole(null)}>
                Cancel
              </button>
            </div>
            <form onSubmit={handleSaveEditRole} className="d-flex flex-column gap-3">
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Department *</label>
                <select
                  className="tt-admin-select mt-1"
                  value={editRole.department}
                  onChange={(e) => setEditRole({ ...editRole, department: e.target.value })}
                >
                  <option>Mortgage Operations</option>
                  <option>IT &amp; Development</option>
                  <option>Digital &amp; Creative</option>
                  <option>AI &amp; Data</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Role Title *</label>
                <input
                  className="tt-admin-input mt-1"
                  value={editRole.title}
                  onChange={(e) => setEditRole({ ...editRole, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Location</label>
                <input
                  className="tt-admin-input mt-1"
                  value={editRole.location}
                  onChange={(e) => setEditRole({ ...editRole, location: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>Employment Type</label>
                <input
                  className="tt-admin-input mt-1"
                  value={editRole.employment_type}
                  onChange={(e) => setEditRole({ ...editRole, employment_type: e.target.value })}
                />
              </div>
              <button type="submit" className="tt-admin-btn tt-admin-btn--primary justify-content-center">
                Save Role Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
