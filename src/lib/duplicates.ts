export interface DuplicateCandidate {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  buildingId: string;
  buildingName?: string;
  categoryId: string;
  categoryName?: string;
  floor?: string | null;
  locationDetail?: string | null;
  status: string;
  supporterCount: number;
  createdAt: string | Date;
}

export interface DuplicateInput {
  title: string;
  description: string;
  buildingId?: string;
  categoryId?: string;
  locationDetail?: string;
  floor?: string;
}

export interface DuplicateMatch extends DuplicateCandidate {
  similarityScore: number; // 0..100
  matchReasons: string[];
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "this", "that", "from", "have", "has", "not",
  "are", "was", "were", "but", "near", "room", "block", "floor", "very", "please",
  "issue", "problem", "broken", "working", "needs", "need", "help", "can", "you",
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !STOP_WORDS.has(t))
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function findDuplicateIssues(
  input: DuplicateInput,
  candidates: DuplicateCandidate[],
  threshold = 30
): DuplicateMatch[] {
  const inputTitleTokens = tokenize(input.title || "");
  const inputBodyTokens = tokenize(`${input.title || ""} ${input.description || ""}`);
  const inputLoc = (input.locationDetail || "").trim().toLowerCase();
  const inputFloor = (input.floor || "").trim().toLowerCase();

  const matches: DuplicateMatch[] = [];

  for (const candidate of candidates) {
    if (candidate.status === "RESOLVED") continue;

    let score = 0;
    const matchReasons: string[] = [];

    if (input.buildingId && candidate.buildingId === input.buildingId) {
      score += 22;
      matchReasons.push("Same building");
    }

    if (input.categoryId && candidate.categoryId === input.categoryId) {
      score += 18;
      matchReasons.push("Same category");
    }

    const candFloor = (candidate.floor || "").trim().toLowerCase();
    const candLoc = (candidate.locationDetail || "").trim().toLowerCase();

    if (inputFloor && candFloor && inputFloor === candFloor) {
      score += 10;
      matchReasons.push("Same floor");
    }

    if (inputLoc && candLoc && (candLoc.includes(inputLoc) || inputLoc.includes(candLoc))) {
      score += 15;
      matchReasons.push("Matching location");
    }

    const titleSim = jaccardSimilarity(inputTitleTokens, tokenize(candidate.title));
    if (titleSim > 0) {
      score += titleSim * 35;
      if (titleSim >= 0.25) {
        matchReasons.push("Similar title");
      }
    }

    const bodySim = jaccardSimilarity(
      inputBodyTokens,
      tokenize(`${candidate.title} ${candidate.description}`)
    );
    if (bodySim > 0) {
      score += bodySim * 25;
      if (bodySim >= 0.2) {
        matchReasons.push("Similar description");
      }
    }

    const bounded = Math.min(100, Math.round(score));
    if (bounded >= threshold && matchReasons.length > 0) {
      matches.push({
        ...candidate,
        similarityScore: bounded,
        matchReasons,
      });
    }
  }

  return matches.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 5);
}
