export type Subject = {
  title: string;
  description: string;
  resources: string[];
  focus: string;
};

export type Routine = {
  title: string;
  detail: string;
};

export type ExamTrack = {
  id: "banking" | "ssc";
  label: string;
  badge: string;
  description: string;
  highlights: string[];
  subjects: Subject[];
  routines: Routine[];
  cta: string;
};

export const examTracks: ExamTrack[] = [
  {
    id: "banking",
    label: "Banking",
    badge: "IBPS • SBI • RBI",
    description:
      "Build exam-ready accuracy with concept-first videos, downloadable PDFs, and a current affairs desk tailored for banking roles.",
    highlights: ["Video-first syllabus", "PDF vault", "Daily CA"],
    subjects: [
      {
        title: "Arithmetic",
        description:
          "Speed-focused practice on simplification, profit & loss, SI/CI, and data interpretation.",
        resources: ["Video lessons", "Formula PDFs", "Timed drills"],
        focus: "Quant fundamentals",
      },
      {
        title: "Reasoning",
        description:
          "Logical patterns, puzzles, syllogisms, and seating arrangements with smart shortcuts.",
        resources: ["Concept videos", "Puzzle PDFs", "Daily quizzes"],
        focus: "Logic mastery",
      },
      {
        title: "General Awareness",
        description:
          "Static GK, banking terminology, and national updates in concise PDF notes.",
        resources: ["Topic PDFs", "Revision sheets", "GK videos"],
        focus: "Static GK",
      },
      {
        title: "Banking & Financial Awareness",
        description:
          "RBI updates, financial markets, and regulatory basics explained in plain language.",
        resources: ["Explainer videos", "Banking PDFs", "Weekly recap"],
        focus: "Banking focus",
      },
      {
        title: "Current Affairs (CA)",
        description:
          "Daily, weekly, and monthly CA packs with banking-relevant highlights.",
        resources: ["Daily capsules", "Monthly PDFs", "Quick facts"],
        focus: "Daily CA",
      },
    ],
    routines: [
      {
        title: "Morning CA Capsule",
        detail: "15-minute videos + PDF notes for quick recall.",
      },
      {
        title: "Evening Revision",
        detail: "Mixed quiz sets from Arithmetic + Reasoning.",
      },
      {
        title: "Weekend Mock",
        detail: "Full-length banking mock with analysis PDF.",
      },
    ],
    cta: "Open Banking Library",
  },
  {
    id: "ssc",
    label: "SSC",
    badge: "CGL • CHSL • MTS",
    description:
      "Cover every SSC section with crisp videos, formula-driven PDFs, and weekly current affairs updates.",
    highlights: ["Exam-style videos", "Downloadable PDFs", "Weekly CA"],
    subjects: [
      {
        title: "Quantitative Aptitude",
        description:
          "Arithmetic, algebra, geometry, and mensuration explained step-by-step.",
        resources: ["Video lessons", "Formula PDFs", "Practice sets"],
        focus: "Core quant",
      },
      {
        title: "General Intelligence & Reasoning",
        description:
          "Series, coding-decoding, and non-verbal reasoning with solved examples.",
        resources: ["Concept videos", "PDF worksheets", "Quick tests"],
        focus: "Reasoning",
      },
      {
        title: "English Language",
        description:
          "Grammar rules, vocabulary builders, and comprehension practice.",
        resources: ["Grammar videos", "Vocabulary PDFs", "Daily tasks"],
        focus: "Language",
      },
      {
        title: "General Awareness",
        description:
          "Static GK, science basics, and history in revision-friendly notes.",
        resources: ["PDF notes", "Topic videos", "Quick facts"],
        focus: "Static GK",
      },
      {
        title: "Current Affairs (CA)",
        description:
          "Weekly CA summaries with SSC-relevant focus areas.",
        resources: ["Weekly PDFs", "Monthly recap", "Flash cards"],
        focus: "Weekly CA",
      },
    ],
    routines: [
      {
        title: "Daily Concept Block",
        detail: "One quant + one reasoning video per day.",
      },
      {
        title: "English Booster",
        detail: "Vocabulary drills + grammar PDF worksheet.",
      },
      {
        title: "Monthly CA Sprint",
        detail: "One consolidated PDF + 30-question quiz.",
      },
    ],
    cta: "Open SSC Library",
  },
];

export const resourceKits = [
  {
    title: "Video Library",
    description:
      "Topic-wise playlists crafted for quick concept clarity and exam-speed problem solving.",
    points: ["Short concept blocks", "Solved examples", "Exam-level drills"],
  },
  {
    title: "PDF Vault",
    description:
      "Downloadable PDFs for formulas, notes, and revision sheets. Keep them offline.",
    points: ["Printable notes", "Formula booklets", "Revision checklists"],
  },
  {
    title: "Current Affairs Hub",
    description:
      "Daily and weekly CA in easy-to-scan formats for Banking and SSC aspirants.",
    points: ["Daily capsules", "Weekly wrap-ups", "Monthly mega PDF"],
  },
];

export const studyFlow = [
  {
    title: "Watch",
    description: "Learn key concepts with short, focused video lessons.",
  },
  {
    title: "Practice",
    description: "Solve questions and download PDFs for offline practice.",
  },
  {
    title: "Revise",
    description: "Track CA and revise with weekly and monthly PDFs.",
  },
];
