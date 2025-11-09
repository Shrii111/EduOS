import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./LandingPage";
import MemoryManagerPage from "./MemoryManagerPage";
import Dashboard from "./Dashboard"; // <-- add this
import DeadlockSimulatorPage from "./DeadlockSimulatorPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/memory-manager" element={<MemoryManagerPage />} />
        <Route path="/dashboard" element={<Dashboard />} /> {/* <-- important */}
        <Route path="/deadlock" element={<DeadlockSimulatorPage />} />
      </Routes>
    </Router>
  );
}

export default App;
