import { getServiceAccountCredentials } from "@/lib/google/credentials";
import { google } from "googleapis";
import { NextResponse } from "next/server";
import sharp from "sharp";

const MAX_WIDTH = 2048;
const DEFAULT_WIDTH = 1600;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get("id");

  if (!fileId || !/^[\w-]+$/.test(fileId)) {
    return new NextResponse("Missing or invalid image ID", { status: 400 });
  }

  const requested = Number(searchParams.get("w")) || DEFAULT_WIDTH;
  const width = Math.min(Math.max(Math.round(requested), 16), MAX_WIDTH);

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: getServiceAccountCredentials(),
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    });
    const drive = google.drive({ version: "v3", auth });

    // Only ever serve images, never other files shared with the account.
    const meta = await drive.files.get({ fileId, fields: "mimeType" });
    if (!meta.data.mimeType?.startsWith("image/")) {
      return new NextResponse("Not an image", { status: 404 });
    }

    const file = await drive.files.get(
      { fileId, alt: "media" },
      { responseType: "arraybuffer" }
    );

    const resized = await sharp(Buffer.from(file.data as ArrayBuffer))
      .rotate() // apply the phone's orientation before metadata is stripped
      .resize({ width, withoutEnlargement: true })
      // JPEG, because WhatsApp and other link previews don't all accept WebP
      .jpeg({ quality: 75, mozjpeg: true })
      .toBuffer();

    return new Response(new Uint8Array(resized), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control":
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      },
    });
  } catch (err) {
    console.error("Image proxy error:", err);
    return new NextResponse("Failed to fetch image", { status: 500 });
  }
}
