/**
 * Input parsing for everything the student types. This is a trust boundary:
 * every value is validated here and the caller gets either clean data or a
 * message it can show, never a silently coerced 0.
 */

const INTEGER = /^-?\d+$/;

export function parseIntegerList(text, { maxItems = 24, min = -999, max = 999 } = {}) {
  const tokens = String(text ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean);

  if (tokens.length === 0) return { ok: false, error: "Enter at least one number." };
  if (tokens.length > maxItems) return { ok: false, error: `Too many values — the limit is ${maxItems}.` };

  const values = [];
  for (const token of tokens) {
    if (!INTEGER.test(token)) return { ok: false, error: `"${token}" is not a whole number.` };
    const value = Number(token);
    if (value < min || value > max) return { ok: false, error: `Values must stay between ${min} and ${max}.` };
    values.push(value);
  }
  return { ok: true, values };
}

export function parseInteger(text, { min = -999, max = 999, label = "Value" } = {}) {
  const token = String(text ?? "").trim();
  if (!INTEGER.test(token)) return { ok: false, error: `${label} must be a whole number.` };
  const value = Number(token);
  if (value < min || value > max) return { ok: false, error: `${label} must be between ${min} and ${max}.` };
  return { ok: true, value };
}

export function parseTokenList(text, { maxItems = 24, maxLength = 8 } = {}) {
  const tokens = String(text ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean);

  if (tokens.length === 0) return { ok: false, error: "Enter at least one value." };
  if (tokens.length > maxItems) return { ok: false, error: `Too many values — the limit is ${maxItems}.` };

  const tooLong = tokens.find((token) => token.length > maxLength);
  if (tooLong) return { ok: false, error: `"${tooLong}" is longer than ${maxLength} characters.` };

  return { ok: true, values: tokens };
}

export function parseToken(text, { maxLength = 8, label = "Value" } = {}) {
  const token = String(text ?? "").trim();
  if (token.length === 0) return { ok: false, error: `${label} cannot be empty.` };
  if (token.length > maxLength) return { ok: false, error: `${label} must be at most ${maxLength} characters.` };
  return { ok: true, value: token };
}

export function formatNumberList(values) {
  return values.join(", ");
}
