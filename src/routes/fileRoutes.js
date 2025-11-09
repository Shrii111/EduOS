import express from "express";
import {
  getBase,
  list,
  read,
  write,
  mkdir,
  removePath,
  movePath,
  copyPath,
  searchFs,
} from "../controllers/fileController.js";

const router = express.Router();

// Base dir info
router.get("/base", getBase);

// Listing & search
router.get("/list", list);
router.get("/search", searchFs);

// CRUD
router.post("/mkdir", mkdir);
router.post("/write", write);
router.post("/remove", removePath);
router.post("/move", movePath);
router.post("/copy", copyPath);

// Read file
router.get("/read", read);

export default router;
