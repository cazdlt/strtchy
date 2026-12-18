import { describe, expect, it } from "vitest";
import {
  generateMovementId,
  generateRoutineId,
  generateRoutineMovementId,
  slugify,
} from "#lib/utils/id.ts";

describe("slugify", () => {
  it("normalizes accents, punctuation, and surrounding hyphens", () => {
    expect(slugify("Estiramiento de Cuádriceps!")).toBe(
      "estiramiento-de-cuadriceps",
    );
    expect(slugify("  Child's Pose  ")).toBe("child-s-pose");
  });
});

describe("ID generators", () => {
  it("prefixes movement, routine, and routine-movement IDs", () => {
    expect(generateMovementId("Cat Cow")).toBe("mv_cat-cow");
    expect(generateRoutineId("Morning Flow")).toBe("rt_morning-flow");
    expect(generateRoutineMovementId("Morning Flow", "Cat Cow", 2)).toBe(
      "rm_morning-flow-cat-cow-2",
    );
  });
});
