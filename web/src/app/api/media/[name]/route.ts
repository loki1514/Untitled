import { createReadStream, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { getUser } from "@/lib/session";

// Lesson films are served only to signed-in students, streamed in ranges, never as a file download.
// (No web video is fully copy-proof without DRM; this removes the easy paths: public URLs,
// the download button, right-click save, and unauthenticated access.)
const DIR = path.join(process.cwd(), "media");
const SAFE = /^[a-z0-9-]+$/;

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!SAFE.test(name)) return new Response("Not found", { status: 404 });
  const user = await getUser();
  if (!user) return new Response("Sign in to watch", { status: 401 });

  // Only play inside our own pages.
  const dest = req.headers.get("sec-fetch-dest");
  if (dest && dest !== "video" && dest !== "empty") return new Response("Not available", { status: 403 });

  const file = path.join(DIR, `${name}.mp4`);
  let size: number;
  try {
    size = statSync(file).size;
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const headers: Record<string, string> = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  const range = req.headers.get("range");
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m?.[1] ? parseInt(m[1], 10) : 0;
    const end = Math.min(m?.[2] ? parseInt(m[2], 10) : start + 4 * 1024 * 1024 - 1, size - 1);
    if (start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
    return new Response(stream, {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  const stream = Readable.toWeb(createReadStream(file)) as ReadableStream;
  return new Response(stream, { headers: { ...headers, "Content-Length": String(size) } });
}
