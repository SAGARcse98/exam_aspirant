"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SplashPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(() => {
    const raw = searchParams.get("next") || "/";
    try {
      const url = new URL(raw, window.location.origin);
      url.searchParams.delete("splash");
      return `${url.pathname}${url.search}`;
    } catch (error) {
      return raw.replace(/([?&])splash=1(&?)/, (match, p1, p2) =>
        p2 ? p1 : ""
      );
    }
  }, [searchParams]);
  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [message, setMessage] = useState("Preparing your study hub...");

  useEffect(() => {
    let active = true;
    const boot = async () => {
      try {
        setStatus("loading");
        setMessage("Checking your account...");
        const [sessionResponse] = await Promise.all([
          fetch("/api/auth/student/session"),
          new Promise((resolve) => setTimeout(resolve, 1200)),
        ]);
        if (!sessionResponse.ok) {
          throw new Error("Unable to reach the server.");
        }
        const sessionData = await sessionResponse.json();
        if (!active) return;
        const nextWithSplash = nextPath;
        if (sessionData.loggedIn) {
          router.replace(nextWithSplash);
          return;
        }

        const bootstrapResponse = await fetch("/api/public/bootstrap");
        if (!bootstrapResponse.ok) {
          throw new Error("Unable to reach the server.");
        }
        const bootstrapData = await bootstrapResponse.json();
        if (!active) return;
        const target = bootstrapData.hasStudents
          ? `/student/login?next=${encodeURIComponent(nextWithSplash)}`
          : `/student/register?next=${encodeURIComponent(nextWithSplash)}`;
        router.replace(target);
      } catch (error) {
        if (!active) return;
        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please continue manually."
        );
      }
    };
    boot();
    return () => {
      active = false;
    };
  }, [nextPath, router]);

  useEffect(() => {
    const expires = 60 * 60 * 24 * 365;
    document.cookie = `splash_seen=1; path=/; max-age=${expires}; samesite=lax`;
  }, []);

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 rounded-3xl border border-[var(--line)] bg-white/90 px-10 py-12 text-center shadow-lg">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900">
          <img src="/logo.svg" alt="Govt Exam Prep Hub" className="h-12 w-12" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Govt Exam Prep Hub
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
            Welcome back, aspirant
          </h1>
          <p className="mt-3 text-sm text-[var(--muted)]">{message}</p>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-soft)]">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-slate-900" />
        </div>

        {status === "error" ? (
          <div className="flex flex-wrap gap-3">
            <a
              href={`/student/register?next=${encodeURIComponent(nextPath)}`}
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
            >
              Register
            </a>
            <a
              href={`/student/login?next=${encodeURIComponent(nextPath)}`}
              className="rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900"
            >
              Login
            </a>
          </div>
        ) : (
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
            Loading...
          </p>
        )}
      </div>
    </div>
  );
}
