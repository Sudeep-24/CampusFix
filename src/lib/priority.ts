export type PriorityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type UrgencyLevel = "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";

export interface PriorityInput {
  urgency: UrgencyLevel;
  categorySlug: string;
  categoryImpactWeight?: number; // 1..5
  supporterCount: number;
  hoursUnresolved: number;
  buildingType?: string; // Academic, Hostel, Utility, Admin, Library, Sports
  isImmediateDanger?: boolean;
  reopenedCount?: number;
}

export interface PriorityResult {
  level: PriorityLevel;
  score: number; // 0..100
  reasons: string[];
}

const URGENCY_SCORES: Record<UrgencyLevel, number> = {
  LOW: 10,
  MEDIUM: 25,
  HIGH: 42,
  EMERGENCY: 60,
};

const CATEGORY_DEFAULT_WEIGHTS: Record<string, number> = {
  electrical: 5,
  "water-and-plumbing": 4,
  accessibility: 5,
  "internet-and-wifi": 3,
  "hostel-maintenance": 3,
  transport: 3,
  "classroom-equipment": 2,
  cleanliness: 2,
  furniture: 1,
  other: 1,
};

const HIGH_IMPACT_BUILDINGS = new Set([
  "Academic",
  "Library",
  "Utility",
  "Hostel",
  "Medical",
]);

export function calculatePriority(input: PriorityInput): PriorityResult {
  const reasons: string[] = [];
  let score = 0;

  // 1. Urgency factor
  const urgencyScore = URGENCY_SCORES[input.urgency] ?? 20;
  score += urgencyScore;
  if (input.urgency === "EMERGENCY") {
    reasons.push("Marked as emergency urgency by reporter");
  } else if (input.urgency === "HIGH") {
    reasons.push("High urgency reported");
  } else if (input.urgency === "MEDIUM") {
    reasons.push("Standard medium urgency");
  } else {
    reasons.push("Low urgency impact");
  }

  // 2. Category operational impact
  const weight =
    input.categoryImpactWeight ??
    CATEGORY_DEFAULT_WEIGHTS[input.categorySlug] ??
    2;
  const categoryScore = Math.min(20, weight * 4);
  score += categoryScore;
  if (weight >= 4) {
    reasons.push("Critical utility/safety category impact");
  } else if (weight >= 3) {
    reasons.push("Moderate campus service impact");
  }

  // 3. Supporter count
  if (input.supporterCount >= 20) {
    score += 18;
    reasons.push(`${input.supporterCount} students/staff affected (widespread)`);
  } else if (input.supporterCount >= 10) {
    score += 12;
    reasons.push(`${input.supporterCount} supporters confirming this issue`);
  } else if (input.supporterCount >= 5) {
    score += 7;
    reasons.push(`${input.supporterCount} supporters reported same problem`);
  } else if (input.supporterCount >= 2) {
    score += 3;
    reasons.push(`${input.supporterCount} supporters`);
  }

  // 4. Time unresolved
  if (input.hoursUnresolved >= 72) {
    score += 16;
    reasons.push("Unresolved for over 72 hours");
  } else if (input.hoursUnresolved >= 36) {
    score += 10;
    reasons.push("Unresolved for over 36 hours");
  } else if (input.hoursUnresolved >= 12) {
    score += 5;
    reasons.push("Pending for over 12 hours");
  }

  // 5. Operational / building impact
  if (input.buildingType && HIGH_IMPACT_BUILDINGS.has(input.buildingType)) {
    score += 6;
    reasons.push(`Located in high-traffic ${input.buildingType.toLowerCase()} zone`);
  }

  if (input.isImmediateDanger) {
    score = Math.max(score + 20, 88);
    reasons.unshift("Immediate safety hazard flagged");
  }

  if (input.reopenedCount && input.reopenedCount > 0) {
    score += Math.min(10, input.reopenedCount * 5);
    reasons.push(`Reopened ${input.reopenedCount} time(s) after prior resolution`);
  }

  const bounded = Math.max(0, Math.min(100, Math.round(score)));
  let level: PriorityLevel = "LOW";
  if (bounded >= 80 || input.isImmediateDanger || input.urgency === "EMERGENCY") {
    level = "CRITICAL";
  } else if (bounded >= 60) {
    level = "HIGH";
  } else if (bounded >= 35) {
    level = "MEDIUM";
  }

  return { level, score: bounded, reasons };
}
