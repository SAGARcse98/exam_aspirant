import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "../../../lib/mongodb";

export const runtime = "nodejs";

const collectionMap: Record<string, string> = {
  exams: "exams",
  subjects: "subjects",
};

const mapDoc = (doc: Record<string, any>) => {
  const { _id, ...rest } = doc;
  return {
    id: _id.toString(),
    ...rest,
  };
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const collectionKey = searchParams.get("collection");
  const track = searchParams.get("track");

  if (!collectionKey || !collectionMap[collectionKey]) {
    return NextResponse.json(
      { error: "Invalid collection." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const collectionName = collectionMap[collectionKey];
  const query: Record<string, any> = {};

  if (collectionKey === "subjects") {
    query.status = "Active";
    if (track) {
      query.$or = [{ track }, { track: "Both" }];
    }
  }

  if (collectionKey === "exams") {
    query.status = { $ne: "Closed" };
    if (track) {
      query.track = track;
    }
  }

  const cursor = db.collection(collectionName).find(query);

  if (collectionKey === "exams") {
    cursor.sort({ date: 1, updatedAt: -1 });
  } else {
    cursor.sort({ category: 1, title: 1 });
  }

  const items = await cursor.toArray();
  return NextResponse.json({ items: items.map(mapDoc) });
}
