import { NextResponse, type NextRequest } from "next/server";
import { ObjectId } from "mongodb";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { getDb } from "../../lib/mongodb";

export const runtime = "nodejs";

const collectionMap: Record<string, string> = {
  videos: "videos",
  pdfs: "pdfs",
  current_affairs: "current_affairs",
};

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

const getCollectionName = (type: string | null) => {
  if (!type) return null;
  return collectionMap[type] ?? null;
};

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

async function saveUpload(file: File, type: string) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filename = `${Date.now()}-${randomUUID()}-${safeName}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", type);
  await mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, filename);
  await writeFile(filePath, buffer);
  return `/uploads/${type}/${filename}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const collectionName = getCollectionName(type);

  if (!collectionName) {
    return NextResponse.json(
      { error: "Invalid resource type." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const items = await db
    .collection(collectionName)
    .find({})
    .sort({ updatedAt: -1 })
    .toArray();

  return NextResponse.json({ items: items.map(mapDoc) });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const collectionName = getCollectionName(type);

  if (!collectionName || !type) {
    return NextResponse.json(
      { error: "Invalid resource type." },
      { status: 400 }
    );
  }

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const track = String(formData.get("track") ?? "Banking");
  const status = String(formData.get("status") ?? "Draft");
  const meta = String(formData.get("meta") ?? "").trim() || "TBD";
  const subject = String(formData.get("subject") ?? "").trim();
  const featured = String(formData.get("featured") ?? "false") === "true";
  const metric = Number(formData.get("metric") ?? 0) || 0;
  const file = formData.get("file");

  if (!title) {
    return NextResponse.json(
      { error: "Title is required." },
      { status: 400 }
    );
  }

  let fileUrl: string | null = null;
  if (file && typeof file !== "string") {
    fileUrl = await saveUpload(file, type);
  }

  const now = new Date();
  const doc = {
    title,
    subject: subject || null,
    track,
    status,
    updated: formatDate(now),
    updatedAt: now,
    metric,
    meta,
    featured,
    fileUrl,
    createdAt: now,
  };

  const db = await getDb();
  const result = await db.collection(collectionName).insertOne(doc);
  return NextResponse.json({ item: mapDoc({ ...doc, _id: result.insertedId }) });
}

export async function PATCH(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const collectionName = getCollectionName(type);

  if (!collectionName) {
    return NextResponse.json(
      { error: "Invalid resource type." },
      { status: 400 }
    );
  }

  const body = await request.json();
  const updates = body.updates ?? {};
  const ids: string[] = body.ids ?? (body.id ? [body.id] : []);

  if (!ids.length) {
    return NextResponse.json(
      { error: "No resource id provided." },
      { status: 400 }
    );
  }

  const validIds = ids.filter((id) => ObjectId.isValid(id));
  if (!validIds.length) {
    return NextResponse.json(
      { error: "Invalid resource id." },
      { status: 400 }
    );
  }

  const updatePayload = {
    ...updates,
    updated: formatDate(new Date()),
    updatedAt: new Date(),
  };

  const db = await getDb();
  const result = await db.collection(collectionName).updateMany(
    { _id: { $in: validIds.map((id) => new ObjectId(id)) } },
    { $set: updatePayload }
  );

  return NextResponse.json({ updated: result.modifiedCount });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const collectionName = getCollectionName(type);

  if (!collectionName) {
    return NextResponse.json(
      { error: "Invalid resource type." },
      { status: 400 }
    );
  }

  const body = await request.json();
  const ids: string[] = body.ids ?? [];

  if (!ids.length) {
    return NextResponse.json(
      { error: "No resource ids provided." },
      { status: 400 }
    );
  }

  const validIds = ids.filter((id) => ObjectId.isValid(id));
  if (!validIds.length) {
    return NextResponse.json(
      { error: "Invalid resource id." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const result = await db.collection(collectionName).deleteMany({
    _id: { $in: validIds.map((id) => new ObjectId(id)) },
  });

  return NextResponse.json({ deleted: result.deletedCount });
}
