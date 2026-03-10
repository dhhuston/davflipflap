import { useEffect, useMemo, useState } from "react";
import FlapBoard from "../components/FlapBoard";
import { loadState, sanitizeIncomingState } from "../lib/storage";
import { createWsClient } from "../lib/wsClient";

function PlayerPage() {
  const [appState, setAppState] = useState(() => loadState());
  const [displaySceneId, setDisplaySceneId] = useState(() => loadState().activeSceneId);

  useEffect(() => {
    const client = createWsClient({
      onStateSync: (incoming) => {
        setAppState(sanitizeIncomingState(incoming));
      }
    });
    return () => client.close();
  }, []);

  useEffect(() => {
    setDisplaySceneId((prev) => {
      if (prev && appState.scenes.some((scene) => scene.id === prev)) {
        return prev;
      }
      return appState.activeSceneId;
    });
  }, [appState.activeSceneId, appState.scenes]);

  useEffect(() => {
    if (!appState.rotation.enabled) {
      setDisplaySceneId(appState.activeSceneId);
      return undefined;
    }

    const order = appState.rotation.sceneOrder.filter((id) => appState.scenes.some((scene) => scene.id === id));
    const cycle = order.length > 0 ? order : [appState.activeSceneId];
    setDisplaySceneId(appState.activeSceneId);

    const timer = window.setInterval(() => {
      setDisplaySceneId((prev) => {
        const current = cycle.includes(prev) ? prev : appState.activeSceneId;
        const idx = cycle.indexOf(current);
        const nextIdx = (idx + 1) % cycle.length;
        return cycle[nextIdx];
      });
    }, appState.rotation.intervalSec * 1000);

    return () => window.clearInterval(timer);
  }, [appState.activeSceneId, appState.rotation.enabled, appState.rotation.intervalSec, appState.rotation.sceneOrder, appState.scenes]);

  const scene = useMemo(
    () => appState.scenes.find((item) => item.id === displaySceneId) ?? appState.scenes[0],
    [appState.scenes, displaySceneId]
  );

  function handleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  return (
    <main className="player-layout">
      <header className="player-header">
        <div>
          <strong>ASCII Split-Flap Player</strong>
          <span>{scene?.name ?? "No scene"}</span>
        </div>
        <button type="button" onClick={handleFullscreen}>
          Fullscreen
        </button>
      </header>
      <section className="player-board-wrap">
        {scene ? <FlapBoard scene={scene} flipMode={appState.flipMode} /> : null}
      </section>
    </main>
  );
}

export default PlayerPage;
