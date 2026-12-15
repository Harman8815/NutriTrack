import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("joins truthy classes and ignores empty values", () => {
    expect(cn("p-2", false, undefined, null, "text-sm")).toBe("p-2 text-sm");
  });
});
