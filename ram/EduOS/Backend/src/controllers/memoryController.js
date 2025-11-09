let memorySize = 256; // total memory size
let blocks = [];      // memory blocks

// Helper: compact memory
function compactMemory() {
  let currentStart = 0;
  blocks.sort((a, b) => a.start - b.start);
  for (let block of blocks) {
    block.start = currentStart;
    currentStart += block.size;
  }
  const free = memorySize - currentStart;
  console.log(`[MEMORY] Memory compacted, free space = ${free}`);
}

// ✅ Allocate memory
export function allocateMemory(req, res) {
  const { pid, size } = req.body;
  if (!pid || !size) {
    return res.status(400).json({ error: "pid and size required" });
  }

  let start = 0;
  for (let block of blocks) {
    const gap = block.start - start;
    if (gap >= size) break;
    start = block.start + block.size;
  }

  if (start + size > memorySize) {
    // try compact
    compactMemory();
    start = 0;
    for (let block of blocks) {
      const gap = block.start - start;
      if (gap >= size) break;
      start = block.start + block.size;
    }
    if (start + size > memorySize) {
      console.log(`[MEMORY] ❌ Allocation failed for PID ${pid}, size ${size}`);
      return res.status(400).json({ error: "Not enough memory" });
    }
  }

  blocks.push({ pid, size, start });
  console.log(`[MEMORY] Allocated PID ${pid}, size ${size}, start ${start}`);
  return res.json({ success: true, blocks });
}

// ✅ Free memory
export function freeMemory(req, res) {
  const { pid } = req.body;
  const before = blocks.length;
  blocks = blocks.filter((b) => b.pid !== pid);
  if (blocks.length < before) {
    console.log(`[MEMORY] Freed memory for PID ${pid}`);
    return res.json({ success: true, blocks });
  } else {
    return res.status(404).json({ error: "PID not found" });
  }
}

// ✅ Get memory table
export function getMemoryTable(req, res) {
  return res.json({
    memorySize,
    blocks,
  });
}

// ✅ Reset memory
export function resetMemory(req, res) {
  blocks = [];
  console.log("[MEMORY] Reset all memory blocks");
  return res.json({ success: true });
}
