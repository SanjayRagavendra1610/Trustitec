import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getDataRootDir } from "./db";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".xlsx", ".pptx", ".txt"]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function getUploadsDir(): string {
  const uploadsDir = path.join(getDataRootDir(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  return uploadsDir;
}

export async function saveUploadedFile(
  file: File | null,
  prefix: string
): Promise<{ originalName: string; storedName: string } | null> {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    return null;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File size exceeds 10 MB limit.");
  }
  const ext = path.extname(file.name || "").toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error("Unsupported file type. Allowed: PDF, DOC, DOCX, XLSX, PPTX, TXT.");
  }

  const uploadsDir = getUploadsDir();

  const storedName = `${prefix}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadsDir, storedName), buffer);

  return {
    originalName: file.name,
    storedName,
  };
}

export function deleteUploadedFile(storedName: string | null | undefined): void {
  if (!storedName) return;
  const safeName = path.basename(storedName);
  if (!safeName || safeName !== storedName || safeName.includes("..")) return;
  const fullPath = path.join(getUploadsDir(), safeName);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // ignore unlink error
    }
  }
}
