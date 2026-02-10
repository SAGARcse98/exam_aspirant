"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const trackOptions = ["Banking", "SSC"] as const;

export default function StudentRegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [track, setTrack] = useState<(typeof trackOptions)[number]>("Banking");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/student/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, track }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      }
      router.push(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 pb-16 pt-12">
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--line)] bg-white/90 p-8 shadow-lg">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Student Registration
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)]">
              Create Your Account
            </h1>
          </div>
          <a
            href="/student/login"
            className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
          >
            Login
          </a>
        </div>

        <p className="mt-3 text-sm text-[var(--muted)]">
          Join the Govt Exam Prep Hub and start your study plan.
        </p>

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Name
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Email
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              autoComplete="email"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Track
            </label>
            <select
              className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm"
              value={track}
              onChange={(event) =>
                setTrack(event.target.value as (typeof trackOptions)[number])
              }
            >
              {trackOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Password
            </label>
            <input
              className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="new-password"
              required
            />
            <p className="mt-2 text-xs text-[var(--muted)]">
              Use at least 6 characters.
            </p>
          </div>
          <button
            className="mt-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
          <a
            href="/"
            className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500"
          >
            Back to Home
          </a>
        </form>
      </div>
    </div>
  );
}
