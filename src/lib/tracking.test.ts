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
    expect(normalizeRegularTracking("ABC-123450123")).toMatchObject({
      ok: true,
      suffix: "450123",
    });
  });

  it("rejects a resulting seven-digit suffix beginning with zero", () => {
    expect(normalizeRegularTracking("ABC-00012345")).toMatchObject({
      ok: false,
      code: "INVALID_ZERO_SUFFIX",
    });
  });

  it("rejects empty input", () => {
    expect(normalizeRegularTracking("---")).toMatchObject({
      ok: false,
      code: "INVALID_EMPTY",
    });
  });

  it("rejects fewer than six digits", () => {
    expect(normalizeRegularTracking("12345")).toMatchObject({
      ok: false,
      code: "INVALID_LENGTH",
    });
  });

  it("ignores separators and uses only the final numeric suffix", () => {
    expect(normalizeRegularTracking("POG / 24 / 123-456")).toMatchObject({
      ok: true,
      suffix: "123456",
    });
  });
});

describe("normalizeRepackingPhone", () => {
  it("uses the last nine digits", () => {
    expect(normalizeRepackingPhone("+233 24 123 4567")).toMatchObject({
      ok: true,
      suffix: "241234567",
    });
  });

  it("accepts a valid nine-digit suffix beginning with zero", () => {
    expect(normalizeRepackingPhone("+233 20 012 3456")).toMatchObject({
      ok: true,
      suffix: "200123456",
    });
  });

  it("rejects fewer than nine digits", () => {
    expect(normalizeRepackingPhone("12345")).toMatchObject({
      ok: false,
      code: "INVALID_LENGTH",
    });
  });

  it("rejects empty input", () => {
    expect(normalizeRepackingPhone("---")).toMatchObject({
      ok: false,
      code: "INVALID_EMPTY",
    });
  });
});
