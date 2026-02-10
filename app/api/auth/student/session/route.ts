import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyStudentSessionToken } from "../../../../lib/student-session";

export const runtime = "nodejs";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("student_session")?.value;
  const session = await verifyStudentSessionToken(token);
  if (!session) {
    return NextResponse.json({ loggedIn: false });
  }
  return NextResponse.json({
    loggedIn: true,
    user: { id: session.userId, email: session.email },
  });
}
