import express from "express";
import { getLogs, clearLogs } from "../controllers/monitorController.js";

const router = express.Router();

router.get("/logs", getLogs);
router.delete("/logs", clearLogs);

export default router;
