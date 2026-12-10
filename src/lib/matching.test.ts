import { describe, expect, it } from "vitest";
import { rankListings } from "./matching";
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
});