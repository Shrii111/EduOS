import { logEvent } from "./monitorController.js";  // ✅ Add this at the top

let memorySize = 256;
let memoryBlocks = []; // { pid, start, size }

// 🔹 Calculate fragmentation
function calculateFragmentation() {
  let freeSpaces = [];
  let lastEnd = 0;

  memoryBlocks.sort((a, b) => a.start - b.start);

  for (let block of memoryBlocks) {
    if (block.start > lastEnd) {
      freeSpaces.push({ start: lastEnd, size: block.start - lastEnd });
    }
    lastEnd = block.start + block.size;
  }

  if (lastEnd < memorySize) {
    freeSpaces.push({ start: lastEnd, size: memorySize - lastEnd });
  }

  const external = freeSpaces.reduce((acc, s) => acc + s.size, 0);
  const internal = 0; // For now, we allocate exactly requested

  return { internal, external, freeSpaces };
}

export const configureMemory = (req, res) => {
  const { size } = req.body;
  if (size) {
    memorySize = Number(size);
    memoryBlocks = [];
    logEvent("MEMORY", `Memory configured: ${memorySize} units`);
    res.json({ msg: `Memory configured: ${memorySize} units` });
  } else {
    res.json({ msg: `Memory already set to default: ${memorySize} units` });
  }
};

export const allocateMemory = (req, res) => {
  const { pid, size, strategy = "firstFit" } = req.body;
  const blockSize = Number(size);

  if (blockSize > memorySize) {
    logEvent("MEMORY", `Allocation failed for PID ${pid}, size ${blockSize} (Process too large for memory).`);
    return res.status(400).json({ error: "Process too large for memory" });
  }

  let start = null;

  // Sort blocks
  memoryBlocks.sort((a, b) => a.start - b.start);

  // Find free spaces
  let freeSpaces = [];
  let lastEnd = 0;
  for (let block of memoryBlocks) {
    if (block.start > lastEnd) {
      freeSpaces.push({ start: lastEnd, size: block.start - lastEnd });
    }
    lastEnd = block.start + block.size;
  }
  if (lastEnd < memorySize) {
    freeSpaces.push({ start: lastEnd, size: memorySize - lastEnd });
  }

  // Strategy
  if (strategy === "firstFit") {
    let space = freeSpaces.find(s => s.size >= blockSize);
    if (space) start = space.start;
  } else if (strategy === "bestFit") {
    let space = freeSpaces.filter(s => s.size >= blockSize).sort((a, b) => a.size - b.size)[0];
    if (space) start = space.start;
  } else if (strategy === "worstFit") {
    let space = freeSpaces.filter(s => s.size >= blockSize).sort((a, b) => b.size - a.size)[0];
    if (space) start = space.start;
  }

  if (start === null) {
    logEvent("MEMORY", `Allocation failed for PID ${pid}, size ${blockSize} (Not enough memory - fragmented).`);
    return res.status(400).json({ error: "Not enough memory (fragmented)" });
  }

  const newBlock = { pid, start, size: blockSize };
  memoryBlocks.push(newBlock);
  memoryBlocks.sort((a, b) => a.start - b.start);

  logEvent("MEMORY", `Allocated PID ${pid}, size ${blockSize}, start ${start}`);
  res.json({ msg: "Memory allocated", block: newBlock });
};

export const deallocateMemory = (req, res) => {
  const { pid } = req.body;
  memoryBlocks = memoryBlocks.filter(block => block.pid !== pid);

  logEvent("MEMORY", `Freed memory for PID ${pid}`);
  res.json({ msg: `Memory freed for PID ${pid}` });
};

export const viewMemoryTable = (req, res) => {
  const { internal, external, freeSpaces } = calculateFragmentation();

  res.json({
    memorySize,
    blocks: memoryBlocks,
    fragmentation: { internal, external, freeSpaces }
  });
};

// 🔹 Compact memory (defragmentation)
export const compactMemory = (req, res) => {
  let currentStart = 0;
  memoryBlocks.sort((a, b) => a.start - b.start);

  memoryBlocks = memoryBlocks.map(block => {
    const newBlock = { ...block, start: currentStart };
    currentStart += block.size;
    return newBlock;
  });

  logEvent("MEMORY", `Memory compacted, free space = ${memorySize - currentStart}`);
  res.json({
    msg: "Memory compacted successfully",
    blocks: memoryBlocks,
    freeSpace: memorySize - currentStart
  });
};

export const resetMemory = (req, res) => {
  memorySize = 256;
  memoryBlocks = [];
  logEvent("MEMORY", `Memory reset to default (${memorySize} units)`);
  res.json({ msg: `Memory reset to default (${memorySize} units)` });
};

export const defragmentMemory = (req, res) => {
  memoryBlocks.sort((a, b) => a.start - b.start);

  let currentStart = 0;
  for (let block of memoryBlocks) {
    if (block.start !== currentStart) {
      block.start = currentStart;
    }
    currentStart += block.size;
  }

  logEvent("MEMORY", `Memory defragmented, free space = ${memorySize - currentStart}`);
  res.json({
    msg: "Memory defragmented",
    memorySize,
    blocks: memoryBlocks
  });
};
