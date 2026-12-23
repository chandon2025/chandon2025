import { describe, expect, it } from "vitest";
import { evaluateMatchScore } from "../modules/matching/matching.service";

describe("Smart Item Matching Engine (unit)", () => {
  it("scores highly similar lost and found items above 75 with clear reasons", () => {
    const result = evaluateMatchScore(
      {
        title: "Sony wireless headphones",
        description: "Black over-ear Sony headphones with soft carrying pouch near quiet study area",
        category: "Electronics",
        location: "Library 2nd floor",
        date: new Date("2025-05-19T10:00:00Z"),
      },
      {
        title: "Sony wireless headphones black",
        description: "Found black Sony over-ear headphones inside carrying pouch at study area",
        category: "Electronics",
        location: "Library 2nd floor",
        date: new Date("2025-05-19T15:00:00Z"),
      }
    );

    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.breakdown.categoryScore).toBe(30);
    expect(result.reasons.length).toBeGreaterThanOrEqual(3);
  });

  it("scores unrelated items low", () => {
    const result = evaluateMatchScore(
      {
        title: "Blue spiral study notebook",
        description: "Handwritten biology lecture notes with geometric cover",
        category: "Books",
        location: "Arts Building Studio B",
        date: new Date("2025-01-10T10:00:00Z"),
      },
      {
        title: "Silver car keyring",
        description: "Two metal keys attached to an enamel dolphin fob",
        category: "Keys",
        location: "West Gym Locker Area",
        date: new Date("2025-05-18T10:00:00Z"),
      }
    );

    expect(result.score).toBeLessThan(20);
    expect(result.breakdown.categoryScore).toBe(0);
    expect(result.breakdown.dateScore).toBe(0);
  });

  it("respects custom weights", () => {
    const result = evaluateMatchScore(
      {
        title: "Canvas backpack",
        description: "Olive canvas bag",
        category: "Bags",
        location: "North Hall",
        date: new Date("2025-05-10"),
      },
      {
        title: "Canvas backpack",
        description: "Olive canvas bag",
        category: "Accessories",
        location: "South Hall",
        date: new Date("2025-05-10"),
      },
      { category: 0, title: 50, description: 30, location: 0, date: 20 }
    );

    expect(result.score).toBe(100);
  });
});
