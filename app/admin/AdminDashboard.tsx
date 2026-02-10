"use client";

import { useMemo, useState } from "react";
import type {
  Cohort,
  ResourceItem,
  ResourceType,
  ScheduleSlot,
  Status,
  Track,
} from "./lib/admin-data";
import LogoutButton from "./components/LogoutButton";
import {
  initialCohorts,
  initialResources,
  initialSchedule,
} from "./lib/admin-data";

type TabKey = "content" | "schedule" | "cohorts";

const trackOptions: Array<Track | "All"> = ["All", "Banking", "SSC"];
const typeOptions: Array<ResourceType | "All"> = ["All", "Video", "PDF", "CA"];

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

const formatCount = (value: number) => value.toLocaleString("en-US");

const scheduleTimes = ["7:00 AM", "9:00 AM", "12:00 PM", "6:00 PM", "8:00 PM"];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>("content");
  const [resources, setResources] = useState<ResourceItem[]>(initialResources);
  const [schedule, setSchedule] = useState<ScheduleSlot[]>(initialSchedule);
  const [cohorts, setCohorts] = useState<Cohort[]>(initialCohorts);
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState<Track | "All">("All");
  const [typeFilter, setTypeFilter] = useState<ResourceType | "All">("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [newResource, setNewResource] = useState({
    title: "",
    track: "Banking" as Track,
    type: "Video" as ResourceType,
    status: "Draft" as Status,
    duration: "15 min",
  });
  const [bankingIntensity, setBankingIntensity] = useState(72);
  const [sscIntensity, setSscIntensity] = useState(64);

  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      const matchesSearch =
        search.trim().length === 0 ||
        item.title.toLowerCase().includes(search.toLowerCase());
      const matchesTrack = trackFilter === "All" || item.track === trackFilter;
      const matchesType = typeFilter === "All" || item.type === typeFilter;
      return matchesSearch && matchesTrack && matchesType;
    });
  }, [resources, search, trackFilter, typeFilter]);

  const stats = useMemo(() => {
    const published = resources.filter((item) => item.status === "Published");
    const scheduled = resources.filter((item) => item.status === "Scheduled");
    const downloads = resources.reduce((sum, item) => sum + item.downloads, 0);
    return {
      total: resources.length,
      published: published.length,
      scheduled: scheduled.length,
      downloads,
    };
  }, [resources]);

  const allSelected =
    filteredResources.length > 0 &&
    filteredResources.every((item) => selectedIds.includes(item.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      const remaining = selectedIds.filter(
        (id) => !filteredResources.find((item) => item.id === id)
      );
      setSelectedIds(remaining);
      return;
    }
    const merged = new Set([...selectedIds, ...filteredResources.map((i) => i.id)]);
    setSelectedIds(Array.from(merged));
  };

  const cycleStatus = (status: Status): Status => {
    if (status === "Draft") return "Published";
    if (status === "Published") return "Scheduled";
    return "Draft";
  };

  const toggleStatus = (id: string) => {
    setResources((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: cycleStatus(item.status) } : item
      )
    );
  };

  const bulkPublish = () => {
    if (selectedIds.length === 0) {
      setNotice("Select at least one resource to publish.");
      return;
    }
    setResources((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, status: "Published" } : item
      )
    );
    setNotice("Selected resources published.");
  };

  const bulkArchive = () => {
    if (selectedIds.length === 0) {
      setNotice("Select at least one resource to archive.");
      return;
    }
    setResources((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, status: "Draft" } : item
      )
    );
    setNotice("Selected resources moved to drafts.");
  };

  const bulkDelete = () => {
    if (selectedIds.length === 0) {
      setNotice("Select at least one resource to delete.");
      return;
    }
    setResources((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]);
    setNotice("Selected resources deleted.");
  };

  const addResource = () => {
    if (!newResource.title.trim()) {
      setNotice("Add a title before creating a new resource.");
      return;
    }
    const item: ResourceItem = {
      id: `new-${Date.now()}`,
      title: newResource.title.trim(),
      track: newResource.track,
      type: newResource.type,
      status: newResource.status,
      updated: "Feb 10, 2026",
      downloads: 0,
      duration: newResource.type === "Video" ? newResource.duration : undefined,
    };
    setResources((prev) => [item, ...prev]);
    setNewResource({ ...newResource, title: "" });
    setNotice("New resource added.");
  };

  const updateSchedule = (id: string, changes: Partial<ScheduleSlot>) => {
    setSchedule((prev) =>
      prev.map((slot) => (slot.id === id ? { ...slot, ...changes } : slot))
    );
  };

  const updateCohort = (id: string, changes: Partial<Cohort>) => {
    setCohorts((prev) =>
      prev.map((cohort) => (cohort.id === id ? { ...cohort, ...changes } : cohort))
    );
  };

  const sendAnnouncement = () => {
    if (!announcement.trim()) {
      setNotice("Write an announcement before sending.");
      return;
    }
    setNotice("Announcement queued for delivery.");
    setAnnouncement("");
  };

  return (
    <div className="min-h-screen bg-transparent px-6 pb-16 pt-10">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Admin Panel
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
            Govt Exam Prep Hub Dashboard
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage Banking and SSC resources, schedules, and aspirant cohorts in
            one workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/resources"
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600"
          >
            Resources
          </a>
          <a
            href="/admin/users"
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600"
          >
            Users
          </a>
          <a
            href="/admin/exams"
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600"
          >
            Exams
          </a>
          <a
            href="/admin/subjects"
            className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600"
          >
            Subjects
          </a>
          <a
            href="/"
            className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
          >
            View Site
          </a>
          <button
            className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white"
            type="button"
            onClick={() => setNotice("Sync started. Data is up to date.")}
          >
            Sync Updates
          </button>
          <LogoutButton className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500" />
        </div>
      </header>

      <section className="mx-auto mt-10 grid max-w-6xl gap-4 md:grid-cols-4">
        <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Total Resources
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
            {formatCount(stats.total)}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">Across all tracks</p>
        </div>
        <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Published
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
            {formatCount(stats.published)}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">Live for students</p>
        </div>
        <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Scheduled
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
            {formatCount(stats.scheduled)}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">In the queue</p>
        </div>
        <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-5">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            PDF Downloads
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
            {formatCount(stats.downloads)}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">Across tracks</p>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-6xl">
        <div className="flex flex-wrap gap-3 rounded-3xl border border-[var(--line)] bg-white/80 p-2">
          {[
            { id: "content", label: "Content" },
            { id: "schedule", label: "Schedule" },
            { id: "cohorts", label: "Cohorts" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as TabKey)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white"
                  : "text-[var(--muted)] hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-3 pr-4 text-xs text-[var(--muted)]">
            <span>Live updates</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
        </div>

        {notice ? (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {notice}
          </div>
        ) : null}

        {activeTab === "content" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2">
                  <span className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                    Search
                  </span>
                  <input
                    className="w-full bg-transparent text-sm text-[var(--foreground)] outline-none"
                    placeholder="Search videos, PDFs, CA..."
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
                  value={typeFilter}
                  onChange={(event) =>
                    setTypeFilter(event.target.value as ResourceType | "All")
                  }
                >
                  {typeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option === "All" ? "All Types" : option}
                    </option>
                  ))}
                </select>
                <button
                  className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
                  type="button"
                  onClick={bulkPublish}
                >
                  Publish
                </button>
                <button
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600"
                  type="button"
                  onClick={bulkArchive}
                >
                  Move to Draft
                </button>
                <button
                  className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-600"
                  type="button"
                  onClick={bulkDelete}
                >
                  Delete
                </button>
              </div>

              <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--line)]">
                <div className="grid grid-cols-[0.2fr_1.4fr_0.6fr_0.5fr_0.4fr_0.4fr] gap-2 border-b border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                  <div>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                  </div>
                  <div>Resource</div>
                  <div>Track</div>
                  <div>Status</div>
                  <div>Updated</div>
                  <div>Downloads</div>
                </div>
                {filteredResources.length === 0 ? (
                  <div className="px-6 py-10 text-sm text-[var(--muted)]">
                    No resources match this filter.
                  </div>
                ) : (
                  filteredResources.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[0.2fr_1.4fr_0.6fr_0.5fr_0.4fr_0.4fr] items-center gap-2 border-b border-[var(--line)] px-4 py-4 text-sm last:border-b-0"
                    >
                      <div>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleSelect(item.id)}
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {item.type}
                          {item.duration ? ` • ${item.duration}` : ""}
                        </p>
                      </div>
                      <div>
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${trackStyle(
                            item.track
                          )}`}
                        >
                          {item.track}
                        </span>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => toggleStatus(item.id)}
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold transition hover:-translate-y-0.5 ${statusStyle(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </button>
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {item.updated}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {formatCount(item.downloads)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  Add New Resource
                </h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Upload a new video, PDF, or CA bundle for aspirants.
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
                      value={newResource.type}
                      onChange={(event) =>
                        setNewResource({
                          ...newResource,
                          type: event.target.value as ResourceType,
                        })
                      }
                    >
                      <option value="Video">Video</option>
                      <option value="PDF">PDF</option>
                      <option value="CA">CA</option>
                    </select>
                  </div>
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
                  <input
                    className="rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
                    placeholder="Video duration (optional)"
                    value={newResource.duration}
                    onChange={(event) =>
                      setNewResource({
                        ...newResource,
                        duration: event.target.value,
                      })
                    }
                  />
                  <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface-soft)] px-4 py-6 text-sm text-[var(--muted)]">
                    Drop files here or click to upload.
                    <input className="mt-3 w-full text-xs" type="file" />
                  </div>
                  <button
                    className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                    type="button"
                    onClick={addResource}
                  >
                    Create Resource
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  Quick Actions
                </h3>
                <div className="mt-4 grid gap-3">
                  {[
                    "Generate CA PDF for today",
                    "Schedule weekly mocks",
                    "Notify banking learners",
                  ].map((action) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => setNotice(`${action} started.`)}
                      className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3 text-left text-sm font-semibold text-[var(--foreground)] transition hover:-translate-y-0.5 hover:bg-white"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "schedule" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">
                    Weekly Content Planner
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Toggle active slots and adjust release times.
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-full border border-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-900 transition hover:bg-slate-900 hover:text-white"
                  onClick={() => setNotice("Weekly plan saved.")}
                >
                  Save Plan
                </button>
              </div>
              <div className="mt-6 grid gap-3">
                {schedule.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--foreground)]">
                        {slot.day} • {slot.track}
                      </p>
                      <p className="text-xs text-[var(--muted)]">{slot.focus}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs"
                        value={slot.time}
                        onChange={(event) =>
                          updateSchedule(slot.id, { time: event.target.value })
                        }
                      >
                        {scheduleTimes.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateSchedule(slot.id, { active: !slot.active })
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          slot.active
                            ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {slot.active ? "Active" : "Paused"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  Track Intensity
                </h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Adjust weekly intensity for each exam track.
                </p>
                <div className="mt-5 flex flex-col gap-4">
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[var(--foreground)]">
                        Banking
                      </span>
                      <span className="text-[var(--muted)]">
                        {bankingIntensity}%
                      </span>
                    </div>
                    <input
                      className="mt-2 w-full"
                      type="range"
                      min={40}
                      max={100}
                      value={bankingIntensity}
                      onChange={(event) =>
                        setBankingIntensity(Number(event.target.value))
                      }
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[var(--foreground)]">
                        SSC
                      </span>
                      <span className="text-[var(--muted)]">
                        {sscIntensity}%
                      </span>
                    </div>
                    <input
                      className="mt-2 w-full"
                      type="range"
                      min={40}
                      max={100}
                      value={sscIntensity}
                      onChange={(event) =>
                        setSscIntensity(Number(event.target.value))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  CA Sync Status
                </h3>
                <div className="mt-4 space-y-3 text-sm text-[var(--muted)]">
                  <div className="flex items-center justify-between">
                    <span>Daily CA Capsules</span>
                    <span className="text-emerald-600">Synced</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Weekly Wraps</span>
                    <span className="text-amber-600">Pending</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Monthly Mega PDFs</span>
                    <span className="text-slate-500">Drafting</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNotice("CA sync queued for review.")}
                  className="mt-5 w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Queue CA Sync
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "cohorts" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                Learner Cohorts
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Toggle access, track progress, and keep batches aligned.
              </p>
              <div className="mt-6 grid gap-4">
                {cohorts.map((cohort) => (
                  <div
                    key={cohort.id}
                    className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-base font-semibold text-[var(--foreground)]">
                          {cohort.name}
                        </h4>
                        <p className="text-xs text-[var(--muted)]">
                          {cohort.members} students • Last active {cohort.lastActive}
                        </p>
                      </div>
                      <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                        {cohort.progress}% complete
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full rounded-full bg-white">
                      <div
                        className="h-2 rounded-full bg-emerald-500"
                        style={{ width: `${cohort.progress}%` }}
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          updateCohort(cohort.id, {
                            bankingAccess: !cohort.bankingAccess,
                          })
                        }
                        className={`rounded-full border px-3 py-1 font-semibold ${
                          cohort.bankingAccess
                            ? "border-teal-200 bg-teal-100 text-teal-700"
                            : "border-slate-200 bg-white text-slate-500"
                        }`}
                      >
                        Banking Access
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCohort(cohort.id, {
                            sscAccess: !cohort.sscAccess,
                          })
                        }
                        className={`rounded-full border px-3 py-1 font-semibold ${
                          cohort.sscAccess
                            ? "border-blue-200 bg-blue-100 text-blue-700"
                            : "border-slate-200 bg-white text-slate-500"
                        }`}
                      >
                        SSC Access
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCohort(cohort.id, {
                            progress: Math.min(cohort.progress + 4, 100),
                          })
                        }
                        className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-600"
                      >
                        Boost Progress
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  Announcement Center
                </h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Send updates to all Banking and SSC cohorts.
                </p>
                <textarea
                  className="mt-4 h-28 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm"
                  placeholder="Type a quick update for aspirants..."
                  value={announcement}
                  onChange={(event) => setAnnouncement(event.target.value)}
                />
                <button
                  type="button"
                  className="mt-4 w-full rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                  onClick={sendAnnouncement}
                >
                  Send Announcement
                </button>
              </div>

              <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  Support Tickets
                </h3>
                <div className="mt-4 space-y-3 text-sm text-[var(--muted)]">
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3">
                    PDF download fails for SSC batch 3.
                  </div>
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3">
                    Request for more mock tests in Banking.
                  </div>
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3">
                    CA notifications delayed yesterday.
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-4 w-full rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900"
                  onClick={() => setNotice("Support inbox opened.")}
                >
                  Open Support Inbox
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
