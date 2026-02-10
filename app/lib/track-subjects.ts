export type TrackName = "Banking" | "SSC";

export type TrackSubject = {
  title: string;
  slug: string;
  description: string;
};

export const trackSubjects: Record<TrackName, TrackSubject[]> = {
  Banking: [
    {
      title: "Arithmetic",
      slug: "arithmetic",
      description: "Simplification, DI, profit & loss, SI/CI, and speed maths.",
    },
    {
      title: "Reasoning",
      slug: "reasoning",
      description: "Puzzles, seating, syllogisms, and logic patterns.",
    },
    {
      title: "General Awareness",
      slug: "general-awareness",
      description: "Static GK, banking terms, and national updates.",
    },
    {
      title: "Banking & Financial Awareness",
      slug: "banking-awareness",
      description: "RBI updates, markets, and financial basics.",
    },
    {
      title: "Current Affairs (CA)",
      slug: "current-affairs",
      description: "Daily, weekly, and monthly CA capsules.",
    },
  ],
  SSC: [
    {
      title: "Quantitative Aptitude",
      slug: "quantitative-aptitude",
      description: "Arithmetic, algebra, geometry, and mensuration.",
    },
    {
      title: "General Intelligence & Reasoning",
      slug: "general-intelligence-reasoning",
      description: "Series, coding-decoding, and non-verbal reasoning.",
    },
    {
      title: "English Language",
      slug: "english-language",
      description: "Grammar, vocabulary, and comprehension drills.",
    },
    {
      title: "General Awareness",
      slug: "general-awareness",
      description: "History, science, polity, and static GK.",
    },
    {
      title: "Current Affairs (CA)",
      slug: "current-affairs",
      description: "Weekly and monthly CA summaries.",
    },
  ],
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

export const getSubjectBySlug = (track: TrackName, slug: string) =>
  trackSubjects[track].find((subject) => subject.slug === slug) || null;

export const getSubjectSlug = (track: TrackName, title: string) => {
  const normalized = normalize(title);
  const subject = trackSubjects[track].find(
    (item) => normalize(item.title) === normalized
  );
  return subject?.slug ?? normalized;
};
