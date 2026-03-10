import { createDefaultState, DEFAULT_PALETTE, DEFAULT_THEME } from "./defaults";
import { normalizeCharset } from "./charset";
import { createGrid, ensureCell, resizeGrid } from "./grid";

const STORAGE_KEY = "ascii-split-flap-state-v1";

function sanitizeColor(color, fallback) {
  if (typeof color !== "string") {
    return fallback;
  }
  const trimmed = color.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

function sanitizePalette(palette) {
  if (!Array.isArray(palette)) {
    return [...DEFAULT_PALETTE];
  }
  const unique = [];
  for (const color of palette) {
    const safe = sanitizeColor(color, null);
    if (safe && !unique.includes(safe)) {
      unique.push(safe);
    }
  }
  return unique.length > 0 ? unique : [...DEFAULT_PALETTE];
}

function sanitizeTheme(theme) {
  return {
    boardBg: sanitizeColor(theme?.boardBg, DEFAULT_THEME.boardBg),
    cellBg: sanitizeColor(theme?.cellBg, DEFAULT_THEME.cellBg),
    cellEdge: sanitizeColor(theme?.cellEdge, DEFAULT_THEME.cellEdge),
    textColor: sanitizeColor(theme?.textColor, DEFAULT_THEME.textColor)
  };
}

function sanitizeScene(scene, index) {
  const rows = Math.max(1, Math.min(30, Number(scene?.rows) || 6));
  const cols = Math.max(1, Math.min(80, Number(scene?.cols) || 24));
  const charset = normalizeCharset(Array.isArray(scene?.charset) ? scene.charset : []);
  const theme = sanitizeTheme(scene?.theme);
  const palette = sanitizePalette(scene?.palette);
  const baseGrid = Array.isArray(scene?.grid)
    ? scene.grid
    : createGrid(rows, cols, { fillChar: " ", textFg: theme.textColor, artFg: palette[0] ?? theme.textColor, bg: null });
  const resized = resizeGrid(baseGrid, rows, cols, {
    textFg: theme.textColor,
    artFg: palette[0] ?? theme.textColor,
    bg: null
  });
  const grid = resized.map((row) =>
    row.map((cell) => {
      const safeCell = ensureCell(cell, theme.textColor, palette[0] ?? theme.textColor, null);
      const char = charset.includes(safeCell.char) || safeCell.char === "■" ? safeCell.char : " ";
      return {
        ...safeCell,
        char,
        textFg: theme.textColor
      };
    })
  );
  return {
    id: typeof scene?.id === "string" && scene.id ? scene.id : crypto.randomUUID(),
    name: typeof scene?.name === "string" && scene.name.trim() ? scene.name.trim() : `Scene ${index + 1}`,
    rows,
    cols,
    charset,
    theme,
    palette,
    grid,
    updatedAt: typeof scene?.updatedAt === "string" ? scene.updatedAt : new Date().toISOString()
  };
}

function sanitizeState(maybeState) {
  const fallback = createDefaultState();
  if (!maybeState || typeof maybeState !== "object") {
    return fallback;
  }
  const scenes = Array.isArray(maybeState.scenes)
    ? maybeState.scenes.map((scene, idx) => sanitizeScene(scene, idx))
    : fallback.scenes;
  const safeScenes = scenes.length > 0 ? scenes : fallback.scenes;
  const ids = safeScenes.map((scene) => scene.id);
  const activeSceneId = ids.includes(maybeState.activeSceneId) ? maybeState.activeSceneId : safeScenes[0].id;
  const rotationOrder = Array.isArray(maybeState?.rotation?.sceneOrder)
    ? maybeState.rotation.sceneOrder.filter((id) => ids.includes(id))
    : [];

  return {
    version: 1,
    scenes: safeScenes,
    activeSceneId,
    flipMode: ["subtle", "medium", "dramatic"].includes(maybeState.flipMode) ? maybeState.flipMode : "medium",
    rotation: {
      enabled: Boolean(maybeState?.rotation?.enabled),
      intervalSec: Math.max(2, Math.min(3600, Number(maybeState?.rotation?.intervalSec) || 10)),
      sceneOrder: rotationOrder.length > 0 ? rotationOrder : ids
    },
    fitMode: "letterbox"
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state)));
}

export function sanitizeIncomingState(state) {
  return sanitizeState(state);
}
