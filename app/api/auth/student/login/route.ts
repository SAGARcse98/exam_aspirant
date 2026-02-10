import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/mongodb";
import { verifyPassword } from "../../../../lib/passwords";
import { createStudentSessionToken } from "../../../../lib/student-session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const emailInput = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!emailInput || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const user = await db
    .collection("users")
    .findOne({ email: emailInput, role: "Student" });

  if (!user || typeof user.passwordHash !== "string") {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  if (user.status === "Blocked") {
    return NextResponse.json(
      { error: "Account is blocked. Contact support." },
      { status: 403 }
    );
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const token = await createStudentSessionToken({
    userId: user._id.toString(),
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
