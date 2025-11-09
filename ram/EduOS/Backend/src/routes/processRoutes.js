import express from "express";
import {
  addProcess,
  listProcesses,
  runScheduler,
  clearProcesses,
} from "../controllers/processController.js";

const router = express.Router();

/**
 * @route   POST /api/process/add
 * @desc    Add a new process
 */
router.post("/add", addProcess);

/**
 * @route   GET /api/process/list
 * @desc    List all added processes
 */
router.get("/list", listProcesses);

/**
 * @route   POST /api/process/run
 * @desc    Run scheduling algorithm (FCFS, SJF, PRIORITY, RR)
 */
router.post("/run", runScheduler);

/**
 * @route   DELETE /api/process/clear
 * @desc    Clear all processes
 */
router.delete("/clear", clearProcesses);

export default router;
