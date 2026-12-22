import { list } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const blobs = await list({ prefix: "exes/" });
    const files = blobs.map((b) => ({
      url: b.url,
      name: b.name.split("/").pop().replace(/^\d+-/, ""),
      size: b.size,
      createdAt: b.createdAt,
    }));
    return NextResponse.json({ files });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
