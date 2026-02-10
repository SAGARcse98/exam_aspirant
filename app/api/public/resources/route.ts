import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "../../../lib/mongodb";

export const runtime = "nodejs";

const collectionMap: Record<string, string> = {
  videos: "videos",
  pdfs: "pdfs",
  current_affairs: "current_affairs",
};

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const mapDoc = (doc: Record<string, any>) => ({
  id: doc._id.toString(),
  title: doc.title,
  subject: doc.subject ?? null,
  track: doc.track,
  status: doc.status,
  updated: doc.updated,
  metric: doc.metric ?? 0,
  meta: doc.meta ?? "TBD",
  featured: doc.featured ?? false,
  fileUrl: doc.fileUrl ?? null,
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const track = searchParams.get("track");
  const subject = searchParams.get("subject");

  if (!type || !collectionMap[type]) {
    return NextResponse.json(
      { error: "Invalid resource type." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const query: Record<string, any> = { status: "Published" };
  if (track) {
    query.track = track;
  }
  if (subject) {
    query.subject = { $regex: new RegExp(`^${escapeRegex(subject)}$`, "i") };
  }

  const items = await db
    .collection(collectionMap[type])
    .find(query)
    .sort({ featured: -1, updatedAt: -1 })
    .toArray();

  return NextResponse.json({ items: items.map(mapDoc) });
}
