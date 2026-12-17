import { describe, expect, it } from "vitest";
import { demoListings, initialDemoState, mergeDemoState, mergeRemoteListings } from "./demo";

describe("mergeRemoteListings", () => {
  it("keeps every real cloud listing and adds sample listings without duplicate IDs", () => {
    const cloudListing = {
      ...demoListings[0],
      id: "real-cloud-listing",
      title: "Von einem echten Nutzer veröffentlicht",
      providerId: "real-user-id",
      demo: false
    };
    const collision = {
      ...demoListings[1],
      id: demoListings[0].id,
      title: "Cloud-Eintrag hat Vorrang",
      demo: false
    };

    const merged = mergeRemoteListings([cloudListing, collision]);

    expect(merged.find((item) => item.id === cloudListing.id)).toEqual(cloudListing);
    expect(merged.find((item) => item.id === collision.id)).toEqual(collision);
    expect(merged.filter((item) => item.id === collision.id)).toHaveLength(1);
    expect(merged.some((item) => item.id === "demo-24" && item.demo)).toBe(true);
  });

  it("does not mutate the cloud listing array", () => {
    const cloudListing = { ...demoListings[0], id: "cloud-immutable", demo: false };
    const input = [cloudListing];
    const before = [...input];

    mergeRemoteListings(input);

    expect(input).toEqual(before);
  });
});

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
