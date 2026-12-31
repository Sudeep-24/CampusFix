import { describe, it, expect } from "vitest";
import { calculatePriority } from "../src/lib/priority";
import { findDuplicateIssues } from "../src/lib/duplicates";
import { translate, isRtlLocale, SUPPORTED_LOCALES } from "../src/lib/i18n";
import { createIssueSchema } from "../src/lib/validators";

describe("Priority Calculation Engine", () => {
  it("flags emergency + immediate danger as CRITICAL with reasons", () => {
    const result = calculatePriority({
      urgency: "EMERGENCY",
      categorySlug: "electrical",
      categoryImpactWeight: 5,
      supporterCount: 15,
      hoursUnresolved: 4,
      buildingType: "Academic",
      isImmediateDanger: true,
    });
    expect(result.level).toBe("CRITICAL");
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.reasons.length).toBeGreaterThan(2);
  });

  it("scores minor low-urgency furniture issue as LOW", () => {
    const result = calculatePriority({
      urgency: "LOW",
      categorySlug: "furniture",
      categoryImpactWeight: 1,
      supporterCount: 1,
      hoursUnresolved: 2,
      buildingType: "Sports",
    });
    expect(result.level).toBe("LOW");
    expect(result.score).toBeLessThan(35);
  });

  it("escalates unresolved high-supporter issues to HIGH or CRITICAL", () => {
    const result = calculatePriority({
      urgency: "HIGH",
      categorySlug: "water-and-plumbing",
      categoryImpactWeight: 4,
      supporterCount: 22,
      hoursUnresolved: 80,
      buildingType: "Hostel",
    });
    expect(["HIGH", "CRITICAL"]).toContain(result.level);
  });
});

describe("Duplicate Detection Engine", () => {
  const existing = [
    {
      id: "1",
      ticketNumber: "CF-26-10001",
      title: "Wi-Fi dead zone on Hostel A 4th floor",
      description: "Eduroam keeps disconnecting in rooms 401 to 418",
      buildingId: "b-h1",
      categoryId: "c-wifi",
      floor: "4th Floor",
      locationDetail: "Rooms 401-418",
      status: "OPEN",
      supporterCount: 12,
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      ticketNumber: "CF-26-10002",
      title: "Projector flickering in Room 204",
      description: "HDMI cable seems loose",
      buildingId: "b-ab2",
      categoryId: "c-av",
      floor: "2nd Floor",
      locationDetail: "Room 204",
      status: "RESOLVED",
      supporterCount: 5,
      createdAt: new Date().toISOString(),
    },
  ];

  it("detects similar active issue in same building and category", () => {
    const matches = findDuplicateIssues(
      {
        title: "Wi-Fi not working Hostel A 4th floor",
        description: "Eduroam disconnects constantly in room 405",
        buildingId: "b-h1",
        categoryId: "c-wifi",
        floor: "4th Floor",
      },
      existing
    );
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].id).toBe("1");
    expect(matches[0].similarityScore).toBeGreaterThanOrEqual(50);
  });

  it("ignores already RESOLVED issues", () => {
    const matches = findDuplicateIssues(
      {
        title: "Projector flickering in Room 204",
        description: "HDMI cable loose",
        buildingId: "b-ab2",
        categoryId: "c-av",
      },
      existing
    );
    expect(matches.length).toBe(0);
  });
});

describe("Multilingual & RTL Support", () => {
  it("supports all 16 requested languages", () => {
    expect(SUPPORTED_LOCALES.length).toBe(16);
  });

  it("enables RTL for Arabic and Urdu", () => {
    expect(isRtlLocale("ar")).toBe(true);
    expect(isRtlLocale("ur")).toBe(true);
    expect(isRtlLocale("en")).toBe(false);
    expect(isRtlLocale("kn")).toBe(false);
  });

  it("translates known keys and safely falls back to English", () => {
    const hiNav = translate("hi", "nav.dashboard");
    expect(hiNav.text).toBe("डैशबोर्ड");
    expect(hiNav.usedFallback).toBe(false);

    const fallback = translate("or", "form.dangerWarning");
    expect(fallback.usedFallback).toBe(true);
    expect(fallback.text.length).toBeGreaterThan(10);
  });
});

describe("Issue Validation Schema", () => {
  it("validates a complete issue payload", () => {
    const parsed = createIssueSchema.safeParse({
      title: "Leaking tap in washroom",
      description: "Ground floor washroom tap leaks continuously.",
      categoryId: "cat-1",
      buildingId: "bld-1",
      urgency: "HIGH",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects short title or missing building", () => {
    const parsed = createIssueSchema.safeParse({
      title: "Bad",
      description: "Too short",
      categoryId: "",
      buildingId: "",
    });
    expect(parsed.success).toBe(false);
  });
});
