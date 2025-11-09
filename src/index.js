import express from "express";
import cors from "cors";

// Import Routes
import processRoutes from "./routes/processRoutes.js";
import memoryRoutes from "./routes/memoryRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import deadlockRoutes from "./routes/deadlockRoutes.js";
import monitorRoutes from "./routes/monitorRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Mount routes with /api prefix
app.use("/api/process", processRoutes);
app.use("/api/memory", memoryRoutes);
app.use("/api/file", fileRoutes);
app.use("/api/deadlock", deadlockRoutes);
app.use("/api/monitor", monitorRoutes);
app.use("/api/quiz", quizRoutes);

app.get("/debug", (req, res) => {
  res.json({ routes: app._router.stack.map(r => r.route && r.route.path).filter(Boolean) });
});

// Default route
app.get("/", (req, res) => {
  res.json({ msg: "EduOS Backend running 🚀" });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
