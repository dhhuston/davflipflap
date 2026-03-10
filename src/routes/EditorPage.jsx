import { useEffect, useMemo, useRef, useState } from "react";
import FlapBoard from "../components/FlapBoard";
import ScenePanel from "../components/ScenePanel";
import ControlsPanel from "../components/ControlsPanel";
import { normalizeChar, normalizeCharset } from "../lib/charset";
import { createCell, createGrid, ensureCell, pasteTextToGrid, resizeGrid } from "../lib/grid";
import { loadState, saveState } from "../lib/storage";
import { createWsClient } from "../lib/wsClient";
import { THEME_PRESETS } from "../lib/defaults";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeColor(color, fallback) {
  if (typeof color !== "string") {
    return fallback;
  }
  const trimmed = color.trim().toUpperCase();
  return /^#[0-9A-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function normalizePaletteInput(rawValue, fallbackPalette) {
  const parts = rawValue.split(",").map((value) => normalizeColor(value, null)).filter(Boolean);
  const unique = [];
  for (const color of parts) {
    if (!unique.includes(color)) {
      unique.push(color);
    }
  }
  return unique.length > 0 ? unique : fallbackPalette;
}

function colorsEqual(a, b) {
  return normalizeColor(a, "") === normalizeColor(b, "");
}

function EditorPage() {
  const [appState, setAppState] = useState(() => loadState());
  const [focusedCell, setFocusedCell] = useState({ row: 0, col: 0 });
  const [pasteText, setPasteText] = useState("");
  const [toolMode, setToolMode] = useState("text");
  const [textBrushColor, setTextBrushColor] = useState("#E6C88E");
  const [artBrushColor, setArtBrushColor] = useState("#22C55E");
  const wsClientRef = useRef(null);

  const activeScene = useMemo(
    () => appState.scenes.find((scene) => scene.id === appState.activeSceneId) ?? appState.scenes[0],
    [appState.activeSceneId, appState.scenes]
  );
  const selectedThemePresetId = useMemo(() => {
    const match = THEME_PRESETS.find((preset) => {
      const sameTheme = ["boardBg", "cellBg", "cellEdge", "textColor"].every((key) =>
        colorsEqual(preset.theme[key], activeScene.theme[key])
      );
      const samePalette =
        preset.palette.length === activeScene.palette.length &&
        preset.palette.every((color, index) => colorsEqual(color, activeScene.palette[index]));
      return sameTheme && samePalette;
    });
    return match?.id ?? "custom";
  }, [activeScene.palette, activeScene.theme]);

  useEffect(() => {
    wsClientRef.current = createWsClient({ onStateSync: null });
    return () => wsClientRef.current?.close();
  }, []);

  useEffect(() => {
    saveState(appState);
    wsClientRef.current?.sendState(appState);
  }, [appState]);

  useEffect(() => {
    setFocusedCell((prev) => ({
      row: clamp(prev.row, 0, activeScene.rows - 1),
      col: clamp(prev.col, 0, activeScene.cols - 1)
    }));
    setTextBrushColor((prev) => normalizeColor(prev, activeScene.theme.textColor));
    setArtBrushColor((prev) => normalizeColor(prev, activeScene.palette[0] ?? "#22C55E"));
  }, [activeScene.cols, activeScene.rows, activeScene.id, activeScene.palette, activeScene.theme.textColor]);

  function patchActiveScene(patcher) {
    setAppState((prev) => {
      const scenes = prev.scenes.map((scene) => {
        if (scene.id !== prev.activeSceneId) {
          return scene;
        }
        const nextScene = patcher(scene);
        return { ...nextScene, updatedAt: new Date().toISOString() };
      });
      return { ...prev, scenes };
    });
  }

  function setCellValue(row, col, rawChar, color = textBrushColor) {
    patchActiveScene((scene) => {
      const nextGrid = scene.grid.map((line) => line.map((cell) => ({ ...cell })));
      const existing = ensureCell(nextGrid[row][col], scene.theme.textColor, scene.palette[0] ?? scene.theme.textColor, null);
      nextGrid[row][col] = {
        ...existing,
        char: normalizeChar(rawChar, scene.charset),
        textFg: normalizeColor(color, existing.textFg)
      };
      return { ...scene, grid: nextGrid };
    });
  }

  function paintSquare(row, col, color = artBrushColor) {
    patchActiveScene((scene) => {
      const nextGrid = scene.grid.map((line) => line.map((cell) => ({ ...cell })));
      const existing = ensureCell(nextGrid[row][col], scene.theme.textColor, scene.palette[0] ?? scene.theme.textColor, null);
      nextGrid[row][col] = createCell(
        "■",
        existing.textFg,
        normalizeColor(color, existing.artFg),
        existing.bg
      );
      return { ...scene, grid: nextGrid };
    });
  }

  function eraseCell(row, col) {
    patchActiveScene((scene) => {
      const nextGrid = scene.grid.map((line) => line.map((cell) => ({ ...cell })));
      const existing = ensureCell(nextGrid[row][col], scene.theme.textColor, scene.palette[0] ?? scene.theme.textColor, null);
      nextGrid[row][col] = {
        ...existing,
        char: " ",
        textFg: scene.theme.textColor,
        bg: null
      };
      return { ...scene, grid: nextGrid };
    });
  }

  function handleSceneSizeChange(field, value) {
    const nextValue = clamp(
      Number(value) || (field === "rows" ? 6 : 24),
      field === "rows" ? 1 : 1,
      field === "rows" ? 30 : 80
    );
    patchActiveScene((scene) => {
      const rows = field === "rows" ? nextValue : scene.rows;
      const cols = field === "cols" ? nextValue : scene.cols;
      return {
        ...scene,
        rows,
        cols,
        grid: resizeGrid(scene.grid, rows, cols, {
          textFg: scene.theme.textColor,
          artFg: scene.palette[0] ?? scene.theme.textColor,
          bg: null
        })
      };
    });
  }

  function handleCharsetChange(nextValue) {
    patchActiveScene((scene) => {
      const charset = normalizeCharset(nextValue.split(""));
      const nextGrid = scene.grid.map((row) =>
        row.map((cell) => {
          const safeCell = ensureCell(cell, scene.theme.textColor, scene.palette[0] ?? scene.theme.textColor, null);
          if (safeCell.char === "■") {
            return safeCell;
          }
          return { ...safeCell, char: charset.includes(safeCell.char) ? safeCell.char : " " };
        })
      );
      return { ...scene, charset, grid: nextGrid };
    });
  }

  function handleThemeChange(field, color) {
    patchActiveScene((scene) => {
      const safeColor = normalizeColor(color, scene.theme[field]);
      const nextTheme = { ...scene.theme, [field]: safeColor };
      const nextGrid = field === "textColor"
        ? scene.grid.map((row) =>
            row.map((cell) => {
              const safeCell = ensureCell(cell, scene.theme.textColor, scene.palette[0] ?? scene.theme.textColor, null);
              if (safeCell.char === " ") {
                return { ...safeCell, textFg: safeColor };
              }
              return safeCell;
            })
          )
        : scene.grid;
      return { ...scene, theme: nextTheme, grid: nextGrid };
    });
    if (field === "textColor") {
      setTextBrushColor(normalizeColor(color, activeScene.theme.textColor));
    }
  }

  function handlePaletteChange(rawValue) {
    patchActiveScene((scene) => ({
      ...scene,
      palette: normalizePaletteInput(rawValue, scene.palette)
    }));
  }

  function handleThemePresetChange(presetId) {
    const preset = THEME_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }
    patchActiveScene((scene) => {
      const nextTheme = { ...preset.theme };
      const nextPalette = [...preset.palette];
      const nextGrid = scene.grid.map((row) =>
        row.map((cell) => {
          const safeCell = ensureCell(cell, scene.theme.textColor, scene.palette[0] ?? scene.theme.textColor, null);
          if (safeCell.char === " ") {
            return { ...safeCell, textFg: nextTheme.textColor };
          }
          return safeCell;
        })
      );
      return {
        ...scene,
        theme: nextTheme,
        palette: nextPalette,
        grid: nextGrid
      };
    });
    setTextBrushColor(preset.theme.textColor);
    setArtBrushColor(preset.palette[0] ?? preset.theme.textColor);
  }

  function handleFlipModeChange(nextMode) {
    if (!["subtle", "medium", "dramatic"].includes(nextMode)) {
      return;
    }
    setAppState((prev) => ({ ...prev, flipMode: nextMode }));
  }

  function handleRotationChange(patch) {
    setAppState((prev) => ({
      ...prev,
      rotation: {
        ...prev.rotation,
        ...patch,
        intervalSec: clamp(Number(patch.intervalSec ?? prev.rotation.intervalSec) || 10, 2, 3600)
      }
    }));
  }

  function handleAddScene() {
    setAppState((prev) => {
      const seed = prev.scenes.find((scene) => scene.id === prev.activeSceneId) ?? prev.scenes[0];
      const nextScene = {
        id: crypto.randomUUID(),
        name: `Scene ${prev.scenes.length + 1}`,
        rows: seed.rows,
        cols: seed.cols,
        charset: [...seed.charset],
        theme: { ...seed.theme },
        palette: [...seed.palette],
        grid: createGrid(seed.rows, seed.cols, {
          fillChar: " ",
          textFg: seed.theme.textColor,
          artFg: seed.palette[0] ?? seed.theme.textColor,
          bg: null
        }),
        updatedAt: new Date().toISOString()
      };
      return {
        ...prev,
        scenes: [...prev.scenes, nextScene],
        activeSceneId: nextScene.id,
        rotation: {
          ...prev.rotation,
          sceneOrder: [...prev.rotation.sceneOrder, nextScene.id]
        }
      };
    });
  }

  function handleDuplicateScene() {
    setAppState((prev) => {
      const source = prev.scenes.find((scene) => scene.id === prev.activeSceneId);
      if (!source) {
        return prev;
      }
      const nextScene = {
        ...source,
        id: crypto.randomUUID(),
        name: `${source.name} Copy`,
        charset: [...source.charset],
        theme: { ...source.theme },
        palette: [...source.palette],
        grid: source.grid.map((row) => row.map((cell) => ({ ...cell }))),
        updatedAt: new Date().toISOString()
      };
      return {
        ...prev,
        scenes: [...prev.scenes, nextScene],
        activeSceneId: nextScene.id,
        rotation: {
          ...prev.rotation,
          sceneOrder: [...prev.rotation.sceneOrder, nextScene.id]
        }
      };
    });
  }

  function handleDeleteScene() {
    setAppState((prev) => {
      if (prev.scenes.length <= 1) {
        return prev;
      }
      const remaining = prev.scenes.filter((scene) => scene.id !== prev.activeSceneId);
      const nextActive = remaining[0]?.id;
      return {
        ...prev,
        scenes: remaining,
        activeSceneId: nextActive,
        rotation: {
          ...prev.rotation,
          sceneOrder: prev.rotation.sceneOrder.filter((id) => id !== prev.activeSceneId)
        }
      };
    });
  }

  function handleRenameScene(sceneId, name) {
    setAppState((prev) => ({
      ...prev,
      scenes: prev.scenes.map((scene) => (scene.id === sceneId ? { ...scene, name } : scene))
    }));
  }

  function handleActivateScene(sceneId) {
    setAppState((prev) => ({ ...prev, activeSceneId: sceneId }));
  }

  function handleMoveRotationScene(sceneId, delta) {
    setAppState((prev) => {
      const order = [...prev.rotation.sceneOrder];
      const idx = order.findIndex((id) => id === sceneId);
      if (idx < 0) {
        return prev;
      }
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= order.length) {
        return prev;
      }
      [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
      return {
        ...prev,
        rotation: {
          ...prev.rotation,
          sceneOrder: order
        }
      };
    });
  }

  function handleClearScene() {
    patchActiveScene((scene) => ({
      ...scene,
      grid: createGrid(scene.rows, scene.cols, {
        fillChar: " ",
        textFg: scene.theme.textColor,
        artFg: scene.palette[0] ?? scene.theme.textColor,
        bg: null
      })
    }));
  }

  function handlePasteApply() {
    patchActiveScene((scene) => ({
      ...scene,
      grid: pasteTextToGrid(scene.grid, pasteText, scene.charset, textBrushColor)
    }));
  }

  function moveFocus(deltaRow, deltaCol) {
    setFocusedCell((prev) => ({
      row: clamp(prev.row + deltaRow, 0, activeScene.rows - 1),
      col: clamp(prev.col + deltaCol, 0, activeScene.cols - 1)
    }));
  }

  function handleBoardKeyDown(event) {
    const tag = event.target?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") {
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(-1, 0);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(1, 0);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(0, -1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(0, 1);
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      moveFocus(0, event.shiftKey ? -1 : 1);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      moveFocus(1, 0);
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      eraseCell(focusedCell.row, focusedCell.col);
      if (focusedCell.col > 0) {
        moveFocus(0, -1);
      }
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (toolMode === "art") {
        paintSquare(focusedCell.row, focusedCell.col, artBrushColor);
      } else {
        setCellValue(focusedCell.row, focusedCell.col, event.key, textBrushColor);
      }
      if (focusedCell.col < activeScene.cols - 1) {
        moveFocus(0, 1);
      } else if (focusedCell.row < activeScene.rows - 1) {
        setFocusedCell((prev) => ({ row: prev.row + 1, col: 0 }));
      }
    }
  }

  function handleCellClick(row, col) {
    setFocusedCell({ row, col });
  }

  function handleCellMouseDown(event, row, col) {
    setFocusedCell({ row, col });
    if (toolMode === "art" && event.button === 0) {
      paintSquare(row, col, artBrushColor);
    }
  }

  function handleCellMouseEnter(event, row, col) {
    if (toolMode === "art" && (event.buttons & 1) === 1) {
      paintSquare(row, col, artBrushColor);
      setFocusedCell({ row, col });
    }
  }

  function handleCellContext(event, row, col) {
    event.preventDefault();
    eraseCell(row, col);
  }

  function openPlayerWindow() {
    window.open("/player", "ascii-split-flap-player", "noopener,noreferrer");
  }

  return (
    <main className="editor-layout">
      <aside className="editor-sidebar">
        <ControlsPanel
          scene={activeScene}
          flipMode={appState.flipMode}
          rotation={appState.rotation}
          toolMode={toolMode}
          textBrushColor={textBrushColor}
          artBrushColor={artBrushColor}
          themePresets={THEME_PRESETS}
          selectedThemePresetId={selectedThemePresetId}
          onSceneSizeChange={handleSceneSizeChange}
          onCharsetChange={handleCharsetChange}
          onFlipModeChange={handleFlipModeChange}
          onRotationChange={handleRotationChange}
          onToolModeChange={setToolMode}
          onTextBrushColorChange={(color) => setTextBrushColor(normalizeColor(color, activeScene.theme.textColor))}
          onArtBrushColorChange={(color) => setArtBrushColor(normalizeColor(color, activeScene.palette[0] ?? "#22C55E"))}
          onThemeChange={handleThemeChange}
          onPaletteChange={handlePaletteChange}
          onThemePresetChange={handleThemePresetChange}
          onOpenPlayer={openPlayerWindow}
          onClearScene={handleClearScene}
          pasteText={pasteText}
          setPasteText={setPasteText}
          onPasteApply={handlePasteApply}
        />
        <ScenePanel
          scenes={appState.scenes}
          activeSceneId={appState.activeSceneId}
          onActivateScene={handleActivateScene}
          onAddScene={handleAddScene}
          onDuplicateScene={handleDuplicateScene}
          onDeleteScene={handleDeleteScene}
          onRenameScene={handleRenameScene}
          rotationOrder={appState.rotation.sceneOrder}
          onMoveRotationScene={handleMoveRotationScene}
        />
      </aside>
      <section className="editor-board-wrap">
        <FlapBoard
          scene={activeScene}
          flipMode={appState.flipMode}
          animate={false}
          isInteractive
          focusedCell={focusedCell}
          onCellClick={handleCellClick}
          onCellContext={handleCellContext}
          onCellMouseDown={handleCellMouseDown}
          onCellMouseEnter={handleCellMouseEnter}
          onKeyDown={handleBoardKeyDown}
        />
      </section>
    </main>
  );
}

export default EditorPage;
