// backend/routes/processRoutes.js
import express from "express";
import { fcfs, sjf, priority, roundRobin, listProcesses, addProcess, clearProcesses, runScheduler } from "../controllers/processController.js";

const router = express.Router();

// Your APIs will be available as:
// /api/process/fcfs
// /api/process/sjf
// /api/process/priority
// /api/process/roundrobin

router.post("/fcfs", fcfs);
router.post("/sjf", sjf);
router.post("/priority", priority);
router.post("/roundrobin", roundRobin);

// Frontend-managed process store
router.get("/list", listProcesses);
router.post("/add", addProcess);
router.delete("/clear", clearProcesses);
router.post("/run", runScheduler);

export default router;
