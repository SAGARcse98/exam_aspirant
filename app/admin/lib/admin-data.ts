export type Track = "Banking" | "SSC";
export type ResourceType = "Video" | "PDF" | "CA";
export type Status = "Published" | "Draft" | "Scheduled";

export type ResourceItem = {
  id: string;
  title: string;
  track: Track;
  type: ResourceType;
  status: Status;
  updated: string;
  downloads: number;
  duration?: string;
};

export type ScheduleSlot = {
  id: string;
  day: string;
  track: Track;
  focus: string;
  time: string;
  active: boolean;
};

export type Cohort = {
  id: string;
  name: string;
  members: number;
  progress: number;
  bankingAccess: boolean;
  sscAccess: boolean;
  lastActive: string;
};

export const initialResources: ResourceItem[] = [
  {
    id: "bk-01",
    title: "Arithmetic: Simplification Mastery",
    track: "Banking",
    type: "Video",
    status: "Published",
    updated: "Feb 10, 2026",
    downloads: 1240,
    duration: "18 min",
  },
  {
    id: "bk-02",
    title: "Reasoning Puzzle Pack",
    track: "Banking",
    type: "PDF",
    status: "Published",
    updated: "Feb 08, 2026",
    downloads: 980,
  },
  {
    id: "bk-03",
    title: "Banking Current Affairs Capsule",
    track: "Banking",
    type: "CA",
    status: "Scheduled",
    updated: "Feb 11, 2026",
    downloads: 0,
  },
  {
    id: "ssc-01",
    title: "SSC Mensuration Formula Sheet",
    track: "SSC",
    type: "PDF",
    status: "Published",
    updated: "Feb 06, 2026",
    downloads: 1460,
  },
  {
    id: "ssc-02",
    title: "English Cloze Test Sprint",
    track: "SSC",
    type: "Video",
    status: "Draft",
    updated: "Feb 09, 2026",
    downloads: 0,
    duration: "24 min",
  },
  {
    id: "ssc-03",
    title: "Weekly SSC CA Wrap",
    track: "SSC",
    type: "CA",
    status: "Published",
    updated: "Feb 07, 2026",
    downloads: 860,
  },
];

export const initialSchedule: ScheduleSlot[] = [
  {
    id: "mon-bk",
    day: "Monday",
    track: "Banking",
    focus: "Reasoning puzzle set",
    time: "7:00 AM",
    active: true,
  },
  {
    id: "tue-ssc",
    day: "Tuesday",
    track: "SSC",
    focus: "Quant DI practice",
    time: "6:00 PM",
    active: true,
  },
  {
    id: "wed-bk",
    day: "Wednesday",
    track: "Banking",
    focus: "GA + Banking updates",
    time: "12:00 PM",
    active: true,
  },
  {
    id: "thu-ssc",
    day: "Thursday",
    track: "SSC",
    focus: "English grammar sprint",
    time: "7:00 AM",
    active: false,
  },
  {
    id: "fri-bk",
    day: "Friday",
    track: "Banking",
    focus: "Mock analysis PDF",
    time: "6:00 PM",
    active: true,
  },
  {
    id: "sat-ssc",
    day: "Saturday",
    track: "SSC",
    focus: "Weekly CA wrap",
    time: "9:00 AM",
    active: true,
  },
];

export const initialCohorts: Cohort[] = [
  {
    id: "cohort-north",
    name: "North Zone Aspirants",
    members: 620,
    progress: 72,
    bankingAccess: true,
    sscAccess: true,
    lastActive: "2 hours ago",
  },
  {
    id: "cohort-weekenders",
    name: "Weekend Warriors",
    members: 410,
    progress: 58,
    bankingAccess: true,
    sscAccess: false,
    lastActive: "1 day ago",
  },
  {
    id: "cohort-ssc-focus",
    name: "SSC Focus Batch",
    members: 530,
    progress: 64,
    bankingAccess: false,
    sscAccess: true,
    lastActive: "3 hours ago",
  },
];
