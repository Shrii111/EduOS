import express from "express";
import { getHistory, addAttempt } from "../controllers/quizController.js";

const router = express.Router();

router.get("/history", getHistory);
router.post("/attempt", addAttempt);

export default router;
