import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getMediaDir, getMimeForImage } from "@/lib/media";

export async function GET(
  req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename || "");
  if (!safeName || safeName !== filename || safeName.includes("..")) {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  const fullPath = path.join(getMediaDir(), safeName);
  if (!fs.existsSync(fullPath)) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  const stat = fs.statSync(fullPath);
  const fileSize = stat.size;
  const contentType = getMimeForImage(safeName);
  const rangeHeader = req.headers.get("range");

  const baseHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  if (contentType === "image/svg+xml") {
    baseHeaders["Content-Security-Policy"] =
      "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  }

  // Support HTTP Byte-Range Requests (206 Partial Content) for smooth MP4/WebM streaming & iOS Safari playback
  if (rangeHeader && /^bytes=/i.test(rangeHeader)) {
    const match = rangeHeader.replace(/^bytes=/i, "").trim().match(/^(\d*)-(\d*)$/);
    if (!match) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const start = match[1] ? Number.parseInt(match[1], 10) : Math.max(0, fileSize - Number.parseInt(match[2] || "0", 10));
    const end = match[2] ? Math.min(Number.parseInt(match[2], 10), fileSize - 1) : fileSize - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start < 0 || start >= fileSize) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const chunk = Buffer.alloc(chunkSize);
    const fd = fs.openSync(fullPath, "r");
    try {
      fs.readSync(fd, chunk, 0, chunkSize, start);
    } finally {
      fs.closeSync(fd);
    }

    return new NextResponse(chunk, {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Content-Length": String(chunkSize),
      },
    });
  }

  const data = fs.readFileSync(fullPath);
  return new NextResponse(data, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(fileSize),
    },
  });
}
