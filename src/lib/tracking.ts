export type TrackingSearchResult =
  | { ok: true; query: string; suffix: string }
  | { ok: false; code: "INVALID_EMPTY" | "INVALID_ZERO_SUFFIX"; message: string };

export function normalizeRegularTracking(rawTrackingNumber: string): TrackingSearchResult {
  const digits = rawTrackingNumber.replace(/\D/g, "");

  if (!digits) {
    return {
      ok: false,
      code: "INVALID_EMPTY",
      message: "Enter a valid tracking number.",
    };
  }

  const sixDigits = digits.slice(-6);
  if (!sixDigits.startsWith("0")) {
    return { ok: true, query: rawTrackingNumber.trim(), suffix: sixDigits };
  }

  const sevenDigits = digits.slice(-7);
  if (!sevenDigits || sevenDigits.startsWith("0")) {
    return {
      ok: false,
      code: "INVALID_ZERO_SUFFIX",
      message: "The last tracking digits begin with zero. Please verify the complete tracking number.",
    };
  }

  return { ok: true, query: rawTrackingNumber.trim(), suffix: sevenDigits };
}

export function normalizeRepackingPhone(rawPhoneNumber: string): TrackingSearchResult {
  const digits = rawPhoneNumber.replace(/\D/g, "");
  if (digits.length < 9) {
    return {
      ok: false,
      code: "INVALID_EMPTY",
      message: "Enter a valid phone number with at least nine digits.",
    };
  }

  const suffix = digits.slice(-9);
  if (suffix.startsWith("0")) {
    return {
      ok: false,
      code: "INVALID_ZERO_SUFFIX",
      message: "The nine-digit repacking phone suffix begins with zero. Please verify the phone number.",
    };
  }

  return { ok: true, query: rawPhoneNumber.trim(), suffix };
}
