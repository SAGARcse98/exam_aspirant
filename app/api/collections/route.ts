import { NextResponse, type NextRequest } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "../../lib/mongodb";

export const runtime = "nodejs";

const collectionMap: Record<string, string> = {
  users: "users",
  exams: "exams",
  subjects: "subjects",
};

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

const getCollectionName = (key: string | null) => {
  if (!key) return null;
  return collectionMap[key] ?? null;
};

const mapDoc = (doc: Record<string, any>) => {
  const { _id, passwordHash, ...rest } = doc;
  return {
    id: _id.toString(),
    ...rest,
  };
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const collectionKey = searchParams.get("collection");
  const collectionName = getCollectionName(collectionKey);

  if (!collectionName) {
    return NextResponse.json(
      { error: "Invalid collection." },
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
  const collectionKey = searchParams.get("collection");
  const collectionName = getCollectionName(collectionKey);

  if (!collectionName || !collectionKey) {
    return NextResponse.json(
      { error: "Invalid collection." },
      { status: 400 }
    );
  }

  const body = await request.json();
  const data = body?.data ?? body;
  const requiredField = collectionKey === "users" ? "name" : "title";

  if (!data?.[requiredField]) {
    return NextResponse.json(
      { error: `${requiredField} is required.` },
      { status: 400 }
    );
  }

  const now = new Date();
  const doc = {
    ...data,
    updated: formatDate(now),
    updatedAt: now,
    createdAt: now,
  };

  const db = await getDb();
  const result = await db.collection(collectionName).insertOne(doc);
  return NextResponse.json({ item: mapDoc({ ...doc, _id: result.insertedId }) });
}

export async function PATCH(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const collectionKey = searchParams.get("collection");
  const collectionName = getCollectionName(collectionKey);

  if (!collectionName) {
    return NextResponse.json(
      { error: "Invalid collection." },
      { status: 400 }
    );
  }

  const body = await request.json();
  const updates = body.updates ?? {};
  const ids: string[] = body.ids ?? (body.id ? [body.id] : []);

  const validIds = ids.filter((id) => ObjectId.isValid(id));
  if (!validIds.length) {
    return NextResponse.json({ error: "Invalid ids." }, { status: 400 });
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
  const collectionKey = searchParams.get("collection");
  const collectionName = getCollectionName(collectionKey);

  if (!collectionName) {
    return NextResponse.json(
      { error: "Invalid collection." },
      { status: 400 }
    );
  }

  const body = await request.json();
  const ids: string[] = body.ids ?? [];
  const validIds = ids.filter((id) => ObjectId.isValid(id));

  if (!validIds.length) {
    return NextResponse.json({ error: "Invalid ids." }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection(collectionName).deleteMany({
    _id: { $in: validIds.map((id) => new ObjectId(id)) },
  });

  return NextResponse.json({ deleted: result.deletedCount });
}
