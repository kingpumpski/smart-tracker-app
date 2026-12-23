import { describe, expect, it } from "vitest";
import { normalizeRegularTracking, normalizeRepackingPhone } from "./tracking";

describe("normalizeRegularTracking", () => {
  it("uses the last six digits when they do not begin with zero", () => {
    expect(normalizeRegularTracking("POG-123456789")).toMatchObject({
      ok: true,
      suffix: "456789",
    });
  });

  it("uses the last seven digits when the six-digit suffix begins with zero", () => {
    expect(normalizeRegularTracking("ABC0123456")).toMatchObject({
      ok: true,
      suffix: "123456",
    });
  });

  it("rejects a resulting seven-digit suffix beginning with zero", () => {
    expect(normalizeRegularTracking("ABC0012345").ok).toBe(false);
  });

  it("rejects empty input", () => {
    expect(normalizeRegularTracking("---").ok).toBe(false);
  });
});

describe("normalizeRepackingPhone", () => {
  it("uses the last nine digits", () => {
    expect(normalizeRepackingPhone("+233 24 123 4567")).toMatchObject({
      ok: true,
      suffix: "241234567",
    });
  });

  it("rejects fewer than nine digits", () => {
    expect(normalizeRepackingPhone("12345").ok).toBe(false);
  });

  it("rejects a nine-digit suffix beginning with zero", () => {
    expect(normalizeRepackingPhone("233012345678").ok).toBe(false);
  });
});
