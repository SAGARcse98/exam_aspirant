import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/mongodb";
import { hashPassword } from "../../../../lib/passwords";
import { createStudentSessionToken } from "../../../../lib/student-session";

export const runtime = "nodejs";

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body?.name ?? "").trim();
  const emailInput = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const track = String(body?.track ?? "Banking");

  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (!emailInput || !isValidEmail(emailInput)) {
    return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const existing = await db.collection("users").findOne({ email: emailInput });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const now = new Date();
  const passwordHash = hashPassword(password);
  const doc = {
    name,
    email: emailInput,
    track,
    role: "Student",
    status: "Active",
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection("users").insertOne(doc);
  const token = await createStudentSessionToken({
    userId: result.insertedId.toString(),
    email: emailInput,
  });
  const response = NextResponse.json({ ok: true });
  response.cookies.set("student_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
