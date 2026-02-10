import ExamSection from "./components/ExamSection";
import { examTracks, resourceKits, studyFlow } from "./lib/exam-data";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-amber-200/60 blur-3xl" />
      <div className="pointer-events-none absolute left-0 top-40 h-80 w-80 rounded-full bg-teal-200/50 blur-3xl" />

      <header className="relative z-10 px-6 pt-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 shadow-sm">
              <img
                src="/logo.svg"
                alt="Govt Exam Prep Hub logo"
                className="h-10 w-10"
              />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--muted)]">
                Govt Exam Prep
              </p>
              <p className="text-lg font-semibold text-[var(--foreground)]">
                Govt Exam Prep Hub
              </p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-5 text-sm font-semibold text-[var(--muted)]">
            <a className="transition hover:text-[var(--foreground)]" href="/banking">
              Banking
            </a>
            <a className="transition hover:text-[var(--foreground)]" href="/ssc">
              SSC
            </a>
            <a className="transition hover:text-[var(--foreground)]" href="/splash">
              Student Portal
            </a>
            <a className="transition hover:text-[var(--foreground)]" href="#resources">
              Resources
            </a>
            <a className="transition hover:text-[var(--foreground)]" href="/admin">
              Admin
            </a>
            <button
              className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
              type="button"
            >
              Download PDFs
            </button>
          </nav>
        </div>
      </header>

      <main className="relative z-10 px-6 pb-20">
        <section className="mx-auto max-w-6xl pb-16 pt-12">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-amber-700">
                Banking + SSC
              </span>
              <h1 className="mt-6 text-4xl font-semibold text-[var(--foreground)] sm:text-5xl">
                Learn smarter for Government exams with focused videos, PDFs, and
                current affairs.
              </h1>
              <p className="mt-4 text-base text-[var(--muted)] sm:text-lg">
                All-in-one prep hub designed for banking and SSC aspirants. Build
                concepts with video lessons, practice with downloadable PDFs, and
                stay exam-ready with daily current affairs.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  className="rounded-full bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-teal-200/50 transition hover:-translate-y-0.5"
                  href="/banking"
                >
                  Start Banking Prep
                </a>
                <a
                  className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-200/50 transition hover:-translate-y-0.5"
                  href="/ssc"
                >
                  Start SSC Prep
                </a>
                <button
                  className="rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
                  type="button"
                >
                  Browse PDF Vault
                </button>
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {studyFlow.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[var(--line)] bg-white/80 p-4"
                  >
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {item.title}
                    </p>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -right-6 top-8 h-40 w-40 rounded-full bg-amber-200/70 blur-3xl" />
              <div className="rounded-3xl border border-[var(--line)] bg-white/95 p-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.45)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">
                    Today’s Focus
                  </h3>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    Live CA
                  </span>
                </div>
                <div className="mt-4 grid gap-3">
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-4">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Banking Reasoning
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Seating arrangements video + 15 quiz questions.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-4">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      SSC Quant
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Mensuration PDF pack with solved examples.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-4">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Current Affairs
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Daily capsule + important banking updates.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white"
                    type="button"
                  >
                    Watch Now
                  </button>
                  <button
                    className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900"
                    type="button"
                  >
                    Download PDFs
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {examTracks.map((track) => (
          <ExamSection key={track.id} track={track} />
        ))}

        <section
          id="resources"
          className="mx-auto max-w-6xl py-12"
        >
          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center rounded-full border border-slate-900 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-900">
              Resources
            </span>
            <h2 className="text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
              Videos, PDFs, and CA all in one place
            </h2>
            <p className="max-w-2xl text-base text-[var(--muted)]">
              The platform is built around the exact needs of banking and SSC
              aspirants. Learn, practice, and revise without hopping between
              multiple sources.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {resourceKits.map((kit) => (
              <div
                key={kit.title}
                className="rounded-3xl border border-[var(--line)] bg-white/90 p-6"
              >
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  {kit.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {kit.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {kit.points.map((point) => (
                    <span
                      key={point}
                      className="rounded-full border border-[var(--line)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-semibold text-[var(--muted)]"
                    >
                      {point}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl pb-12">
          <div className="rounded-3xl bg-slate-900 px-8 py-10 text-white">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold sm:text-4xl">
                  Ready to start your Government exam journey?
                </h2>
                <p className="mt-3 text-base text-slate-200">
                  Choose your track, download your PDFs, and keep current affairs
                  on repeat. Stay consistent and watch your scores rise.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900"
                  type="button"
                >
                  Join as Banking Aspirant
                </button>
                <button
                  className="rounded-full border border-white px-5 py-2 text-sm font-semibold text-white"
                  type="button"
                >
                  Join as SSC Aspirant
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--line)] px-6 py-8 text-sm text-[var(--muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <p>Govt Exam Prep Hub. Built for Banking and SSC aspirants.</p>
          <div className="flex flex-wrap gap-4">
            <span>Videos</span>
            <span>PDFs</span>
            <span>Current Affairs</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
