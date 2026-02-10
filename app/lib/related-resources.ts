import { getDb } from "./mongodb";

const collectionMap = {
  videos: "videos",
  pdfs: "pdfs",
  current_affairs: "current_affairs",
} as const;

export type RelatedResource = {
  id: string;
  title: string;
  track?: string;
  meta?: string;
  updated?: string;
  updatedAt?: Date;
  featured?: boolean;
  fileUrl?: string | null;
};

const stopwords = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "into",
  "this",
  "that",
  "your",
  "you",
  "are",
  "but",
  "not",
  "all",
  "any",
  "can",
  "has",
  "have",
  "had",
  "was",
  "were",
  "will",
  "shall",
  "banking",
  "ssc",
  "exam",
  "tests",
  "test",
  "prep",
  "preparation",
  "paper",
  "practice",
]);

const extractKeywords = (text: string) => {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopwords.has(token));
  return Array.from(new Set(tokens)).slice(0, 6);
};

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildRegex = (keywords: string[]) => {
  if (!keywords.length) return null;
  const pattern = keywords.map(escapeRegex).join("|");
  return new RegExp(pattern, "i");
};

type RelatedResourceResult = Record<
  keyof typeof collectionMap,
  RelatedResource[]
>;

export async function getRelatedResources({
  track,
  seedText,
  limitPerType = 4,
}: {
  track?: string;
  seedText: string;
  limitPerType?: number;
}): Promise<RelatedResourceResult> {
  const keywords = extractKeywords(seedText);
  const regex = buildRegex(keywords);
  const baseQuery: Record<string, any> = { status: "Published" };

  if (track === "Banking" || track === "SSC") {
    baseQuery.track = track;
  }

  if (regex) {
    baseQuery.$or = [{ title: { $regex: regex } }, { meta: { $regex: regex } }];
  }

  const db = await getDb();
  const entries = await Promise.all(
    (Object.keys(collectionMap) as Array<keyof typeof collectionMap>).map(
      async (type) => {
        const collection = collectionMap[type];
        const docs = await db
          .collection(collection)
          .find(baseQuery)
          .sort({ featured: -1, updatedAt: -1 })
          .limit(limitPerType)
          .toArray();
        const mapped = docs.map((doc) => {
          const { _id, ...rest } = doc as Record<string, any>;
          return {
            id: _id.toString(),
            ...rest,
          } as RelatedResource;
        });
        return [type, mapped] as const;
      }
    )
  );

  return entries.reduce(
    (acc, [type, list]) => {
      acc[type] = list;
      return acc;
    },
    {
      videos: [],
      pdfs: [],
      current_affairs: [],
    } as RelatedResourceResult
  );
}
