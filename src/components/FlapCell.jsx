import { useEffect, useMemo, useRef, useState } from "react";

const FLIP_SETTINGS = {
  subtle: { ticks: 4, ms: 80 },
  medium: { ticks: 8, ms: 70 },
  dramatic: { ticks: 14, ms: 85 }
};

function randomChar(charset) {
  if (!Array.isArray(charset) || charset.length === 0) {
    return " ";
  }
  const idx = Math.floor(Math.random() * charset.length);
  return charset[idx];
}

function randomColor(colors, fallback) {
  if (!Array.isArray(colors) || colors.length === 0) {
    return fallback;
  }
  const idx = Math.floor(Math.random() * colors.length);
  return colors[idx] ?? fallback;
}

function isArtChar(char) {
  return char === "■";
}

function resolveCellColor(cell, theme, char) {
  const safeText = theme?.textColor ?? "#E6C88E";
  const safeArt = cell?.artFg ?? cell?.fg ?? safeText;
  return isArtChar(char) ? safeArt : safeText;
}

function FlapCell({
  cell,
  charset,
  palette,
  theme,
  flipMode,
  animate = true,
  isFocused = false,
  isInteractive = false,
  onClick,
  onContextMenu,
  onMouseDown,
  onMouseEnter
}) {
  const value = cell?.char ?? " ";
  const [display, setDisplay] = useState(() => ({
    char: value,
    color: resolveCellColor(cell, theme, value)
  }));
  const prevValueRef = useRef(value);

  const timing = useMemo(() => FLIP_SETTINGS[flipMode] ?? FLIP_SETTINGS.medium, [flipMode]);
  const symbolPool = useMemo(() => {
    const pool = [...(Array.isArray(charset) ? charset : []), "■"];
    return [...new Set(pool)];
  }, [charset]);
  const artColorPool = useMemo(() => {
    const pool = [
      ...(Array.isArray(palette) ? palette : []),
      cell?.artFg,
      cell?.fg
    ].filter(Boolean);
    return [...new Set(pool)];
  }, [palette, cell?.artFg, cell?.fg]);

  useEffect(() => {
    const next = value;
    const prev = prevValueRef.current;
    const targetColor = resolveCellColor(cell, theme, next);
    if (!animate) {
      setDisplay({ char: next, color: targetColor });
      prevValueRef.current = next;
      return;
    }
    if (next === prev) {
      setDisplay((current) =>
        current.char === next && current.color === targetColor
          ? current
          : { char: next, color: targetColor }
      );
      return;
    }

    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      if (tick >= timing.ticks) {
        setDisplay({ char: next, color: targetColor });
        prevValueRef.current = next;
        window.clearInterval(timer);
        return;
      }
      const nextChar = randomChar(symbolPool);
      setDisplay({
        char: nextChar,
        color: isArtChar(nextChar) ? randomColor(artColorPool, cell?.artFg ?? targetColor) : (theme?.textColor ?? targetColor)
      });
    }, timing.ms);

    return () => {
      window.clearInterval(timer);
    };
  }, [value, timing, animate, cell, theme, symbolPool, artColorPool]);

  const cellBg = cell?.bg ?? theme?.cellBg ?? "#181B21";
  const cellEdge = theme?.cellEdge ?? "#30343A";

  return (
    <button
      type="button"
      className={`flap-cell ${isFocused ? "flap-cell-focused" : ""}`}
      style={{
        background: `linear-gradient(180deg, ${cellBg} 0%, ${cellBg} 48%, #111214 49%, ${cellBg} 100%)`,
        borderColor: cellEdge,
        color: display.color,
        textShadow: `0 0 5px ${display.color}90`
      }}
      onClick={isInteractive ? onClick : undefined}
      onContextMenu={isInteractive ? onContextMenu : undefined}
      onMouseDown={isInteractive ? onMouseDown : undefined}
      onMouseEnter={isInteractive ? onMouseEnter : undefined}
      aria-label={`Cell value ${display.char === " " ? "blank" : display.char}`}
    >
      <span className="flap-top" />
      <span className="flap-char">{display.char === " " ? "\u00A0" : display.char}</span>
      <span className="flap-bottom" />
    </button>
  );
}

export default FlapCell;
