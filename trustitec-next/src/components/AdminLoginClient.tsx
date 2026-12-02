"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useMediaUrl } from "@/components/SiteMediaProvider";
import ThemeToggle from "@/components/ThemeToggle";

export default function AdminLoginClient() {
  const router = useRouter();
  const logoUrl = useMediaUrl("site_logo", "/images/trustitec-logo-official.png");
  const [email, setEmail] = useState("admin@globaltrustitec.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tt-admin-root">
      <div className="tt-admin-login-wrap">
        <div className="tt-admin-login-box">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="tt-admin-logo border-0 p-0">
              <img src={logoUrl} alt="TrustITec Global IT Solutions" />
            </div>
            <ThemeToggle />
          </div>

          <span className="tt-admin-pill mb-2">Executive Portal</span>
          <h2 className="mb-1" style={{ fontSize: 24, fontWeight: 700, color: "var(--adm-text)" }}>
            Admin Sign In
          </h2>
          <p className="mb-4" style={{ fontSize: 13.5, color: "var(--adm-muted)" }}>
            Manage contact enquiries, quote requests, career applications, site images, open roles and insights.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label
                htmlFor="admin_email"
                style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}
              >
                Admin Email
              </label>
              <input
                id="admin_email"
                type="email"
                className="tt-admin-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="admin_password"
                style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}
              >
                Password
              </label>
              <input
                id="admin_password"
                type="password"
                className="tt-admin-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
              />
            </div>

            {error && (
              <div
                className="mb-3 p-3 rounded"
                style={{
                  background: "rgba(239, 68, 68, 0.14)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#f87171",
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="tt-admin-btn tt-admin-btn--primary w-100 justify-content-center"
              style={{ padding: "12px 18px" }}
            >
              <i className="fa-regular fa-lock-keyhole" />
              {loading ? "Signing in..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="mt-4 pt-3 text-center" style={{ borderTop: "1px solid var(--adm-border)" }}>
            <Link
              href="/"
              style={{ fontSize: 13, color: "var(--adm-muted)", textDecoration: "none" }}
            >
              <i className="fa-regular fa-arrow-left me-2" />
              Back to TrustITec Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
