// backend/routes/processRoutes.js
import express from "express";
import { fcfs, sjf, priority, roundRobin } from "../controllers/processController.js";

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
router.post("/add", addProcess);

export default router;
