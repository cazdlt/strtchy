import { describe, expect, it } from "vitest";
import {
  calculateRoutineDuration,
  formatDuration,
  formatTime,
} from "#lib/utils/formatting.ts";

describe("formatTime", () => {
  it("formats seconds as m:ss with zero-padded seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(9)).toBe("0:09");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(600)).toBe("10:00");
  });
});

describe("formatDuration", () => {
  it("formats sub-minute, exact-minute, and mixed durations", () => {
    expect(formatDuration(45)).toBe("45s");
    expect(formatDuration(120)).toBe("2m");
    expect(formatDuration(135)).toBe("2m 15s");
  });
});

describe("calculateRoutineDuration", () => {
  it("returns 0 for an empty movement list", () => {
    expect(calculateRoutineDuration([], 10, 15)).toBe(0);
  });

  it("sums get-ready rest, unilateral/bilateral sets, switches, and rests", () => {
    const duration = calculateRoutineDuration(
      [
        {
          target: { type: "time", value: 30 },
          sets: 2,
          isBilateral: true,
          switchSidesDuration: 5,
        },
        {
          target: { type: "reps", value: 10 },
          sets: 1,
          isBilateral: false,
          switchSidesDuration: 0,
          timePerRep: 4,
        },
      ],
      10,
      15,
    );

    // Get ready (10) + mv1: 30*2*2 (120) + switch 5*2 (10) + restBetweenSets (15)
    // + restBetweenMovements (10) + mv2: 10*4*1 (40) = 205
    expect(duration).toBe(205);
  });
});
