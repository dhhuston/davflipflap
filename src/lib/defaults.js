import { DEFAULT_CHARSET } from "./charset";
import { createGrid } from "./grid";

export const DEFAULT_THEME = {
  boardBg: "#101318",
  cellBg: "#181B21",
  cellEdge: "#30343A",
  textColor: "#E6C88E"
};

export const DEFAULT_PALETTE = [
  "#E6C88E",
  "#FFFFFF",
  "#EF4444",
  "#22C55E",
  "#3B82F6",
  "#F59E0B",
  "#A855F7",
  "#14B8A6"
];

export const THEME_PRESETS = [
  {
    id: "classic-amber",
    name: "Classic Amber",
    theme: { boardBg: "#101318", cellBg: "#181B21", cellEdge: "#30343A", textColor: "#E6C88E" },
    palette: ["#E6C88E", "#FFFFFF", "#EF4444", "#22C55E", "#3B82F6", "#F59E0B", "#A855F7", "#14B8A6"]
  },
  {
    id: "mono-inverse",
    name: "Mono Inverse",
    theme: { boardBg: "#F1F5F9", cellBg: "#FFFFFF", cellEdge: "#94A3B8", textColor: "#111827" },
    palette: ["#111827", "#334155", "#64748B", "#94A3B8", "#DC2626", "#2563EB", "#16A34A", "#CA8A04"]
  },
  {
    id: "neon-arcade",
    name: "Neon Arcade",
    theme: { boardBg: "#090B12", cellBg: "#121827", cellEdge: "#23304A", textColor: "#39FFB6" },
    palette: ["#39FFB6", "#00E5FF", "#FF3D81", "#FFE14D", "#7D5CFF", "#FF8A00", "#FFFFFF", "#22D3EE"]
  },
  {
    id: "terminal-green",
    name: "Terminal Green",
    theme: { boardBg: "#050A07", cellBg: "#0E1A12", cellEdge: "#1F3A2A", textColor: "#7CFF9B" },
    palette: ["#7CFF9B", "#3EDB6B", "#1FA34A", "#B7FFC7", "#2E5F3D", "#D1FAE5", "#FDE047", "#F87171"]
  },
  {
    id: "ocean-board",
    name: "Ocean Board",
    theme: { boardBg: "#071722", cellBg: "#112635", cellEdge: "#23445A", textColor: "#7EE8FA" },
    palette: ["#7EE8FA", "#38BDF8", "#0EA5E9", "#22D3EE", "#14B8A6", "#A5F3FC", "#F0FDFF", "#F97316"]
  },
  {
    id: "sunset-punch",
    name: "Sunset Punch",
    theme: { boardBg: "#1C0E12", cellBg: "#2A151B", cellEdge: "#55303B", textColor: "#FFCC8A" },
    palette: ["#FFCC8A", "#FF8A5B", "#FF5D73", "#F43F5E", "#FB7185", "#F59E0B", "#FDE68A", "#FFFFFF"]
  },
  {
    id: "cyber-blue",
    name: "Cyber Blue",
    theme: { boardBg: "#0A1020", cellBg: "#121C33", cellEdge: "#2A3F73", textColor: "#9BC7FF" },
    palette: ["#9BC7FF", "#60A5FA", "#3B82F6", "#1D4ED8", "#22D3EE", "#A78BFA", "#E5E7EB", "#F59E0B"]
  },
  {
    id: "paper-ink",
    name: "Paper + Ink",
    theme: { boardBg: "#EDE7DB", cellBg: "#F8F5EE", cellEdge: "#B8AD99", textColor: "#2C251C" },
    palette: ["#2C251C", "#6B5E4A", "#A78B6D", "#2563EB", "#DC2626", "#16A34A", "#CA8A04", "#7C3AED"]
  }
];

function createDefaultScene() {
  const rows = 6;
  const cols = 24;
  return {
    id: crypto.randomUUID(),
    name: "Scene 1",
    rows,
    cols,
    charset: DEFAULT_CHARSET,
    theme: { ...DEFAULT_THEME },
    palette: [...DEFAULT_PALETTE],
    grid: createGrid(rows, cols, { fillChar: " ", fg: DEFAULT_THEME.textColor, bg: null }),
    updatedAt: new Date().toISOString()
  };
}

export function createDefaultState() {
  const scene = createDefaultScene();
  return {
    version: 1,
    scenes: [scene],
    activeSceneId: scene.id,
    flipMode: "medium",
    rotation: {
      enabled: false,
      intervalSec: 10,
      sceneOrder: [scene.id]
    },
    fitMode: "letterbox"
  };
}
