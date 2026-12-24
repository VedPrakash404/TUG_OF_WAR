export function sanitizeName(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, " ").slice(0, 18);
}

export function normalizeRoomId(value) {
  if (typeof value !== "string") return "";
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

export function normalizeAnswer(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) ? value : null;
  }
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;
  const answer = Number(trimmed);
  return Number.isSafeInteger(answer) ? answer : null;
}

export function isValidQuestionId(value) {
  return typeof value === "string" && value.length > 0 && value.length <= 80;
}
