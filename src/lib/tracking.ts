export type TrackingSearchResult =
  | { ok: true; query: string; suffix: string }
  | {
      ok: false;
      code: "INVALID_EMPTY" | "INVALID_LENGTH" | "INVALID_ZERO_SUFFIX";
      message: string;
    };

export function normalizeRegularTracking(rawTrackingNumber: string): TrackingSearchResult {
  const digits = rawTrackingNumber.replace(/\D/g, "");

  if (!digits) {
    return {
      ok: false,
      code: "INVALID_EMPTY",
      message: "Enter a valid tracking number.",
    };
  }

  if (digits.length < 6) {
    return {
      ok: false,
      code: "INVALID_LENGTH",
      message: "Enter at least the last six digits of your tracking number.",
    };
  }

  const sixDigits = digits.slice(-6);
  if (!sixDigits.startsWith("0")) {
    return { ok: true, query: rawTrackingNumber.trim(), suffix: sixDigits };
  }

  const sevenDigits = digits.slice(-7);
  if (sevenDigits.length !== 7 || sevenDigits.startsWith("0")) {
    return {
      ok: false,
      code: "INVALID_ZERO_SUFFIX",
      message: "The last seven tracking digits begin with zero. Please verify the complete tracking number.",
    };
  }

  return { ok: true, query: rawTrackingNumber.trim(), suffix: sevenDigits };
}

export function normalizeRepackingPhone(rawPhoneNumber: string): TrackingSearchResult {
  const digits = rawPhoneNumber.replace(/\D/g, "");
  if (digits.length < 9) {
    return {
      ok: false,
      code: digits.length === 0 ? "INVALID_EMPTY" : "INVALID_LENGTH",
      message: "Enter the registered repacking phone number with at least nine digits.",
    };
  }

  // The specification requires the last nine digits; unlike regular tracking,
  // a leading zero is valid and must not be rejected.
  return {
    ok: true,
    query: rawPhoneNumber.trim(),
    suffix: digits.slice(-9),
  };
}
