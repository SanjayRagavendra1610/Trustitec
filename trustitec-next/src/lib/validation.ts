const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && EMAIL_RE.test(email);
}

export function cleanText(value: unknown, maxLen = 500): string {
  return String(value ?? "").trim().slice(0, maxLen);
}

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) return true;
  return false;
}

export const ALLOWED_STATUSES: Record<"enquiry" | "quote" | "application", Set<string>> = {
  enquiry: new Set(["new", "in_progress", "closed"]),
  quote: new Set(["new", "reviewing", "quoted", "closed"]),
  application: new Set(["new", "shortlisted", "interview", "hired", "rejected"]),
};
