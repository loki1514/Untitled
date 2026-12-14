import { createReadStream, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { AwsClient } from "aws4fetch";
import { getUser } from "@/lib/session";

// Lesson films are served only to signed-in students, streamed in ranges, never as a file download.
// (No web video is fully copy-proof without DRM; this removes the easy paths: public URLs,
// the download button, right-click save, and unauthenticated access.)
//
// Where the films live:
//  • R2 (production): a private Cloudflare R2 bucket. This route signs each ranged request with an
//    R2 access key and streams the bytes through, so the bucket URL is never exposed to the browser.
//  • Local disk (development): web/media/*.mp4, used when the R2 variables are not set.
const DIR = path.join(process.cwd(), "media");
const SAFE = /^[a-z0-9-]+$/;
const CHUNK = 4 * 1024 * 1024;

const r2 =
  process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET
    ? {
        client: new AwsClient({
          accessKeyId: process.env.R2_ACCESS_KEY_ID,
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
          service: "s3",
          region: "auto",
        }),
        base: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}`,
      }
    : null;

const HEADERS: Record<string, string> = {
  "Content-Type": "video/mp4",
  "Accept-Ranges": "bytes",
  "Content-Disposition": "inline",
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function parseRange(range: string | null) {
  if (!range) return null;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m?.[1] ? parseInt(m[1], 10) : 0;
  const end = m?.[2] ? parseInt(m[2], 10) : start + CHUNK - 1;
  return { start, end };
}

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!SAFE.test(name)) return new Response("Not found", { status: 404 });
  const user = await getUser();
  if (!user) return new Response("Sign in to watch", { status: 401 });

  // Only play inside our own pages.
  const dest = req.headers.get("sec-fetch-dest");
  if (dest && dest !== "video" && dest !== "empty") return new Response("Not available", { status: 403 });

  const want = parseRange(req.headers.get("range")) ?? { start: 0, end: CHUNK - 1 };
  return r2 ? fromR2(name, want) : fromDisk(name, want);
}

async function fromR2(name: string, want: { start: number; end: number }) {
  const res = await r2!.client.fetch(`${r2!.base}/${name}.mp4`, {
    headers: { Range: `bytes=${want.start}-${want.end}` },
  });
  if (res.status === 404) return new Response("Not found", { status: 404 });
  if (res.status === 416) return new Response(null, { status: 416, headers: { "Content-Range": res.headers.get("content-range") ?? "" } });
  if (!res.ok || !res.body) return new Response("Video unavailable", { status: 502 });
  return new Response(res.body, {
    status: 206,
    headers: {
      ...HEADERS,
      "Content-Range": res.headers.get("content-range") ?? "",
      "Content-Length": res.headers.get("content-length") ?? "",
    },
  });
}

function fromDisk(name: string, want: { start: number; end: number }) {
  const file = path.join(DIR, `${name}.mp4`);
  let size: number;
  try {
    size = statSync(file).size;
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const start = want.start;
  const end = Math.min(want.end, size - 1);
  if (start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
  return new Response(stream, {
    status: 206,
    headers: { ...HEADERS, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
  });
}
