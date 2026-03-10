function ControlsPanel({
  scene,
  flipMode,
  rotation,
  toolMode,
  textBrushColor,
  artBrushColor,
  themePresets,
  selectedThemePresetId,
  onSceneSizeChange,
  onCharsetChange,
  onFlipModeChange,
  onRotationChange,
  onToolModeChange,
  onTextBrushColorChange,
  onArtBrushColorChange,
  onThemeChange,
  onPaletteChange,
  onThemePresetChange,
  onOpenPlayer,
  onClearScene,
  pasteText,
  setPasteText,
  onPasteApply
}) {
  return (
    <section className="panel">
      <h2>Board Controls</h2>
      <div className="field-row">
        <label htmlFor="rows">Rows</label>
        <input
          id="rows"
          type="number"
          min="1"
          max="30"
          value={scene.rows}
          onChange={(event) => onSceneSizeChange("rows", Number(event.target.value))}
        />
      </div>
      <div className="field-row">
        <label htmlFor="cols">Cols</label>
        <input
          id="cols"
          type="number"
          min="1"
          max="80"
          value={scene.cols}
          onChange={(event) => onSceneSizeChange("cols", Number(event.target.value))}
        />
      </div>
      <div className="field-row">
        <label htmlFor="flip">Flip</label>
        <select id="flip" value={flipMode} onChange={(event) => onFlipModeChange(event.target.value)}>
          <option value="subtle">Subtle</option>
          <option value="medium">Medium</option>
          <option value="dramatic">Dramatic</option>
        </select>
      </div>
      <div className="field-row">
        <label htmlFor="charset">Charset</label>
        <input
          id="charset"
          type="text"
          value={scene.charset.join("")}
          onChange={(event) => onCharsetChange(event.target.value)}
        />
      </div>
      <h3>Colors</h3>
      <div className="field-row">
        <label htmlFor="themePreset">Preset</label>
        <select id="themePreset" value={selectedThemePresetId} onChange={(event) => onThemePresetChange(event.target.value)}>
          <option value="custom">Custom</option>
          {themePresets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field-row">
        <label htmlFor="themeBoard">Board</label>
        <input
          id="themeBoard"
          type="color"
          value={scene.theme.boardBg}
          onChange={(event) => onThemeChange("boardBg", event.target.value)}
        />
      </div>
      <div className="field-row">
        <label htmlFor="themeCell">Cell</label>
        <input
          id="themeCell"
          type="color"
          value={scene.theme.cellBg}
          onChange={(event) => onThemeChange("cellBg", event.target.value)}
        />
      </div>
      <div className="field-row">
        <label htmlFor="themeEdge">Cell Edge</label>
        <input
          id="themeEdge"
          type="color"
          value={scene.theme.cellEdge}
          onChange={(event) => onThemeChange("cellEdge", event.target.value)}
        />
      </div>
      <div className="field-row">
        <label htmlFor="themeText">Default Text</label>
        <input
          id="themeText"
          type="color"
          value={scene.theme.textColor}
          onChange={(event) => onThemeChange("textColor", event.target.value)}
        />
      </div>
      <h3>Tools</h3>
      <div className="field-row">
        <label htmlFor="toolMode">Mode</label>
        <select id="toolMode" value={toolMode} onChange={(event) => onToolModeChange(event.target.value)}>
          <option value="text">Text</option>
          <option value="art">Art Squares</option>
        </select>
      </div>
      <div className="field-row">
        <label htmlFor="textBrush">Text Brush</label>
        <input
          id="textBrush"
          type="color"
          value={textBrushColor}
          onChange={(event) => onTextBrushColorChange(event.target.value)}
        />
      </div>
      <div className="field-row">
        <label htmlFor="artBrush">Art Brush</label>
        <input
          id="artBrush"
          type="color"
          value={artBrushColor}
          onChange={(event) => onArtBrushColorChange(event.target.value)}
        />
      </div>
      <div className="field-row">
        <label htmlFor="palette">Palette</label>
        <input
          id="palette"
          type="text"
          value={scene.palette.join(",")}
          onChange={(event) => onPaletteChange(event.target.value)}
        />
      </div>
      <div className="palette-row">
        {scene.palette.map((color) => (
          <button
            key={color}
            type="button"
            className="palette-swatch"
            style={{ backgroundColor: color }}
            onClick={() => {
              onTextBrushColorChange(color);
              onArtBrushColorChange(color);
            }}
            aria-label={`Use ${color}`}
          />
        ))}
      </div>
      <h3>Rotation</h3>
      <div className="field-row">
        <label htmlFor="rotationEnabled">Enabled</label>
        <input
          id="rotationEnabled"
          type="checkbox"
          checked={rotation.enabled}
          onChange={(event) => onRotationChange({ enabled: event.target.checked })}
        />
      </div>
      <div className="field-row">
        <label htmlFor="interval">Interval (s)</label>
        <input
          id="interval"
          type="number"
          min="2"
          max="3600"
          value={rotation.intervalSec}
          onChange={(event) => onRotationChange({ intervalSec: Number(event.target.value) })}
        />
      </div>
      <div className="button-row">
        <button type="button" onClick={onClearScene}>
          Clear Scene
        </button>
        <button type="button" onClick={onOpenPlayer}>
          Open Player
        </button>
      </div>
      <h3>Bulk Fill</h3>
      <textarea
        value={pasteText}
        onChange={(event) => setPasteText(event.target.value)}
        rows={4}
        placeholder="Paste text to fill row-by-row"
      />
      <button type="button" onClick={onPasteApply}>
        Apply Pasted Text
      </button>
    </section>
  );
}

export default ControlsPanel;
