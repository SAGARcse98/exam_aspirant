"use client";

import { useEffect, useMemo, useState } from "react";
import StudentLogoutButton from "./StudentLogoutButton";
import { trackSubjects } from "../lib/track-subjects";

type ResourceType = "videos" | "pdfs" | "current_affairs";

type ResourceItem = {
  id: string;
  title: string;
  subject?: string | null;
  track: string;
  status: string;
  updated: string;
  metric: number;
  meta: string;
  featured: boolean;
  fileUrl?: string | null;
};

type ExamItem = {
  id: string;
  title: string;
  track?: string;
  date?: string;
  status?: string;
  updated?: string;
};

type SubjectItem = {
  id: string;
  title: string;
  track?: string;
  category?: string;
  status?: string;
  updated?: string;
};

const typeLabels: Record<ResourceType, string> = {
  videos: "Videos",
  pdfs: "PDFs",
  current_affairs: "Current Affairs",
};

const typeDescriptions: Record<ResourceType, string> = {
  videos: "Watch concept-first lessons tailored for exam speed.",
  pdfs: "Download formula sheets, practice packs, and notes.",
  current_affairs: "Daily, weekly, and monthly CA updates.",
};

const mediaExtensions = {
  pdf: [".pdf"],
  video: [".mp4", ".webm", ".ogg"],
};

const detectMediaType = (fileUrl?: string | null) => {
  if (!fileUrl) return "none";
  const lower = fileUrl.toLowerCase();
  if (mediaExtensions.pdf.some((ext) => lower.endsWith(ext))) return "pdf";
  if (mediaExtensions.video.some((ext) => lower.endsWith(ext))) return "video";
  return "file";
};

type StudentLibraryProps = {
  track: "Banking" | "SSC";
  focusSubject?: string;
};

export default function StudentLibrary({ track, focusSubject }: StudentLibraryProps) {
  const [activeType, setActiveType] = useState<ResourceType>("videos");
  const [resources, setResources] = useState<Record<ResourceType, ResourceItem[]>>({
    videos: [],
    pdfs: [],
    current_affairs: [],
  });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [selected, setSelected] = useState<ResourceItem | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [extrasLoading, setExtrasLoading] = useState(true);
  const [extrasNotice, setExtrasNotice] = useState("");
  const [examStatus, setExamStatus] = useState<"Upcoming" | "Active" | "All">(
    "Upcoming"
  );
  const [subjectCategory, setSubjectCategory] = useState("All");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [savedExams, setSavedExams] = useState<string[]>([]);
  const [savedSubjects, setSavedSubjects] = useState<string[]>([]);
  const trackSlug = track === "Banking" ? "banking" : "ssc";
  const subjectLinks = trackSubjects[track];

  useEffect(() => {
    let active = true;
    const fetchAll = async () => {
      try {
        setLoading(true);
        setNotice("");
        const types: ResourceType[] = ["videos", "pdfs", "current_affairs"];
        const subjectParam = focusSubject
          ? `&subject=${encodeURIComponent(focusSubject)}`
          : "";
        const results = await Promise.all(
          types.map(async (type) => {
            const response = await fetch(
              `/api/public/resources?type=${type}&track=${track}${subjectParam}`
            );
            if (!response.ok) {
              throw new Error("Failed to load resources.");
            }
            const data = await response.json();
            return [type, data.items ?? []] as const;
          })
        );
        if (!active) return;
        const nextResources = results.reduce(
          (acc, [type, items]) => {
            acc[type] = items;
            return acc;
          },
          {
            videos: [],
            pdfs: [],
            current_affairs: [],
          } as Record<ResourceType, ResourceItem[]>
        );
        setResources(nextResources);
        const firstItem = nextResources[activeType]?.[0];
        setSelected(firstItem ?? null);
      } catch (error) {
        if (!active) return;
        setNotice(
          error instanceof Error ? error.message : "Unable to load resources."
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      active = false;
    };
  }, [focusSubject, track]);

  useEffect(() => {
    let active = true;
    const fetchExtras = async () => {
      try {
        setExtrasLoading(true);
        setExtrasNotice("");
        const [examsResponse, subjectsResponse] = await Promise.all([
          fetch(`/api/public/collections?collection=exams&track=${track}`),
          fetch(`/api/public/collections?collection=subjects&track=${track}`),
        ]);
        if (!examsResponse.ok || !subjectsResponse.ok) {
          throw new Error("Failed to load track details.");
        }
        const examsData = await examsResponse.json();
        const subjectsData = await subjectsResponse.json();
        if (!active) return;
        setExams(examsData.items ?? []);
        setSubjects(subjectsData.items ?? []);
      } catch (error) {
        if (!active) return;
        setExtrasNotice(
          error instanceof Error ? error.message : "Unable to load track details."
        );
      } finally {
        if (active) setExtrasLoading(false);
      }
    };
    fetchExtras();
    return () => {
      active = false;
    };
  }, [track]);

  useEffect(() => {
    const first = resources[activeType]?.[0];
    setSelected(first ?? null);
  }, [activeType, resources]);

  const activeItems = useMemo(() => {
    const items = resources[activeType] ?? [];
    return items.filter((item) => {
      const matchesSearch =
        search.trim().length === 0 ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.meta.toLowerCase().includes(search.toLowerCase()) ||
        (item.subject ?? "").toLowerCase().includes(search.toLowerCase());
      const matchesFeatured = !onlyFeatured || item.featured;
      return matchesSearch && matchesFeatured;
    });
  }, [activeType, resources, search, onlyFeatured]);

  const visibleExams = useMemo(() => {
    if (examStatus === "All") return exams;
    return exams.filter((exam) => exam.status === examStatus);
  }, [examStatus, exams]);

  const subjectCategories = useMemo(() => {
    const set = new Set<string>();
    subjects.forEach((subject) => {
      if (subject.category) {
        set.add(subject.category);
      }
    });
    return ["All", ...Array.from(set).sort()];
  }, [subjects]);

  const visibleSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      const matchesCategory =
        subjectCategory === "All" || subject.category === subjectCategory;
      const matchesSearch =
        subjectSearch.trim().length === 0 ||
        subject.title.toLowerCase().includes(subjectSearch.toLowerCase()) ||
        (subject.category ?? "").toLowerCase().includes(subjectSearch.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [subjectCategory, subjectSearch, subjects]);

  useEffect(() => {
    if (!subjectCategories.includes(subjectCategory)) {
      setSubjectCategory("All");
    }
  }, [subjectCategories, subjectCategory]);

  const totalCount = useMemo(
    () =>
      Object.values(resources).reduce((sum, items) => sum + items.length, 0),
    [resources]
  );

  const formatExamDate = (date?: string) => {
    if (!date) return "Date TBD";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return date;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const toggleSave = (id: string) => {
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleExamSave = (id: string) => {
    setSavedExams((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSubjectSave = (id: string) => {
    setSavedSubjects((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const mediaType = detectMediaType(selected?.fileUrl);

  return (
    <div className="min-h-screen px-6 pb-16 pt-10">
      <header className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              {track} Track Library
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
              {track} Study Hub
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Explore videos, PDFs, and current affairs curated for {track}
              aspirants{focusSubject ? ` in ${focusSubject}.` : "."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
            <a
              href="/"
              className="rounded-full border border-slate-900 px-4 py-2 text-slate-900 transition hover:bg-slate-900 hover:text-white"
            >
              Back Home
            </a>
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2">
              {totalCount} resources
            </span>
            {focusSubject ? (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-700">
                Subject: {focusSubject}
              </span>
            ) : null}
            <StudentLogoutButton className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-500" />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 rounded-3xl border border-[var(--line)] bg-white/85 p-2">
          {(Object.keys(typeLabels) as ResourceType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setActiveType(type)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeType === type
                  ? "bg-slate-900 text-white"
                  : "text-[var(--muted)] hover:bg-slate-100"
              }`}
            >
              {typeLabels[type]}
            </button>
          ))}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              <input
                type="checkbox"
                checked={onlyFeatured}
                onChange={(event) => setOnlyFeatured(event.target.checked)}
              />
              Featured
            </label>
          </div>
        </div>
        {focusSubject ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3 text-sm text-[var(--muted)]">
            <span>Viewing resources tagged for {focusSubject}.</span>
            <a
              href={`/${trackSlug}`}
              className="rounded-full border border-slate-900 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
            >
              View Full {track} Library
            </a>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            {subjectLinks.map((subject) => (
              <a
                key={subject.slug}
                href={`/${trackSlug}/${subject.slug}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
              >
                {subject.title}
              </a>
            ))}
          </div>
        )}
      </header>

      <section className="mx-auto mt-8 max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--foreground)]">
                  Upcoming Exams
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Track the latest exam dates and keep reminders on.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                {(["Upcoming", "Active", "All"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setExamStatus(status)}
                    className={`rounded-full border px-3 py-1 ${
                      examStatus === status
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-500"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {extrasNotice ? (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {extrasNotice}
              </div>
            ) : null}

            <div className="mt-5 grid gap-3">
              {extrasLoading ? (
                <div className="text-sm text-[var(--muted)]">
                  Loading track details...
                </div>
              ) : visibleExams.length === 0 ? (
                <div className="text-sm text-[var(--muted)]">
                  No exams found for this track.
                </div>
              ) : (
                visibleExams.map((exam) => {
                  const isSaved = savedExams.includes(exam.id);
                  const status = exam.status ?? "Upcoming";
                  const badgeStyle =
                    status === "Active"
                      ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                      : status === "Upcoming"
                      ? "border-amber-200 bg-amber-100 text-amber-700"
                      : "border-slate-200 bg-slate-100 text-slate-600";
                  return (
                    <div
                      key={exam.id}
                      className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-[var(--foreground)]">
                            {exam.title}
                          </h3>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {formatExamDate(exam.date)} - {status}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyle}`}
                        >
                          {status}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500">
                          {exam.track ?? track}
                        </span>
                        <a
                          href={`/exams/${exam.id}`}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500"
                        >
                          View Details
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleExamSave(exam.id)}
                          className={`rounded-full border px-3 py-1 font-semibold ${
                            isSaved
                              ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                              : "border-slate-200 bg-white text-slate-500"
                          }`}
                        >
                          {isSaved ? "Reminder On" : "Set Reminder"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--foreground)]">
                  Subjects to Focus
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Pick topics and keep your practice consistent.
                </p>
              </div>
              <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm text-[var(--muted)] lg:max-w-xs">
                <span className="text-xs uppercase tracking-[0.3em]">Search</span>
                <input
                  className="w-full bg-transparent text-sm text-[var(--foreground)] outline-none"
                  placeholder="Search subjects..."
                  value={subjectSearch}
                  onChange={(event) => setSubjectSearch(event.target.value)}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              {subjectCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSubjectCategory(category)}
                  className={`rounded-full border px-3 py-1 ${
                    subjectCategory === category
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-3">
              {extrasLoading ? (
                <div className="text-sm text-[var(--muted)]">
                  Loading subjects...
                </div>
              ) : visibleSubjects.length === 0 ? (
                <div className="text-sm text-[var(--muted)]">
                  No subjects available yet.
                </div>
              ) : (
                visibleSubjects.map((subject) => {
                  const isSaved = savedSubjects.includes(subject.id);
                  return (
                    <div
                      key={subject.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"
                    >
                      <div>
                        <h3 className="text-base font-semibold text-[var(--foreground)]">
                          {subject.title}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {subject.category ?? "General"} -{" "}
                          {subject.track ?? track}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <a
                          href={`/subjects/${subject.id}`}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500"
                        >
                          View Details
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleSubjectSave(subject.id)}
                          className={`rounded-full border px-3 py-1 font-semibold ${
                            isSaved
                              ? "border-blue-200 bg-blue-100 text-blue-700"
                              : "border-slate-200 bg-white text-slate-500"
                          }`}
                        >
                          {isSaved ? "Studying" : "Add"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-6xl">
        {notice ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {notice}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--foreground)]">
                  {typeLabels[activeType]}
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {typeDescriptions[activeType]}
                </p>
              </div>
              <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm text-[var(--muted)] lg:max-w-xs">
                <span className="text-xs uppercase tracking-[0.3em]">Search</span>
                <input
                  className="w-full bg-transparent text-sm text-[var(--foreground)] outline-none"
                  placeholder={`Search ${typeLabels[activeType].toLowerCase()}...`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {loading ? (
                <div className="text-sm text-[var(--muted)]">
                  Loading resources...
                </div>
              ) : activeItems.length === 0 ? (
                <div className="text-sm text-[var(--muted)]">
                  No published resources yet. Check back soon.
                </div>
              ) : (
                activeItems.map((item) => {
                  const isSaved = saved.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(item)}
                      className={`flex h-full flex-col justify-between rounded-2xl border p-4 text-left transition ${
                        selected?.id === item.id
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-[var(--line)] bg-white hover:-translate-y-0.5 hover:shadow-md"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-semibold">
                            {item.title}
                          </h3>
                          {item.featured ? (
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                              Featured
                            </span>
                          ) : null}
                        </div>
                        <p
                          className={`mt-2 text-xs ${
                            selected?.id === item.id
                              ? "text-white/80"
                              : "text-[var(--muted)]"
                          }`}
                        >
                          {item.meta}
                        </p>
                        <p
                          className={`mt-2 text-xs ${
                            selected?.id === item.id
                              ? "text-white/70"
                              : "text-[var(--muted)]"
                          }`}
                        >
                          Updated {item.updated}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full border px-3 py-1 font-semibold ${
                            selected?.id === item.id
                              ? "border-white/40 text-white"
                              : "border-slate-200 text-slate-500"
                          }`}
                        >
                          {item.track}
                        </span>
                        {item.subject ? (
                          <span
                            className={`rounded-full border px-3 py-1 font-semibold ${
                              selected?.id === item.id
                                ? "border-white/40 text-white"
                                : "border-slate-200 text-slate-500"
                            }`}
                          >
                            {item.subject}
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleSave(item.id);
                          }}
                          className={`rounded-full border px-3 py-1 font-semibold ${
                            isSaved
                              ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                              : "border-slate-200 bg-white text-slate-500"
                          }`}
                        >
                          {isSaved ? "Saved" : "Save"}
                        </button>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <h3 className="text-lg font-semibold text-[var(--foreground)]">
              Resource Preview
            </h3>
            {selected ? (
              <div className="mt-4 flex flex-col gap-4">
                <div>
                  <h4 className="text-xl font-semibold text-[var(--foreground)]">
                    {selected.title}
                  </h4>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {selected.meta} - Updated {selected.updated}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Subject: {selected.subject ?? "General"}
                  </p>
                </div>
                {mediaType === "pdf" ? (
                  <iframe
                    className="h-72 w-full rounded-2xl border border-[var(--line)]"
                    src={selected.fileUrl ?? undefined}
                  />
                ) : mediaType === "video" ? (
                  <video
                    className="w-full rounded-2xl border border-[var(--line)]"
                    controls
                    src={selected.fileUrl ?? undefined}
                  />
                ) : (
                  <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface-soft)] px-4 py-6 text-sm text-[var(--muted)]">
                    File preview is unavailable, but you can open or download it
                    below.
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  {selected.fileUrl ? (
                    <>
                      <a
                        href={selected.fileUrl}
                        className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open File
                      </a>
                      <a
                        href={selected.fileUrl}
                        download
                        className="rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900"
                      >
                        Download
                      </a>
                    </>
                  ) : (
                    <span className="text-sm text-[var(--muted)]">
                      File not uploaded yet.
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[var(--muted)]">
                Select a resource to preview.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
