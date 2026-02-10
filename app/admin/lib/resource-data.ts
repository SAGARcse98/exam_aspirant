import type { Status, Track } from "./admin-data";

export type ResourceEntry = {
  id: string;
  title: string;
  subject?: string;
  track: Track;
  status: Status;
  updated: string;
  metric: number;
  meta: string;
  featured: boolean;
  fileUrl?: string | null;
};

export const videoResources: ResourceEntry[] = [
  {
    id: "vid-01",
    title: "Arithmetic Speed Drill",
    subject: "Arithmetic",
    track: "Banking",
    status: "Published",
    updated: "Feb 10, 2026",
    metric: 3480,
    meta: "22 min",
    featured: true,
  },
  {
    id: "vid-02",
    title: "SSC Mensuration Sprint",
    subject: "Quantitative Aptitude",
    track: "SSC",
    status: "Published",
    updated: "Feb 08, 2026",
    metric: 2890,
    meta: "18 min",
    featured: false,
  },
  {
    id: "vid-03",
    title: "Banking Reasoning Puzzle Lab",
    subject: "Reasoning",
    track: "Banking",
    status: "Draft",
    updated: "Feb 09, 2026",
    metric: 0,
    meta: "26 min",
    featured: false,
  },
  {
    id: "vid-04",
    title: "SSC English Error Spotting",
    subject: "English Language",
    track: "SSC",
    status: "Scheduled",
    updated: "Feb 11, 2026",
    metric: 0,
    meta: "20 min",
    featured: false,
  },
];

export const pdfResources: ResourceEntry[] = [
  {
    id: "pdf-01",
    title: "Banking Formula Vault",
    subject: "Arithmetic",
    track: "Banking",
    status: "Published",
    updated: "Feb 07, 2026",
    metric: 4120,
    meta: "48 pages",
    featured: true,
  },
  {
    id: "pdf-02",
    title: "SSC Grammar Revision Pack",
    subject: "English Language",
    track: "SSC",
    status: "Published",
    updated: "Feb 06, 2026",
    metric: 2760,
    meta: "36 pages",
    featured: false,
  },
  {
    id: "pdf-03",
    title: "Reasoning Puzzle Set",
    subject: "Reasoning",
    track: "Banking",
    status: "Draft",
    updated: "Feb 09, 2026",
    metric: 0,
    meta: "28 pages",
    featured: false,
  },
  {
    id: "pdf-04",
    title: "SSC Quant Mega Sheet",
    subject: "Quantitative Aptitude",
    track: "SSC",
    status: "Scheduled",
    updated: "Feb 12, 2026",
    metric: 0,
    meta: "52 pages",
    featured: false,
  },
];

export const caResources: ResourceEntry[] = [
  {
    id: "ca-01",
    title: "Daily Banking CA Capsule",
    subject: "Current Affairs (CA)",
    track: "Banking",
    status: "Published",
    updated: "Feb 10, 2026",
    metric: 1980,
    meta: "Daily",
    featured: true,
  },
  {
    id: "ca-02",
    title: "Weekly SSC CA Wrap",
    subject: "Current Affairs (CA)",
    track: "SSC",
    status: "Published",
    updated: "Feb 09, 2026",
    metric: 1730,
    meta: "Weekly",
    featured: false,
  },
  {
    id: "ca-03",
    title: "Monthly Banking CA Mega",
    subject: "Current Affairs (CA)",
    track: "Banking",
    status: "Scheduled",
    updated: "Feb 15, 2026",
    metric: 0,
    meta: "Monthly",
    featured: false,
  },
  {
    id: "ca-04",
    title: "SSC Static GK + CA Mix",
    subject: "General Awareness",
    track: "SSC",
    status: "Draft",
    updated: "Feb 08, 2026",
    metric: 0,
    meta: "Weekly",
    featured: false,
  },
];
