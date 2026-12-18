import { describe, expect, it } from "vitest";
import { movementSchema } from "#lib/validation/schemas/movement.ts";

describe("movementSchema", () => {
  it("validates and coerces valid movement input", () => {
    const parsed = movementSchema.parse({
      name: "Pigeon Pose",
      type: "timed",
      defaultValue: "45",
      equipment: "yoga mat, strap",
    });

    expect(parsed.name).toBe("Pigeon Pose");
    expect(parsed.defaultValue).toBe(45);
    expect(parsed.isBilateral).toBe(false);
    expect(parsed.switchSidesDuration).toBe(5);
    expect(parsed.equipment).toEqual(["yoga mat", "strap"]);
  });

  it("rejects empty names and non-positive values", () => {
    const result = movementSchema.safeParse({
      name: "",
      type: "reps",
      defaultValue: 0,
    });

    expect(result.success).toBe(false);
  });
});
