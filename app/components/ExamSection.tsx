import type { ExamTrack } from "../lib/exam-data";
import { getSubjectSlug, type TrackName } from "../lib/track-subjects";

type ExamSectionProps = {
  track: ExamTrack;
};

export default function ExamSection({ track }: ExamSectionProps) {
  const isBanking = track.id === "banking";
  const trackName: TrackName = isBanking ? "Banking" : "SSC";
  const trackRoute = isBanking ? "/banking" : "/ssc";
  const badgeStyle = isBanking
    ? "bg-teal-600 text-white"
    : "bg-blue-600 text-white";
  const chipStyle = isBanking
    ? "border-teal-200 bg-teal-50 text-teal-800"
    : "border-blue-200 bg-blue-50 text-blue-800";
  const focusStyle = isBanking
    ? "bg-teal-100 text-teal-800"
    : "bg-blue-100 text-blue-800";
  const outlineStyle = isBanking
    ? "border-teal-600 text-teal-700 hover:bg-teal-600 hover:text-white"
    : "border-blue-600 text-blue-700 hover:bg-blue-600 hover:text-white";

  return (
    <section id={track.id} className="mx-auto max-w-6xl py-12">
      <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)]/90 p-8 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.45)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeStyle}`}
            >
              {track.badge}
            </span>
            <h2 className="mt-5 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
              {track.label} Preparation Track
            </h2>
            <p className="mt-3 text-base text-[var(--muted)] sm:text-lg">
              {track.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {track.highlights.map((highlight) => (
              <span
                key={highlight}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${chipStyle}`}
              >
                {highlight}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {track.subjects.map((subject) => {
            const subjectSlug = getSubjectSlug(trackName, subject.title);
            return (
              <a
                key={subject.title}
                href={`${trackRoute}/${subjectSlug}`}
                className="flex h-full flex-col justify-between rounded-2xl border border-[var(--line)] bg-white/90 p-5 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-[var(--foreground)]">
                      {subject.title}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${focusStyle}`}
                    >
                      {subject.focus}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {subject.description}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {subject.resources.map((resource) => (
                    <span
                      key={resource}
                      className="rounded-full border border-[var(--line)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-semibold text-[var(--muted)]"
                    >
                      {resource}
                    </span>
                  ))}
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {track.routines.map((routine) => (
            <div
              key={routine.title}
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] p-5"
            >
              <h4 className="text-base font-semibold text-[var(--foreground)]">
                {routine.title}
              </h4>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {routine.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${outlineStyle}`}
            href={trackRoute}
          >
            {track.cta}
          </a>
          <span className="text-sm text-[var(--muted)]">
            Includes videos, downloadable PDFs, and CA updates.
          </span>
        </div>
      </div>
    </section>
  );
}
