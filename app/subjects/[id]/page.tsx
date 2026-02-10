import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { getDb } from "../../lib/mongodb";
import { getRelatedResources } from "../../lib/related-resources";
import Link from "next/link";

type SubjectDoc = {
  title: string;
  track?: string;
  category?: string;
  status?: string;
  updated?: string;
  updatedAt?: Date;
  createdAt?: Date;
};

const formatDate = (value?: string | Date) => {
  if (!value) return "TBD";
  const parsed = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(parsed.getTime())) return typeof value === "string" ? value : "TBD";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

export default async function SubjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  if (!ObjectId.isValid(id)) {
    notFound();
  }

  const db = await getDb();
  const subject = (await db
    .collection("subjects")
    .findOne({ _id: new ObjectId(id) })) as SubjectDoc | null;

  if (!subject) {
    notFound();
  }

  const track = subject.track ?? "General";
  const status = subject.status ?? "Active";
  const showDualTracks = track !== "SSC" && track !== "Banking";
  const related = await getRelatedResources({
    track,
    seedText: `${subject.title} ${subject.category ?? ""}`,
  });

  return (
    <div className="min-h-screen px-6 pb-16 pt-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Subject Details
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
              {subject.title}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Category: {subject.category ?? "General"} - Track: {track}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
            {showDualTracks ? (
              <>
                <a
                  href="/banking"
                  className="rounded-full border border-slate-900 px-4 py-2 text-slate-900 transition hover:bg-slate-900 hover:text-white"
                >
                  Go to Banking
                </a>
                <a
                  href="/ssc"
                  className="rounded-full border border-slate-900 px-4 py-2 text-slate-900 transition hover:bg-slate-900 hover:text-white"
                >
                  Go to SSC
                </a>
              </>
            ) : (
              <a
                href={track === "SSC" ? "/ssc" : "/banking"}
                className="rounded-full border border-slate-900 px-4 py-2 text-slate-900 transition hover:bg-slate-900 hover:text-white"
              >
                Go to {track}
              </a>
            )}
            <Link
              href="/"
              className="rounded-full border border-slate-200 px-4 py-2 text-slate-600"
            >
              Back Home
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <h2 className="text-xl font-semibold text-[var(--foreground)]">
              Subject Overview
            </h2>
            <div className="mt-4 grid gap-3 text-sm text-[var(--muted)]">
              <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3">
                <span>Status</span>
                <span className="text-[var(--foreground)]">{status}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3">
                <span>Category</span>
                <span className="text-[var(--foreground)]">
                  {subject.category ?? "General"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3">
                <span>Last Updated</span>
                <span className="text-[var(--foreground)]">
                  {formatDate(subject.updated ?? subject.updatedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <h2 className="text-xl font-semibold text-[var(--foreground)]">
              Study This Subject
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Jump directly into videos and PDFs tagged for this subject.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {showDualTracks ? (
                <div className="flex flex-wrap gap-3">
                  <a
                    href="/banking"
                    className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                  >
                    Open Banking Library
                  </a>
                  <a
                    href="/ssc"
                    className="rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900"
                  >
                    Open SSC Library
                  </a>
                </div>
              ) : (
                <a
                  href={track === "SSC" ? "/ssc" : "/banking"}
                  className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                >
                  Open {track} Library
                </a>
              )}
              <a
                href="/"
                className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-600"
              >
                Explore All Tracks
              </a>
            </div>
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
              Add this subject to your focus list in the track hub.
            </div>
          </div>
        </div>

        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          {([
            {
              title: "Related Videos",
              items: related.videos,
              empty: "No related videos yet.",
            },
            {
              title: "Related PDFs",
              items: related.pdfs,
              empty: "No related PDFs yet.",
            },
            {
              title: "Current Affairs",
              items: related.current_affairs,
              empty: "No related CA yet.",
            },
          ] as const).map((group) => (
            <div
              key={group.title}
              className="rounded-3xl border border-[var(--line)] bg-white/90 p-6"
            >
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                {group.title}
              </h3>
              <div className="mt-4 grid gap-3 text-sm">
                {group.items.length === 0 ? (
                  <p className="text-sm text-[var(--muted)]">{group.empty}</p>
                ) : (
                  group.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"
                    >
                      <h4 className="font-semibold text-[var(--foreground)]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {item.meta ?? "Resource"} - Updated{" "}
                        {formatDate(item.updated ?? item.updatedAt)}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        {item.track ? (
                          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500">
                            {item.track}
                          </span>
                        ) : null}
                        {item.fileUrl ? (
                          <a
                            href={item.fileUrl}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
