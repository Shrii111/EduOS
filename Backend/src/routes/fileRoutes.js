import express from "express";

const router = express.Router();

// File System APIs
router.post("/operate", (req, res) => res.json({ msg: "File Operation API (TODO)" }));
router.get("/directory", (req, res) => res.json({ msg: "Directory View API (TODO)" }));
router.get("/table", (req, res) => res.json({ msg: "File Allocation Table API (TODO)" }));

export default router;
