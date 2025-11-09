import express from "express";

const router = express.Router();

// Deadlock Manager APIs
router.post("/check", (req, res) => res.json({ msg: "Deadlock Check API (TODO)" }));

export default router;
