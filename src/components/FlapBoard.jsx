import { useEffect, useMemo, useRef, useState } from "react";
import FlapCell from "./FlapCell";

const CELL_ASPECT = 1.45;

function computeBoardSize(containerWidth, containerHeight, rows, cols) {
  if (!containerWidth || !containerHeight || !rows || !cols) {
    return { boardWidth: 0, boardHeight: 0 };
  }
  const ratio = (cols * CELL_ASPECT) / rows;
  let boardWidth = containerWidth;
  let boardHeight = boardWidth / ratio;

  if (boardHeight > containerHeight) {
    boardHeight = containerHeight;
    boardWidth = boardHeight * ratio;
  }
  return { boardWidth, boardHeight };
}

function FlapBoard({
  scene,
  flipMode,
  animate = true,
  isInteractive = false,
  focusedCell,
  onCellClick,
  onCellContext,
  onCellMouseDown,
  onCellMouseEnter,
  onKeyDown
}) {
  const containerRef = useRef(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return undefined;
    }
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }
      setBounds({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const rows = scene?.rows ?? 1;
  const cols = scene?.cols ?? 1;
  const { boardWidth, boardHeight } = useMemo(
    () => computeBoardSize(bounds.width, bounds.height, rows, cols),
    [bounds.height, bounds.width, cols, rows]
  );

  return (
    <div className="board-viewport" ref={containerRef} style={{ background: scene?.theme?.boardBg ?? "#101318" }}>
      <div
        className="board"
        style={{
          width: `${boardWidth}px`,
          height: `${boardHeight}px`,
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`
        }}
        tabIndex={isInteractive ? 0 : -1}
        onKeyDown={onKeyDown}
      >
        {scene.grid.map((row, rIdx) =>
          row.map((value, cIdx) => (
            <FlapCell
              key={`${rIdx}-${cIdx}`}
              cell={value}
              charset={scene.charset}
              palette={scene.palette}
              theme={scene.theme}
              flipMode={flipMode}
              animate={animate}
              isInteractive={isInteractive}
              isFocused={focusedCell?.row === rIdx && focusedCell?.col === cIdx}
              onClick={() => onCellClick?.(rIdx, cIdx)}
              onContextMenu={(event) => onCellContext?.(event, rIdx, cIdx)}
              onMouseDown={(event) => onCellMouseDown?.(event, rIdx, cIdx)}
              onMouseEnter={(event) => onCellMouseEnter?.(event, rIdx, cIdx)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default FlapBoard;
