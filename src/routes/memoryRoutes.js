import express from "express";
import {
  configureMemory,
  allocateMemory,
  deallocateMemory,
  viewMemoryTable,
  resetMemory,
  defragmentMemory,
  compactMemory,   // <-- import
  simulatePaging
} from "../controllers/memoryController.js";

const router = express.Router();

router.post("/configure", configureMemory);
router.post("/allocate", allocateMemory);
router.post("/free", deallocateMemory);
router.get("/table", viewMemoryTable);
router.post("/reset", resetMemory);
router.post("/defragment", defragmentMemory);


// 🔹 New compaction API
router.post("/compact", compactMemory);

// 🔹 Paging simulation API
router.post("/paging/simulate", simulatePaging);

export default router;
