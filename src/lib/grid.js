function normalizeColor(color, fallback = null) {
  if (typeof color !== "string") {
    return fallback;
  }
  const trimmed = color.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

export function createCell(char = " ", textFg = "#E6C88E", artFg = "#22C55E", bg = null) {
  const safeText = normalizeColor(textFg, "#E6C88E");
  const safeArt = normalizeColor(artFg, safeText);
  return {
    char,
    textFg: safeText,
    artFg: safeArt,
    bg: normalizeColor(bg, null)
  };
}

export function ensureCell(value, defaultTextFg = "#E6C88E", defaultArtFg = "#22C55E", defaultBg = null) {
  if (typeof value === "string") {
    return createCell(value || " ", defaultTextFg, defaultArtFg, defaultBg);
  }
  if (!value || typeof value !== "object") {
    return createCell(" ", defaultTextFg, defaultArtFg, defaultBg);
  }
  const fallbackFromLegacyFg = normalizeColor(value.fg, null);
  const textFg = normalizeColor(value.textFg, fallbackFromLegacyFg ?? defaultTextFg);
  const artFg = normalizeColor(value.artFg, fallbackFromLegacyFg ?? defaultArtFg ?? textFg);
  return createCell(
    typeof value.char === "string" && value.char.length > 0 ? value.char[0] : " ",
    textFg,
    artFg,
    normalizeColor(value.bg, defaultBg)
  );
}

export function createGrid(rows, cols, options = {}) {
  const fillChar = options.fillChar ?? " ";
  const textFg = options.textFg ?? options.fg ?? "#E6C88E";
  const artFg = options.artFg ?? options.fg ?? "#22C55E";
  const bg = options.bg ?? null;
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => createCell(fillChar, textFg, artFg, bg))
  );
}

export function resizeGrid(oldGrid, nextRows, nextCols, options = {}) {
  const defaultTextFg = options.textFg ?? options.fg ?? "#E6C88E";
  const defaultArtFg = options.artFg ?? options.fg ?? "#22C55E";
  const defaultBg = options.bg ?? null;
  const resized = createGrid(nextRows, nextCols, {
    fillChar: " ",
    textFg: defaultTextFg,
    artFg: defaultArtFg,
    bg: defaultBg
  });
  for (let r = 0; r < Math.min(oldGrid.length, nextRows); r += 1) {
    for (let c = 0; c < Math.min(oldGrid[r]?.length ?? 0, nextCols); c += 1) {
      resized[r][c] = ensureCell(oldGrid[r][c], defaultTextFg, defaultArtFg, defaultBg);
    }
  }
  return resized;
}

export function pasteTextToGrid(grid, text, charset, fgColor) {
  const next = grid.map((row) => row.map((cell) => ({ ...cell })));
  const rows = next.length;
  const cols = next[0]?.length ?? 0;
  const chars = text.toUpperCase().split("");
  let index = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (index >= chars.length) {
        return next;
      }
      const ch = chars[index];
      const existing = ensureCell(next[r][c], fgColor, fgColor, null);
      next[r][c] = {
        ...existing,
        char: charset.includes(ch) ? ch : " ",
        textFg: normalizeColor(fgColor, existing.textFg)
      };
      index += 1;
    }
  }
  return next;
}
