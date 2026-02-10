import { NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";

export const runtime = "nodejs";

export async function GET() {
  const db = await getDb();
  const count = await db.collection("users").countDocuments({ role: "Student" });
  return NextResponse.json({ hasStudents: count > 0 });
}
