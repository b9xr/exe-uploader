import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (!file.name.endsWith(".exe"))
      return NextResponse.json({ error: "Only .exe files allowed" }, { status: 400 });

    // Vercel Blob free tier: 1 GB total storage, 100 MB per file
    if (file.size > 100 * 1024 * 1024)
      return NextResponse.json({ error: "Max file size is 100 MB" }, { status: 413 });

    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const blob = await put(`exes/${timestamp}-${safeName}`, file, {
      access: "public",
      addRandomSuffix: true,
    });

    return NextResponse.json({ url: blob.url, name: file.name, size: file.size });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
