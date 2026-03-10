function ScenePanel({
  scenes,
  activeSceneId,
  onActivateScene,
  onAddScene,
  onDuplicateScene,
  onDeleteScene,
  onRenameScene,
  rotationOrder,
  onMoveRotationScene
}) {
  return (
    <section className="panel">
      <h2>Scenes</h2>
      <div className="scene-actions">
        <button type="button" onClick={onAddScene}>
          Add
        </button>
        <button type="button" onClick={onDuplicateScene}>
          Duplicate
        </button>
        <button type="button" onClick={onDeleteScene} disabled={scenes.length <= 1}>
          Delete
        </button>
      </div>
      <ul className="scene-list">
        {scenes.map((scene) => (
          <li key={scene.id} className={scene.id === activeSceneId ? "scene-active" : ""}>
            <button type="button" onClick={() => onActivateScene(scene.id)}>
              {scene.name}
            </button>
            <input
              type="text"
              value={scene.name}
              onChange={(event) => onRenameScene(scene.id, event.target.value)}
              aria-label={`Rename ${scene.name}`}
            />
          </li>
        ))}
      </ul>
      <h3>Rotation Order</h3>
      <ul className="order-list">
        {rotationOrder.map((sceneId, idx) => {
          const scene = scenes.find((item) => item.id === sceneId);
          if (!scene) {
            return null;
          }
          return (
            <li key={sceneId}>
              <span>{scene.name}</span>
              <div className="order-buttons">
                <button type="button" onClick={() => onMoveRotationScene(sceneId, -1)} disabled={idx === 0}>
                  Up
                </button>
                <button
                  type="button"
                  onClick={() => onMoveRotationScene(sceneId, 1)}
                  disabled={idx === rotationOrder.length - 1}
                >
                  Down
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ScenePanel;
