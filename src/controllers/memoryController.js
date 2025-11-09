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

// 🔹 Paging simulation (FIFO / LRU), coupled with current memory
// Request body: { frameSize: number, policy: "FIFO" | "LRU", refs: number[] }
export const simulatePaging = (req, res) => {
  try {
    const { frameSize = 16, frames = null, policy = "FIFO", refs = [] } = req.body || {};
    const POLICY = String(policy || "").toUpperCase();
    if (!Array.isArray(refs) || refs.length === 0) {
      return res.status(400).json({ error: "refs must be a non-empty array of page numbers" });
    }

    let mode = "frames"; // 'frames' (educational) or 'derived' (coupled)
    let framesUsed = 0;
    let totalFrames = 0;
    let reservedFrames = 0;
    let fs = Number(frameSize);
    let requestedFrames = null;

    if (frames !== null && frames !== undefined && frames !== "") {
      // Educational mode: use requested frame count directly
      requestedFrames = Number(frames);
      if (!Number.isFinite(requestedFrames) || requestedFrames <= 0) {
        return res.status(400).json({ error: "frames must be a positive number" });
      }
      framesUsed = Math.max(1, Math.floor(requestedFrames));
      totalFrames = framesUsed;
      reservedFrames = 0;
      mode = "frames";
    } else {
      // Coupled mode: derive from memory size & frameSize
      if (!Number.isFinite(fs) || fs <= 0) {
        return res.status(400).json({ error: "frameSize must be a positive number" });
      }
      totalFrames = Math.max(1, Math.floor(memorySize / fs));
      const usedByBlocks = memoryBlocks.reduce((acc, b) => acc + b.size, 0);
      reservedFrames = Math.min(totalFrames, Math.floor(usedByBlocks / fs));
      framesUsed = Math.max(0, totalFrames - reservedFrames);
      mode = "derived";
      if (framesUsed === 0) {
        return res.status(400).json({ error: "No frames available for paging (all reserved by allocated blocks)" });
      }
    }

    // Simulator state
    const framesArr = new Array(framesUsed).fill(null); // current content
    const framesOverTime = []; // snapshot after each step
    const events = []; // { step, page, action, evicted? }

    // Helpers per policy
    const inFrames = (p) => framesArr.indexOf(p);
    const fifoQueue = [];
    const lruMap = new Map(); // page -> lastUsedStep

    let hits = 0;
    let faults = 0;

    refs.forEach((page, step) => {
      const idx = inFrames(page);
      if (idx !== -1) {
        // Hit
        hits++;
        events.push({ step, page, action: "hit" });
        if (POLICY === "LRU") lruMap.set(page, step);
      } else {
        // Fault
        faults++;
        // Place into empty frame if any
        let placed = false;
        for (let i = 0; i < framesArr.length; i++) {
          if (framesArr[i] === null) {
            framesArr[i] = page;
            events.push({ step, page, action: "in" });
            if (POLICY === "FIFO") fifoQueue.push(page);
            if (POLICY === "LRU") lruMap.set(page, step);
            placed = true;
            break;
          }
        }
        // Need eviction
        if (!placed) {
          let evictIndex = 0;
          let evictedPage = null;
          if (POLICY === "FIFO") {
            evictedPage = fifoQueue.shift();
            evictIndex = framesArr.indexOf(evictedPage);
          } else if (POLICY === "LRU") {
            // find least recently used among frames
            let minLast = Infinity;
            for (let i = 0; i < framesArr.length; i++) {
              const p = framesArr[i];
              const last = lruMap.has(p) ? lruMap.get(p) : -1;
              if (last < minLast) {
                minLast = last;
                evictIndex = i;
                evictedPage = p;
              }
            }
          } else if (POLICY === "OPTIMAL") {
            // Look ahead to find the page used farthest in the future (or never)
            let farthest = -1;
            for (let i = 0; i < framesArr.length; i++) {
              const p = framesArr[i];
              let nextUse = -1;
              for (let j = step + 1; j < refs.length; j++) {
                if (refs[j] === p) {
                  nextUse = j;
                  break;
                }
              }
              // If never used again, evict immediately
              if (nextUse === -1) {
                evictIndex = i;
                evictedPage = p;
                farthest = Infinity; // sentinel to mark best possible choice
                break;
              }
              if (nextUse > farthest) {
                farthest = nextUse;
                evictIndex = i;
                evictedPage = p;
              }
            }
          }
          // Evict and place new page
          framesArr[evictIndex] = page;
          events.push({ step, page, action: "out", evicted: evictedPage });
          events.push({ step, page, action: "in" });
          if (POLICY === "FIFO") fifoQueue.push(page);
          if (POLICY === "LRU") lruMap.set(page, step);
        }
      }
      framesOverTime.push([...framesArr]);
    });

    const total = refs.length;
    const stats = { hits, faults, faultRate: total ? Number((faults / total).toFixed(2)) : 0 };

    res.json({
      mode,
      requestedFrames,
      frameSize: fs,
      totalFrames,
      reservedFrames,
      availableFrames: framesUsed,
      framesOverTime,
      events,
      stats,
    });
  } catch (e) {
    res.status(500).json({ error: String(e?.message || e) });
  }
};
