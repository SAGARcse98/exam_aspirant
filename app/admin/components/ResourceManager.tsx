"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ResourceEntry } from "../lib/resource-data";
import type { Status, Track } from "../lib/admin-data";
import LogoutButton from "./LogoutButton";
import { trackSubjects } from "../../lib/track-subjects";

type ResourceManagerProps = {
  typeKey: "videos" | "pdfs" | "ca";
  typeLabel: string;
  title: string;
  description: string;
  metricLabel: string;
  metaLabel: string;
  metaPlaceholder: string;
  primaryActionLabel: string;
  items: ResourceEntry[];
};

type SortKey = "updated" | "metric" | "title";

const trackOptions: Array<Track | "All"> = ["All", "Banking", "SSC"];
const statusOptions: Array<Status | "All"> = [
  "All",
  "Published",
  "Scheduled",
  "Draft",
];

const statusStyle = (status: Status) => {
  if (status === "Published") {
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
  if (status === "Scheduled") {
    return "bg-amber-100 text-amber-700 border-amber-200";
  }
  return "bg-slate-100 text-slate-600 border-slate-200";
};

const trackStyle = (track: Track) =>
  track === "Banking"
    ? "bg-teal-100 text-teal-700 border-teal-200"
    : "bg-blue-100 text-blue-700 border-blue-200";

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "updated", label: "Latest update" },
  { value: "metric", label: "Top metric" },
  { value: "title", label: "Title A-Z" },
];

const formatCount = (value: number) => value.toLocaleString("en-US");

export default function ResourceManager({
  typeKey,
  typeLabel,
  title,
  description,
  metricLabel,
  metaLabel,
  metaPlaceholder,
  primaryActionLabel,
  items,
}: ResourceManagerProps) {
  const apiType = typeKey === "ca" ? "current_affairs" : typeKey;
  const [entries, setEntries] = useState<ResourceEntry[]>(items);
  const [loading, setLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState<Track | "All">("All");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({
    title: "",
    meta: "",
    subject: "",
  });
  const [newResource, setNewResource] = useState({
    title: "",
    track: "Banking" as Track,
    status: "Draft" as Status,
    meta: "",
    subject: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [priority, setPriority] = useState(72);

  const fetchResources = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/resources?type=${apiType}`);
      if (!response.ok) {
        throw new Error("Failed to load resources.");
      }
      const data = await response.json();
      setEntries(data.items ?? []);
      setSelectedIds([]);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to load resources."
      );
    } finally {
      setLoading(false);
    }
  }, [apiType]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const filtered = useMemo(() => {
    return entries.filter((item) => {
      const matchesSearch =
        search.trim().length === 0 ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.subject ?? "").toLowerCase().includes(search.toLowerCase());
      const matchesTrack = trackFilter === "All" || item.track === trackFilter;
      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      return matchesSearch && matchesTrack && matchesStatus;
    });
  }, [entries, search, trackFilter, statusFilter]);

  const sorted = useMemo(() => {
    const cloned = [...filtered];
    cloned.sort((a, b) => {
      if (sortKey === "title") {
        return a.title.localeCompare(b.title);
      }
      if (sortKey === "metric") {
        return a.metric - b.metric;
      }
      const aDate = Date.parse(a.updated);
      const bDate = Date.parse(b.updated);
      return aDate - bDate;
    });
    if (sortDirection === "desc") {
      cloned.reverse();
    }
    return cloned;
  }, [filtered, sortKey, sortDirection]);

  const stats = useMemo(() => {
    const published = entries.filter((item) => item.status === "Published");
    const featured = entries.filter((item) => item.featured);
    const totalMetric = entries.reduce((sum, item) => sum + item.metric, 0);
    return {
      total: entries.length,
      published: published.length,
      featured: featured.length,
      metric: totalMetric,
    };
  }, [entries]);

  const allSelected =
    sorted.length > 0 && sorted.every((item) => selectedIds.includes(item.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      const remaining = selectedIds.filter(
        (id) => !sorted.find((item) => item.id === id)
      );
      setSelectedIds(remaining);
      return;
    }
    const merged = new Set([...selectedIds, ...sorted.map((item) => item.id)]);
    setSelectedIds(Array.from(merged));
  };

  const patchResources = async (
    ids: string[],
    updates: Partial<ResourceEntry>
  ) => {
    setIsBusy(true);
    try {
      const response = await fetch(`/api/resources?type=${apiType}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, updates }),
      });
      if (!response.ok) {
        throw new Error("Failed to update resources.");
      }
      return true;
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to update resources."
      );
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const deleteResources = async (ids: string[]) => {
    setIsBusy(true);
    try {
      const response = await fetch(`/api/resources?type=${apiType}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!response.ok) {
        throw new Error("Failed to delete resources.");
      }
      return true;
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to delete resources."
      );
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const createResource = async (
    payload: {
      title: string;
      subject?: string;
      track: Track;
      status: Status;
      meta: string;
    },
    uploadFile?: File | null
  ) => {
    setIsBusy(true);
    try {
      const formData = new FormData();
      formData.append("title", payload.title);
      if (payload.subject) {
        formData.append("subject", payload.subject);
      }
      formData.append("track", payload.track);
      formData.append("status", payload.status);
      formData.append("meta", payload.meta);
      if (uploadFile) {
        formData.append("file", uploadFile);
      }
      const response = await fetch(`/api/resources?type=${apiType}`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create resource.");
      }
      return data.item as ResourceEntry;
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to create resource."
      );
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const cycleStatus = (status: Status): Status => {
    if (status === "Draft") return "Published";
    if (status === "Published") return "Scheduled";
    return "Draft";
  };

  const toggleStatus = async (id: string) => {
    const current = entries.find((item) => item.id === id);
    if (!current) return;
    const nextStatus = cycleStatus(current.status);
    const success = await patchResources([id], { status: nextStatus });
    if (!success) return;
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  const toggleFeatured = async (id: string) => {
    const current = entries.find((item) => item.id === id);
    if (!current) return;
    const nextFeatured = !current.featured;
    const success = await patchResources([id], { featured: nextFeatured });
    if (!success) return;
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, featured: nextFeatured } : item
      )
    );
  };

  const bulkPublish = async () => {
    if (selectedIds.length === 0) {
      setNotice("Select at least one item to publish.");
      return;
    }
    const success = await patchResources(selectedIds, { status: "Published" });
    if (!success) return;
    setEntries((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, status: "Published" } : item
      )
    );
    setNotice("Selected items published.");
  };

  const bulkFeature = async () => {
    if (selectedIds.length === 0) {
      setNotice("Select at least one item to feature.");
      return;
    }
    const success = await patchResources(selectedIds, { featured: true });
    if (!success) return;
    setEntries((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, featured: true } : item
      )
    );
    setNotice("Selected items marked as featured.");
  };

  const bulkDelete = async () => {
    if (selectedIds.length === 0) {
      setNotice("Select at least one item to delete.");
      return;
    }
    const success = await deleteResources(selectedIds);
    if (!success) return;
    setEntries((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]);
    setNotice("Selected items deleted.");
  };

  const addResource = async () => {
    if (!newResource.title.trim()) {
      setNotice("Add a title before creating a resource.");
      return;
    }
    const created = await createResource(
      {
        title: newResource.title.trim(),
        track: newResource.track,
        status: newResource.status,
        meta: newResource.meta.trim() || "TBD",
        subject: newResource.subject.trim(),
      },
      file
    );
    if (!created) return;
    setEntries((prev) => [created, ...prev]);
    setNewResource({ ...newResource, title: "", meta: "", subject: "" });
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setNotice("New resource created.");
  };

  const startEdit = (entry: ResourceEntry) => {
    setEditingId(entry.id);
    setEditDraft({
      title: entry.title,
      meta: entry.meta,
      subject: entry.subject ?? "",
    });
  };

  const saveEdit = async (id: string) => {
    if (!editDraft.title.trim()) {
      setNotice("Title cannot be empty.");
      return;
    }
    const payload = {
      title: editDraft.title.trim(),
      meta: editDraft.meta.trim() || "TBD",
      subject: editDraft.subject.trim(),
    };
    const success = await patchResources([id], payload);
    if (!success) return;
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...payload } : item))
    );
    setEditingId(null);
    setNotice("Changes saved.");
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const duplicateEntry = async (entry: ResourceEntry) => {
    const created = await createResource({
      title: `${entry.title} (Copy)`,
      subject: entry.subject ?? "",
      track: entry.track,
      status: "Draft",
      meta: entry.meta || "TBD",
    });
    if (!created) return;
    setEntries((prev) => [created, ...prev]);
    setNotice("Resource duplicated.");
  };

  const newSubjectOptions = useMemo(
    () => trackSubjects[newResource.track] ?? [],
    [newResource.track]
  );

  const editSubjectOptions = useMemo(() => {
    const current = entries.find((entry) => entry.id === editingId);
    if (!current) return [];
    return trackSubjects[current.track] ?? [];
  }, [editingId, entries]);

  return (
    <div className="min-h-screen bg-transparent px-6 pb-16 pt-10">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Resource Manager
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
          <a
            href="/admin"
            className="rounded-full border border-slate-900 px-4 py-2 text-slate-900 transition hover:bg-slate-900 hover:text-white"
          >
            Dashboard
          </a>
          <a
            href="/admin/resources"
            className="rounded-full border border-slate-300 px-4 py-2 text-slate-600"
          >
            Resources
          </a>
          <LogoutButton className="rounded-full border border-slate-200 px-4 py-2 text-slate-500" />
        </div>
      </header>

      <section className="mx-auto mt-10 max-w-6xl">
        <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-[var(--line)] bg-white/85 p-2">
          {[
            { key: "videos", label: "Videos" },
            { key: "pdfs", label: "PDFs" },
            { key: "ca", label: "Current Affairs" },
          ].map((tab) => (
            <a
              key={tab.key}
              href={`/admin/resources/${tab.key}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                typeKey === tab.key
                  ? "bg-slate-900 text-white"
                  : "text-[var(--muted)] hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </a>
          ))}
          <span className="ml-auto mr-3 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
            {typeLabel}
          </span>
        </div>

        {notice ? (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {notice}
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Total Items
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
              {formatCount(stats.total)}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">{typeLabel} assets</p>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Published
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
              {formatCount(stats.published)}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">Live now</p>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Featured
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
              {formatCount(stats.featured)}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">Pinned assets</p>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              {metricLabel}
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
              {formatCount(stats.metric)}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">All time</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2">
                <span className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                  Search
                </span>
                <input
                  className="w-full bg-transparent text-sm text-[var(--foreground)] outline-none"
                  placeholder={`Search ${typeLabel.toLowerCase()}...`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <select
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm"
                value={trackFilter}
                onChange={(event) =>
                  setTrackFilter(event.target.value as Track | "All")
                }
              >
                {trackOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} Track
                  </option>
                ))}
              </select>
              <select
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as Status | "All")
                }
              >
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option === "All" ? "All Status" : option}
                  </option>
                ))}
              </select>
              <select
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm"
                value={sortKey}
                onChange={(event) => setSortKey(event.target.value as SortKey)}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600"
                onClick={() =>
                  setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
                }
              >
                {sortDirection === "asc" ? "Asc" : "Desc"}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span>{sorted.length} items</span>
              <span>•</span>
              <span>{selectedIds.length} selected</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
                type="button"
                onClick={bulkPublish}
                disabled={isBusy}
              >
                Publish
              </button>
              <button
                className="rounded-full border border-amber-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-700"
                type="button"
                onClick={bulkFeature}
                disabled={isBusy}
              >
                Feature
              </button>
              <button
                className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-600"
                type="button"
                onClick={bulkDelete}
                disabled={isBusy}
              >
                Delete
              </button>
            </div>

            <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--line)]">
              <div className="grid grid-cols-[0.2fr_1.3fr_0.7fr_0.6fr_0.6fr_0.5fr_0.4fr_0.4fr] gap-2 border-b border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                <div>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                  />
                </div>
                <div>Resource</div>
                <div>Subject</div>
                <div>Track</div>
                <div>Status</div>
                <div>{metaLabel}</div>
                <div>Updated</div>
                <div>{metricLabel}</div>
              </div>
              {loading ? (
                <div className="px-6 py-10 text-sm text-[var(--muted)]">
                  Loading resources...
                </div>
              ) : sorted.length === 0 ? (
                <div className="px-6 py-10 text-sm text-[var(--muted)]">
                  No resources match this filter.
                </div>
              ) : (
                sorted.map((entry) => (
                  <div
                    key={entry.id}
                    className="grid grid-cols-[0.2fr_1.3fr_0.7fr_0.6fr_0.6fr_0.5fr_0.4fr_0.4fr] items-center gap-2 border-b border-[var(--line)] px-4 py-4 text-sm last:border-b-0"
                  >
                    <div>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(entry.id)}
                        onChange={() => toggleSelect(entry.id)}
                        disabled={isBusy}
                      />
                    </div>
                    <div>
                      {editingId === entry.id ? (
                        <input
                          className="w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
                          value={editDraft.title}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              title: event.target.value,
                            })
                          }
                        />
                      ) : (
                        <p className="font-semibold text-[var(--foreground)]">
                          {entry.title}
                        </p>
                      )}
                      {entry.fileUrl ? (
                        <a
                          href={entry.fileUrl}
                          className="mt-2 inline-flex text-xs font-semibold text-slate-600 underline"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open file
                        </a>
                      ) : null}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(entry.id)}
                          disabled={isBusy}
                          className={`rounded-full border px-3 py-1 font-semibold ${
                            entry.featured
                              ? "border-amber-200 bg-amber-100 text-amber-700"
                              : "border-slate-200 bg-white text-slate-500"
                          }`}
                        >
                          {entry.featured ? "Featured" : "Feature"}
                        </button>
                        {editingId === entry.id ? (
                          <button
                            type="button"
                            onClick={() => saveEdit(entry.id)}
                            disabled={isBusy}
                            className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 font-semibold text-emerald-700"
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            disabled={isBusy}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-600"
                          >
                            Edit
                          </button>
                        )}
                        {editingId === entry.id ? (
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={isBusy}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500"
                          >
                            Cancel
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => duplicateEntry(entry)}
                            disabled={isBusy}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500"
                          >
                            Duplicate
                          </button>
                        )}
                      </div>
                    </div>
                    <div>
                      {editingId === entry.id ? (
                        <input
                          className="w-full rounded-xl border border-[var(--line)] px-3 py-2 text-xs"
                          value={editDraft.subject}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              subject: event.target.value,
                            })
                          }
                          list="subject-options-edit"
                          placeholder="Subject"
                        />
                      ) : (
                        <span className="text-xs text-[var(--muted)]">
                          {entry.subject ?? "General"}
                        </span>
                      )}
                    </div>
                    <div>
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${trackStyle(
                          entry.track
                        )}`}
                      >
                        {entry.track}
                      </span>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleStatus(entry.id)}
                        disabled={isBusy}
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold transition hover:-translate-y-0.5 ${statusStyle(
                          entry.status
                        )}`}
                      >
                        {entry.status}
                      </button>
                    </div>
                    <div>
                      {editingId === entry.id ? (
                        <input
                          className="w-full rounded-xl border border-[var(--line)] px-3 py-2 text-xs"
                          value={editDraft.meta}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              meta: event.target.value,
                            })
                          }
                        />
                      ) : (
                        <span className="text-xs text-[var(--muted)]">
                          {entry.meta}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {entry.updated}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {formatCount(entry.metric)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  {primaryActionLabel}
                </h3>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-500">
                  {typeLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Add a new {typeLabel.toLowerCase()} resource with metadata and
                publishing status.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <input
                  className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm"
                  placeholder="Resource title"
                  value={newResource.title}
                  onChange={(event) =>
                    setNewResource({ ...newResource, title: event.target.value })
                  }
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
                    value={newResource.track}
                    onChange={(event) =>
                      setNewResource({
                        ...newResource,
                        track: event.target.value as Track,
                      })
                    }
                  >
                    <option value="Banking">Banking</option>
                    <option value="SSC">SSC</option>
                  </select>
                  <select
                    className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
                    value={newResource.status}
                    onChange={(event) =>
                      setNewResource({
                        ...newResource,
                        status: event.target.value as Status,
                      })
                    }
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                </div>
                <input
                  className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
                  placeholder="Subject (optional)"
                  value={newResource.subject}
                  onChange={(event) =>
                    setNewResource({
                      ...newResource,
                      subject: event.target.value,
                    })
                  }
                  list="subject-options-new"
                />
                <input
                  className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
                  placeholder={metaPlaceholder}
                  value={newResource.meta}
                  onChange={(event) =>
                    setNewResource({
                      ...newResource,
                      meta: event.target.value,
                    })
                  }
                />
                <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface-soft)] px-4 py-6 text-sm text-[var(--muted)]">
                  Drop files here or click to upload.
                  <input
                    ref={fileInputRef}
                    className="mt-3 w-full text-xs"
                    type="file"
                    onChange={(event) =>
                      setFile(event.target.files?.[0] ?? null)
                    }
                    disabled={isBusy}
                  />
                </div>
                <button
                  className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                  type="button"
                  onClick={addResource}
                  disabled={isBusy}
                >
                  Create Resource
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                Delivery Priority
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Control how aggressively these assets appear in learner feeds.
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[var(--foreground)]">
                    Priority
                  </span>
                  <span className="text-[var(--muted)]">{priority}%</span>
                </div>
                <input
                  className="mt-2 w-full"
                  type="range"
                  min={40}
                  max={100}
                  value={priority}
                  onChange={(event) => setPriority(Number(event.target.value))}
                />
              </div>
              <div className="mt-4 grid gap-2 text-xs text-[var(--muted)]">
                <div className="flex items-center justify-between">
                  <span>Banking spotlight</span>
                  <span className="text-emerald-600">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>SSC booster</span>
                  <span className="text-amber-600">Queued</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Auto-reminders</span>
                  <span className="text-slate-500">Off</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotice("Priority settings saved.")}
                className="mt-4 w-full rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900"
              >
                Save Priority
              </button>
            </div>
          </div>
        </div>
      </section>
      <datalist id="subject-options-new">
        {newSubjectOptions.map((subject) => (
          <option key={subject.slug} value={subject.title} />
        ))}
      </datalist>
      <datalist id="subject-options-edit">
        {editSubjectOptions.map((subject) => (
          <option key={subject.slug} value={subject.title} />
        ))}
      </datalist>
    </div>
  );
}
