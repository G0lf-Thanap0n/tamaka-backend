import { describe, expect, test } from "bun:test";
import { normalizePostSearch } from "../utils/post-search";

describe("post search normalization", () => {
  test("trims search terms and treats whitespace as empty", () => {
    expect(normalizePostSearch("  budget planning  ")).toBe("budget planning");
    expect(normalizePostSearch("   ")).toBeUndefined();
  });
});
