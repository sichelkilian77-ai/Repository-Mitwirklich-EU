import { describe, expect, it } from "vitest";
import { commitmentHoursRange, normalizeSearchText, rankListings } from "./matching";
import { demoListings } from "../data/demo";
import type { UserProfile } from "../types";

const profile: UserProfile = {
  id: "test",
  email: "test@example.org",
  firstName: "Alex",
  lastName: "Beispiel",
  city: "Stuttgart",
  ageGroup: "18-24",
  role: "volunteer",
  interests: ["Fußball", "Sport", "Kinder und Jugendliche"],
  skills: ["Teamarbeit", "Fußball"],
  availability: ["Nachmittags"],
  experience: "",
  preferredHours: 4
};

describe("rankListings", () => {
  it("prioritizes relevant sports opportunities in the user's city", () => {
    const results = rankListings(demoListings, profile);
    expect(results[0].listing.id).toBe("demo-1");
    expect(results[0].score).toBeGreaterThan(results.find((item) => item.listing.id === "demo-2")!.score);
  });

  it("returns active listings only", () => {
    const results = rankListings([{ ...demoListings[0], status: "filled" }], profile);
    expect(results).toHaveLength(0);
  });

  it("does not penalize a one-time event as if it required weekly hours", () => {
    const oneTime = { ...demoListings[0], id: "one-time", commitment: "Einmalig, ca. 5 Stunden" };
    const weekly = { ...demoListings[0], id: "weekly", commitment: "5 Stunden pro Woche" };
    const results = rankListings([oneTime, weekly], { ...profile, interests: [], skills: [], experience: "", preferredHours: 2 });
    expect(results.find((item) => item.listing.id === "one-time")!.score)
      .toBeGreaterThan(results.find((item) => item.listing.id === "weekly")!.score);
  });

  it("uses free-form experience as a matching signal", () => {
    const repairListing = {
      ...demoListings[0],
      id: "repair",
      title: "Repair-Café unterstützen",
      category: "Sonstiges" as const,
      description: "Hilfe bei Reparatur, Werkzeug und Upcycling.",
      skills: ["Reparatur", "Handwerk"]
    };
    const results = rankListings([repairListing, demoListings[0]], {
      ...profile,
      interests: [],
      skills: [],
      city: "",
      experience: "Ich habe Erfahrung mit Reparaturen und Handwerk.",
      preferredHours: 0
    });
    expect(results[0].listing.id).toBe("repair");
  });

  it("does not dilute strong matches when a profile contains many interests", () => {
    const listing = {
      ...demoListings[0],
      id: "many-interests",
      title: "Jugendfußball und Sporttraining",
      description: "Unterstütze Kinder beim Fußballtraining im Verein.",
      skills: ["Fußball", "Sporttraining", "Kinder und Jugendliche"]
    };
    const results = rankListings([listing], {
      ...profile,
      interests: ["Fußball", "Sport", "Kinder", "Musik", "Theater", "Fotografie", "Programmieren", "Gartenarbeit"],
      skills: []
    });
    expect(results[0].score).toBeGreaterThan(55);
    expect(results[0].reasons).toContain("passt zu deinen Interessen");
  });

  it("normalizes German umlauts and ß for search", () => {
    expect(normalizeSearchText("Fußball für Jugendliche")).toBe("fussball fur jugendliche");
    expect(normalizeSearchText("FUSS BALL")).toBe("fuss ball");
  });

  it("parses ranges and one-time durations for the effort filter", () => {
    expect(commitmentHoursRange("2–3 Stunden pro Woche")).toEqual({ min: 2, max: 3 });
    expect(commitmentHoursRange("Einmalig, 3–5 Stunden")).toEqual({ min: 3, max: 5 });
    expect(commitmentHoursRange("Flexibel nach Absprache")).toBeNull();
  });

  it("keeps a neutral score when profile dimensions are empty", () => {
    const results = rankListings(demoListings.slice(0, 2), {
      ...profile,
      interests: [],
      skills: [],
      experience: "",
      city: "",
      preferredHours: 0
    });
    expect(results.every((item) => item.score === 0)).toBe(true);
  });

  it("matches custom interests through related wording", () => {
    const listing = {
      ...demoListings[0],
      id: "environment",
      title: "Bäume pflanzen und Flächen begrünen",
      category: "Umwelt & Nachhaltigkeit" as const,
      skills: ["Naturschutz", "Gartenarbeit"]
    };
    const results = rankListings([listing], {
      ...profile,
      interests: ["Klimaschutz"],
      skills: [],
      experience: "",
      city: "",
      preferredHours: 0
    });
    expect(results[0].score).toBeGreaterThan(70);
  });
});
