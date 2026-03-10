export const DEFAULT_CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?+-:/@#&()[]%*\"'".split("");

export function normalizeCharset(chars) {
  const unique = [];
  for (const ch of chars) {
    if (typeof ch !== "string" || ch.length === 0) {
      continue;
    }
    const nextChar = ch[0].toUpperCase();
    if (!unique.includes(nextChar)) {
      unique.push(nextChar);
    }
  }
  if (!unique.includes(" ")) {
    unique.unshift(" ");
  }
  return unique.length > 0 ? unique : DEFAULT_CHARSET;
}

export function normalizeChar(input, charset) {
  if (typeof input !== "string" || input.length === 0) {
    return " ";
  }
  const char = input[0].toUpperCase();
  return charset.includes(char) ? char : " ";
}
