import { Navigate, Route, Routes } from "react-router-dom";
import EditorPage from "./routes/EditorPage";
import PlayerPage from "./routes/PlayerPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<EditorPage />} />
      <Route path="/player" element={<PlayerPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
