import LogoutButton from "../components/LogoutButton";

const resourceCards = [
  {
    title: "Video Library",
    description: "Manage video lessons, durations, and publish flow.",
    href: "/admin/resources/videos",
    badge: "Videos",
  },
  {
    title: "PDF Vault",
    description: "Track PDFs, formula sheets, and download-ready notes.",
    href: "/admin/resources/pdfs",
    badge: "PDFs",
  },
  {
    title: "Current Affairs Hub",
    description: "Daily, weekly, and monthly CA releases for aspirants.",
    href: "/admin/resources/ca",
    badge: "CA",
  },
];

export default function ResourcesHome() {
  return (
    <div className="min-h-screen bg-transparent px-6 pb-16 pt-10">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Admin Panel
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
            Resource Control Center
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Jump into videos, PDFs, and CA to manage content in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin"
            className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
          >
            Back to Dashboard
          </a>
          <LogoutButton className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500" />
        </div>
      </header>

      <section className="mx-auto mt-10 max-w-6xl">
        <div className="grid gap-4 md:grid-cols-3">
          {resourceCards.map((card) => (
            <a
              key={card.title}
              href={card.href}
              className="group rounded-3xl border border-[var(--line)] bg-white/90 p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="rounded-full border border-slate-200 bg-[var(--surface-soft)] px-3 py-1 text-xs font-semibold text-slate-600">
                {card.badge}
              </span>
              <h2 className="mt-4 text-xl font-semibold text-[var(--foreground)]">
                {card.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {card.description}
              </p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 group-hover:text-slate-900">
                Open Manager
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
