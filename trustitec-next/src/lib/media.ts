import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { getDataRootDir, getDb, type SiteMediaItem } from "./db";

const MEDIA_DIR = path.join(getDataRootDir(), "media");

const ALLOWED_IMAGE_EXTS: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
};

const ALLOWED_VIDEO_EXTS: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const VIDEO_CAPABLE_SLOTS = new Set(["hero_main", "page_title_bg"]);

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw image input before WebP compression
const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB compressed MP4/WebM hero background video

export function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm)(\?|$)/i.test(url || "");
}

export function getMediaDir(): string {
  if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
  }
  return MEDIA_DIR;
}

export function getMimeForImage(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_IMAGE_EXTS[ext] || ALLOWED_VIDEO_EXTS[ext] || "application/octet-stream";
}

function validateVideoMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (ext === ".mp4") {
    // ISO Base Media File Format: 'ftyp' at bytes 4..7
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (ext === ".webm") {
    // EBML header: 0x1A 0x45 0xDF 0xA3
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  return false;
}

function getSlotOptimizationProfile(slotKey: string): { maxWidth: number; quality: number; alphaQuality: number } {
  if (slotKey === "site_logo" || slotKey === "site_emblem" || slotKey.startsWith("client_logo")) {
    return { maxWidth: 640, quality: 92, alphaQuality: 100 };
  }
  if (slotKey.startsWith("avatar_")) {
    return { maxWidth: 512, quality: 84, alphaQuality: 90 };
  }
  if (slotKey === "hero_main" || slotKey === "page_title_bg" || slotKey === "hero_bg_pattern") {
    return { maxWidth: 1920, quality: 82, alphaQuality: 90 };
  }
  return { maxWidth: 1400, quality: 82, alphaQuality: 90 };
}

export interface SavedMediaResult {
  savedName: string;
  publicUrl: string;
  originalBytes: number;
  optimizedBytes: number;
  optimized: boolean;
  mediaType: "image" | "video";
}

export async function saveMediaImage(
  slotKey: string,
  file: File
): Promise<SavedMediaResult> {
  if (file.size <= 0) {
    throw new Error("Uploaded file is empty.");
  }

  const ext = path.extname(file.name || "").toLowerCase();
  const isVideo = Boolean(ALLOWED_VIDEO_EXTS[ext]);
  const isImage = Boolean(ALLOWED_IMAGE_EXTS[ext]);

  if (!isImage && !isVideo) {
    const allowedHint = VIDEO_CAPABLE_SLOTS.has(slotKey)
      ? "PNG, JPG, JPEG, WEBP, SVG, GIF, MP4, or WEBM"
      : "PNG, JPG, JPEG, WEBP, SVG, or GIF";
    throw new Error(`Unsupported file format. Allowed: ${allowedHint}.`);
  }

  if (isVideo && !VIDEO_CAPABLE_SLOTS.has(slotKey)) {
    throw new Error("Video upload is supported for the Home Hero and Inner Page Banner slots.");
  }

  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error("Video exceeds maximum allowed size of 30 MB. Compress to MP4 (H.264) under 30 MB.");
  }

  if (isImage && file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds maximum allowed size of 15 MB.");
  }

  const rawBytes = Buffer.from(await file.arrayBuffer());
  const safeSlot = slotKey.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
  const token = crypto.randomBytes(4).toString("hex");

  let outputBytes: Buffer = rawBytes;
  let finalExt = ext;
  let optimized = false;

  if (isVideo) {
    if (!validateVideoMagicBytes(ext, rawBytes)) {
      throw new Error("Invalid or corrupted video file. Please upload a valid MP4 or WebM video.");
    }
  } else {
    // Reject unsafe active scripts inside uploaded SVGs
    if (ext === ".svg") {
      const svgText = rawBytes.toString("utf-8");
      if (/<script\b|javascript:|on[a-z]+\s*=/i.test(svgText)) {
        throw new Error("Unsafe SVG content detected (scripts and inline event handlers are not allowed).");
      }
    }

    // Auto-optimize raster photos & PNGs into crisp resized WebP; keep SVG & GIF intact
    if (ext !== ".svg" && ext !== ".gif") {
      const profile = getSlotOptimizationProfile(slotKey);
      const webpBuffer = await sharp(rawBytes, { failOn: "none" })
        .rotate()
        .resize({
          width: profile.maxWidth,
          withoutEnlargement: true,
          fit: "inside",
        })
        .webp({
          quality: profile.quality,
          alphaQuality: profile.alphaQuality,
          effort: 4,
        })
        .toBuffer();

      outputBytes = webpBuffer;
      finalExt = ".webp";
      optimized = true;
    }
  }

  const savedName = `${safeSlot}-${Date.now()}-${token}${finalExt}`;
  const dest = path.join(getMediaDir(), savedName);
  fs.writeFileSync(dest, outputBytes);

  return {
    savedName,
    publicUrl: `/api/media/${savedName}`,
    originalBytes: rawBytes.length,
    optimizedBytes: outputBytes.length,
    optimized,
    mediaType: isVideo ? "video" : "image",
  };
}

export function removeManagedMediaFile(url: string): void {
  if (!url.startsWith("/api/media/")) return;
  const fname = path.basename(url.slice("/api/media/".length));
  if (!fname || fname.includes("..")) return;
  const full = path.join(getMediaDir(), fname);
  if (fs.existsSync(full)) {
    try {
      fs.unlinkSync(full);
    } catch {
      // ignore unlink error
    }
  }
}

export function listSiteMedia(): SiteMediaItem[] {
  const db = getDb();
  return (
    db.prepare("SELECT * FROM site_media ORDER BY sort_order ASC, slot_key ASC").all() as unknown as SiteMediaItem[]
  ).map((row) => ({ ...row }));
}

export interface SiteMediaMap {
  byKey: Record<string, string>;
  overrides: Record<string, string>;
}

export function getSiteMediaMap(): SiteMediaMap {
  const items = listSiteMedia();
  const byKey: Record<string, string> = {};
  const overrides: Record<string, string> = {};
  for (const item of items) {
    byKey[item.slot_key] = item.current_url;
    if (item.current_url && item.current_url !== item.default_url) {
      overrides[item.default_url] = item.current_url;
    }
  }
  return { byKey, overrides };
}

export function applyMediaOverridesToHtml(html: string, overrides: Record<string, string>): string {
  let out = html;
  for (const [defUrl, curUrl] of Object.entries(overrides)) {
    if (defUrl && curUrl && defUrl !== curUrl && out.includes(defUrl)) {
      out = out.split(defUrl).join(curUrl);
    }
  }
  return out;
}
