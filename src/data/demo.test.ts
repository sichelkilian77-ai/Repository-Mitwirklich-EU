import { describe, expect, it } from "vitest";
import { initialDemoState, mergeDemoState } from "./demo";

describe("mergeDemoState", () => {
  it("adds missing examples without overwriting existing offers or their status", () => {
    const seed = initialDemoState();
    const removedExample = { ...seed.listings[0], status: "removed" as const };
    const userOffer = {
      ...seed.listings[0],
      id: "user-created-offer",
      title: "Mein eigenes Ehrenamtsangebot",
      providerId: "real-local-user",
      providerName: "Eigener Verein",
      demo: false
    };
    const saved = {
      ...seed,
      listings: [removedExample, userOffer]
    };

    const merged = mergeDemoState(saved, seed);

    expect(merged.listings.find((item) => item.id === removedExample.id)?.status).toBe("removed");
    expect(merged.listings.find((item) => item.id === userOffer.id)).toEqual(userOffer);
    expect(merged.listings.some((item) => item.id === "demo-9")).toBe(true);
    expect(merged.listings).toHaveLength(seed.listings.length + 1);
  });

  it("preserves applications and activity records already stored locally", () => {
    const seed = initialDemoState();
    const saved = {
      ...seed,
      applications: [],
      hoursRequests: [],
      reports: [],
      messages: [],
      reviews: []
    };

    const merged = mergeDemoState(saved, seed);
    expect(merged.applications).toEqual([]);
    expect(merged.hoursRequests).toEqual([]);
    expect(merged.reports).toEqual([]);
    expect(merged.messages).toEqual([]);
    expect(merged.reviews).toEqual([]);
  });
});
