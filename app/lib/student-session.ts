const secret = process.env.STUDENT_SESSION_SECRET;

if (!secret) {
  throw new Error("Missing STUDENT_SESSION_SECRET in environment.");
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64 = (bytes: Uint8Array) => {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

const fromBase64 = (base64: string) => {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(base64, "base64"));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const base64UrlEncode = (input: string | Uint8Array) => {
  const bytes = typeof input === "string" ? encoder.encode(input) : input;
  return toBase64(bytes).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
};

const base64UrlDecode = (input: string) => {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded =
    normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return fromBase64(padded);
};

const sign = async (data: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return base64UrlEncode(new Uint8Array(signature));
};

export type StudentSessionPayload = {
  userId: string;
  email: string;
  iat: number;
  exp: number;
};

export const createStudentSessionToken = async (
  payload: { userId: string; email: string },
  expiresInSeconds = 60 * 60 * 24 * 7
) => {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body: StudentSessionPayload = {
    userId: payload.userId,
    email: payload.email,
    iat: now,
    exp: now + expiresInSeconds,
  };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedBody = base64UrlEncode(JSON.stringify(body));
  const data = `${encodedHeader}.${encodedBody}`;
  const signature = await sign(data);
  return `${data}.${signature}`;
};

export const verifyStudentSessionToken = async (token?: string | null) => {
  try {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [encodedHeader, encodedBody, signature] = parts;
    const data = `${encodedHeader}.${encodedBody}`;
    const expected = await sign(data);
    if (signature !== expected) return null;
    const payloadRaw = decoder.decode(base64UrlDecode(encodedBody));
    const payload = JSON.parse(payloadRaw) as StudentSessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) return null;
    return payload;
  } catch (error) {
    return null;
  }
};
