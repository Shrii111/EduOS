import express from "express";
import {
  allocateMemory,
  freeMemory,
  getMemoryTable,
  resetMemory,
} from "../controllers/memoryController.js";

const router = express.Router();

// Debug log to confirm routes are loaded
console.log("📦 memoryRoutes loaded");

// ✅ Test route
router.get("/ping", (req, res) => {
  console.log("🔥 /api/memory/ping hit");
  res.json({ msg: "Memory routes alive 🚀" });
});

// ✅ Actual memory routes
router.post("/allocate", allocateMemory);
router.post("/free", freeMemory);
router.get("/table", getMemoryTable);
router.post("/reset", resetMemory);

export default router;
