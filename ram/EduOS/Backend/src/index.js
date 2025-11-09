import express from "express";
import cors from "cors";

// Import Routes
import processRoutes from "./routes/processRoutes.js";
import memoryRoutes from "./routes/memoryRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import deadlockRoutes from "./routes/deadlockRoutes.js";
import monitorRoutes from "./routes/monitorRoutes.js";

const app = express();

// ✅ Middleware
app.use(
  cors({
    origin: "http://localhost:5173", // React frontend
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

// ✅ Mount routes with /api prefix
app.use("/api/process", processRoutes);
app.use("/api/memory", memoryRoutes);
app.use("/api/file", fileRoutes);
app.use("/api/deadlock", deadlockRoutes);
app.use("/api/monitor", monitorRoutes);

// ✅ Health check route
app.get("/", (req, res) => {
  res.json({ msg: "EduOS Backend running 🚀" });
});

// ✅ Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
