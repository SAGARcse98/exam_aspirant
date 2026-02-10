"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import LogoutButton from "./LogoutButton";

type FieldConfig = {
  key: string;
  label: string;
  type?: "text" | "email" | "select" | "date";
  options?: string[];
  placeholder?: string;
};

type CollectionManagerProps = {
  collection: "users" | "exams" | "subjects";
  title: string;
  description: string;
  fields: FieldConfig[];
};

type Entry = Record<string, string | number | boolean | undefined> & {
  id: string;
  updated?: string;
};

const formatValue = (value: Entry[keyof Entry]) => {
  if (value === undefined || value === null) return "";
  return String(value);
};

const buildInitialState = (fields: FieldConfig[]) =>
  fields.reduce<Record<string, string>>((acc, field) => {
    if (field.type === "select" && field.options?.length) {
      acc[field.key] = field.options[0];
    } else {
      acc[field.key] = "";
    }
    return acc;
  }, {});

export default function CollectionManager({
  collection,
  title,
  description,
  fields,
}: CollectionManagerProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, string>>(
    buildInitialState(fields)
  );
  const [newEntry, setNewEntry] = useState<Record<string, string>>(
    buildInitialState(fields)
  );

  const fetchEntries = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/collections?collection=${collection}`
      );
      if (!response.ok) {
        throw new Error("Failed to load collection data.");
      }
      const data = await response.json();
      setEntries(data.items ?? []);
      setSelectedIds([]);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Failed to load collection data."
      );
    } finally {
      setLoading(false);
    }
  }, [collection]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const filteredEntries = useMemo(() => {
    if (!search.trim()) return entries;
    const query = search.toLowerCase();
    return entries.filter((entry) =>
      fields.some((field) =>
        formatValue(entry[field.key]).toLowerCase().includes(query)
      )
    );
  }, [entries, fields, search]);

  const allSelected =
    filteredEntries.length > 0 &&
    filteredEntries.every((entry) => selectedIds.includes(entry.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      const remaining = selectedIds.filter(
        (id) => !filteredEntries.find((entry) => entry.id === id)
      );
      setSelectedIds(remaining);
      return;
    }
    const merged = new Set([
      ...selectedIds,
      ...filteredEntries.map((entry) => entry.id),
    ]);
    setSelectedIds(Array.from(merged));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const patchEntries = async (
    ids: string[],
    updates: Record<string, string>
  ) => {
    setIsBusy(true);
    try {
      const response = await fetch(
        `/api/collections?collection=${collection}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids, updates }),
        }
      );
      if (!response.ok) {
        throw new Error("Failed to update entries.");
      }
      return true;
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to update entries."
      );
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const deleteEntries = async (ids: string[]) => {
    setIsBusy(true);
    try {
      const response = await fetch(
        `/api/collections?collection=${collection}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids }),
        }
      );
      if (!response.ok) {
        throw new Error("Failed to delete entries.");
      }
      return true;
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to delete entries."
      );
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const createEntry = async (payload: Record<string, string>) => {
    setIsBusy(true);
    try {
      const response = await fetch(
        `/api/collections?collection=${collection}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: payload }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create entry.");
      }
      return data.item as Entry;
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to create entry."
      );
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const startEdit = (entry: Entry) => {
    const next = fields.reduce<Record<string, string>>((acc, field) => {
      acc[field.key] = formatValue(entry[field.key]);
      return acc;
    }, {});
    setEditDraft(next);
    setEditingId(entry.id);
  };

  const saveEdit = async (id: string) => {
    const primaryKey = fields[0]?.key;
    if (primaryKey && !editDraft[primaryKey]?.trim()) {
      setNotice(`${fields[0].label} is required.`);
      return;
    }
    const success = await patchEntries([id], editDraft);
    if (!success) return;
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, ...editDraft } : entry
      )
    );
    setEditingId(null);
    setNotice("Changes saved.");
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const bulkDelete = async () => {
    if (!selectedIds.length) {
      setNotice("Select at least one item to delete.");
      return;
    }
    const success = await deleteEntries(selectedIds);
    if (!success) return;
    setEntries((prev) => prev.filter((entry) => !selectedIds.includes(entry.id)));
    setSelectedIds([]);
    setNotice("Selected entries deleted.");
  };

  const addEntry = async () => {
    const primaryKey = fields[0]?.key;
    if (primaryKey && !newEntry[primaryKey]?.trim()) {
      setNotice(`${fields[0].label} is required.`);
      return;
    }
    const created = await createEntry(newEntry);
    if (!created) return;
    setEntries((prev) => [created, ...prev]);
    setNewEntry(buildInitialState(fields));
    setNotice("New entry created.");
  };

  const statusField = fields.find((field) => field.key === "status");

  const cycleStatus = async (entry: Entry) => {
    if (!statusField?.options?.length) return;
    const currentValue = formatValue(entry.status);
    const currentIndex = statusField.options.findIndex(
      (option) => option === currentValue
    );
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + 1) % statusField.options.length;
    const nextStatus = statusField.options[nextIndex];
    const success = await patchEntries([entry.id], { status: nextStatus });
    if (!success) return;
    setEntries((prev) =>
      prev.map((item) =>
        item.id === entry.id ? { ...item, status: nextStatus } : item
      )
    );
  };

  return (
    <div className="min-h-screen bg-transparent px-6 pb-16 pt-10">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Admin Collection
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--foreground)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
          <a
            href="/admin"
            className="rounded-full border border-slate-300 px-4 py-2 text-slate-600"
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
        {notice ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {notice}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2">
                <span className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                  Search
                </span>
                <input
                  className="w-full bg-transparent text-sm text-[var(--foreground)] outline-none"
                  placeholder="Search entries..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <button
                className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-600"
                type="button"
                onClick={bulkDelete}
                disabled={isBusy}
              >
                Delete Selected
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-3xl border border-[var(--line)]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--surface-soft)] text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                  <tr>
                    <th className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    {fields.map((field) => (
                      <th key={field.key} className="px-4 py-3">
                        {field.label}
                      </th>
                    ))}
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={fields.length + 3}
                        className="px-4 py-6 text-sm text-[var(--muted)]"
                      >
                        Loading entries...
                      </td>
                    </tr>
                  ) : filteredEntries.length === 0 ? (
                    <tr>
                      <td
                        colSpan={fields.length + 3}
                        className="px-4 py-6 text-sm text-[var(--muted)]"
                      >
                        No entries found.
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map((entry) => (
                      <tr
                        key={entry.id}
                        className="border-b border-[var(--line)] last:border-b-0"
                      >
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(entry.id)}
                            onChange={() => toggleSelect(entry.id)}
                            disabled={isBusy}
                          />
                        </td>
                        {fields.map((field) => (
                          <td key={field.key} className="px-4 py-4">
                            {editingId === entry.id ? (
                              field.type === "select" ? (
                                <select
                                  className="w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
                                  value={editDraft[field.key]}
                                  onChange={(event) =>
                                    setEditDraft((prev) => ({
                                      ...prev,
                                      [field.key]: event.target.value,
                                    }))
                                  }
                                >
                                  {field.options?.map((option) => (
                                    <option key={option} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  className="w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
                                  type={field.type ?? "text"}
                                  value={editDraft[field.key]}
                                  onChange={(event) =>
                                    setEditDraft((prev) => ({
                                      ...prev,
                                      [field.key]: event.target.value,
                                    }))
                                  }
                                />
                              )
                            ) : field.key === "status" && statusField ? (
                              <button
                                type="button"
                                onClick={() => cycleStatus(entry)}
                                disabled={isBusy}
                                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600"
                              >
                                {formatValue(entry[field.key])}
                              </button>
                            ) : (
                              <span className="text-sm text-[var(--foreground)]">
                                {formatValue(entry[field.key])}
                              </span>
                            )}
                          </td>
                        ))}
                        <td className="px-4 py-4 text-xs text-[var(--muted)]">
                          {formatValue(entry.updated)}
                        </td>
                        <td className="px-4 py-4">
                          {editingId === entry.id ? (
                            <div className="flex flex-wrap gap-2 text-xs">
                              <button
                                type="button"
                                onClick={() => saveEdit(entry.id)}
                                disabled={isBusy}
                                className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 font-semibold text-emerald-700"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                disabled={isBusy}
                                className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-500"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEdit(entry)}
                              disabled={isBusy}
                              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-500"
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
            <h3 className="text-lg font-semibold text-[var(--foreground)]">
              Create New Entry
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Add a new item to the {collection} collection.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {fields.map((field) => (
                <div key={field.key}>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                    {field.label}
                  </label>
                  {field.type === "select" ? (
                    <select
                      className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
                      value={newEntry[field.key]}
                      onChange={(event) =>
                        setNewEntry((prev) => ({
                          ...prev,
                          [field.key]: event.target.value,
                        }))
                      }
                    >
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-2 text-sm"
                      type={field.type ?? "text"}
                      placeholder={field.placeholder}
                      value={newEntry[field.key]}
                      onChange={(event) =>
                        setNewEntry((prev) => ({
                          ...prev,
                          [field.key]: event.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addEntry}
                disabled={isBusy}
                className="mt-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
              >
                Create Entry
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
