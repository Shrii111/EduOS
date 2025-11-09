// backend/controllers/processController.js

// Helper function to calculate averages and response
const calculateResults = (processes) => {
  const n = processes.length;
  const totalWT = processes.reduce((sum, p) => sum + p.waitingTime, 0);
  const totalTAT = processes.reduce((sum, p) => sum + p.turnaroundTime, 0);

  return {
    processes,
    avgWT: (totalWT / n).toFixed(2),
    avgTAT: (totalTAT / n).toFixed(2),
  };
};

// In-memory process store for frontend interactions
let processStore = [];
let nextPid = 1;

// List all processes
const listProcesses = (req, res) => {
  res.json(processStore);
};

// Add a new process
const addProcess = (req, res) => {
  const { arrival = 0, burst, priority = 1 } = req.body || {};
  if (typeof burst !== "number" || burst <= 0) {
    return res.status(400).json({ error: "Burst time must be a positive number" });
  }
  const proc = {
    pid: nextPid++,
    arrival: Number(arrival) || 0,
    burst: Number(burst),
    priority: Number(priority) || 1,
  };
  processStore.push(proc);
  res.json({ msg: "✅ Process added", process: proc });
};

// Clear all processes
const clearProcesses = (req, res) => {
  processStore = [];
  nextPid = 1;
  res.json({ msg: "🗑️ Cleared all processes" });
};

// Run selected scheduling algorithm on current store
const runScheduler = (req, res) => {
  const { algorithm, quantum = 2 } = req.body || {};
  if (!algorithm) return res.status(400).json({ error: "algorithm is required" });

  // Map to shapes used by algorithms below
  const base = processStore.map((p) => ({
    pid: p.pid,
    arrivalTime: p.arrival,
    burstTime: p.burst,
    priority: p.priority,
  }));

  const clone = (arr) => arr.map((p) => ({ ...p }));

  let result;
  switch (algorithm) {
    case "FCFS": {
      let processes = clone(base);
      processes.sort((a, b) => a.arrivalTime - b.arrivalTime);
      let currentTime = 0;
      processes.forEach((p) => {
        if (currentTime < p.arrivalTime) currentTime = p.arrivalTime;
        p.startTime = currentTime;
        p.completionTime = currentTime + p.burstTime;
        p.turnaroundTime = p.completionTime - p.arrivalTime;
        p.waitingTime = p.turnaroundTime - p.burstTime;
        currentTime = p.completionTime;
      });
      result = calculateResults(processes);
      break;
    }
    case "SJF": {
      let processes = clone(base);
      let completed = [];
      let time = 0;
      while (completed.length < processes.length) {
        const ready = processes
          .filter((p) => !completed.includes(p) && p.arrivalTime <= time)
          .sort((a, b) => a.burstTime - b.burstTime);
        if (ready.length === 0) {
          time++;
          continue;
        }
        const current = ready[0];
        current.startTime = time;
        time += current.burstTime;
        current.completionTime = time;
        current.turnaroundTime = current.completionTime - current.arrivalTime;
        current.waitingTime = current.turnaroundTime - current.burstTime;
        completed.push(current);
      }
      result = calculateResults(completed);
      break;
    }
    case "PRIORITY": {
      let processes = clone(base);
      let completed = [];
      let time = 0;
      while (completed.length < processes.length) {
        const ready = processes
          .filter((p) => !completed.includes(p) && p.arrivalTime <= time)
          .sort((a, b) => a.priority - b.priority);
        if (ready.length === 0) {
          time++;
          continue;
        }
        const current = ready[0];
        current.startTime = time;
        time += current.burstTime;
        current.completionTime = time;
        current.turnaroundTime = current.completionTime - current.arrivalTime;
        current.waitingTime = current.turnaroundTime - current.burstTime;
        completed.push(current);
      }
      result = calculateResults(completed);
      break;
    }
    case "RR": {
      if (typeof quantum !== "number" || quantum <= 0) {
        return res.status(400).json({ error: "Quantum must be a positive number" });
      }
      let processes = clone(base).map((p) => ({ ...p, remainingTime: p.burstTime }));
      let queue = [];
      let time = 0;
      let completed = [];
      queue.push(...processes.filter((p) => p.arrivalTime === 0));
      while (completed.length < processes.length) {
        const ready = processes.filter(
          (p) => p.arrivalTime <= time && !completed.includes(p) && !queue.includes(p)
        );
        queue.push(...ready);
        if (queue.length === 0) {
          time++;
          continue;
        }
        const current = queue.shift();
        if (current.startTime === undefined) current.startTime = time;
        const execTime = Math.min(current.remainingTime, quantum);
        current.remainingTime -= execTime;
        time += execTime;
        if (current.remainingTime === 0) {
          current.completionTime = time;
          current.turnaroundTime = current.completionTime - current.arrivalTime;
          current.waitingTime = current.turnaroundTime - current.burstTime;
          completed.push(current);
        } else {
          queue.push(current);
        }
      }
      result = calculateResults(completed);
      break;
    }
    default:
      return res.status(400).json({ error: "Unsupported algorithm" });
  }

  res.json(result);
};

// 🧮 FCFS Scheduling
const fcfs = (req, res) => {
  let processes = req.body.processes.map((p) => ({ ...p }));
  processes.sort((a, b) => a.arrivalTime - b.arrivalTime);

  let currentTime = 0;
  processes.forEach((p) => {
    if (currentTime < p.arrivalTime) currentTime = p.arrivalTime;
    p.startTime = currentTime;
    p.completionTime = currentTime + p.burstTime;
    p.turnaroundTime = p.completionTime - p.arrivalTime;
    p.waitingTime = p.turnaroundTime - p.burstTime;
    currentTime = p.completionTime;
  });

  res.json(calculateResults(processes));
};

// 🧮 SJF (Non-preemptive)
const sjf = (req, res) => {
  let processes = req.body.processes.map((p) => ({ ...p }));
  let completed = [];
  let time = 0;

  while (completed.length < processes.length) {
    const ready = processes
      .filter((p) => !completed.includes(p) && p.arrivalTime <= time)
      .sort((a, b) => a.burstTime - b.burstTime);

    if (ready.length === 0) {
      time++;
      continue;
    }

    const current = ready[0];
    current.startTime = time;
    time += current.burstTime;
    current.completionTime = time;
    current.turnaroundTime = current.completionTime - current.arrivalTime;
    current.waitingTime = current.turnaroundTime - current.burstTime;
    completed.push(current);
  }

  res.json(calculateResults(completed));
};

// 🧮 Priority Scheduling (Lower number = higher priority)
const priority = (req, res) => {
  let processes = req.body.processes.map((p) => ({ ...p }));
  let completed = [];
  let time = 0;

  while (completed.length < processes.length) {
    const ready = processes
      .filter((p) => !completed.includes(p) && p.arrivalTime <= time)
      .sort((a, b) => a.priority - b.priority);

    if (ready.length === 0) {
      time++;
      continue;
    }

    const current = ready[0];
    current.startTime = time;
    time += current.burstTime;
    current.completionTime = time;
    current.turnaroundTime = current.completionTime - current.arrivalTime;
    current.waitingTime = current.turnaroundTime - current.burstTime;
    completed.push(current);
  }

  res.json(calculateResults(completed));
};

// 🧮 Round Robin Scheduling
const roundRobin = (req, res) => {
  let { processes, quantum } = req.body;
  processes = processes.map((p) => ({ ...p, remainingTime: p.burstTime }));
  let queue = [];
  let time = 0;
  let completed = [];

  queue.push(...processes.filter((p) => p.arrivalTime === 0));

  while (completed.length < processes.length) {
    const ready = processes.filter(
      (p) => p.arrivalTime <= time && !completed.includes(p) && !queue.includes(p)
    );
    queue.push(...ready);

    if (queue.length === 0) {
      time++;
      continue;
    }

    const current = queue.shift();

    if (current.startTime === undefined) current.startTime = time;

    const execTime = Math.min(current.remainingTime, quantum);
    current.remainingTime -= execTime;
    time += execTime;

    if (current.remainingTime === 0) {
      current.completionTime = time;
      current.turnaroundTime = current.completionTime - current.arrivalTime;
      current.waitingTime = current.turnaroundTime - current.burstTime;
      completed.push(current);
    } else {
      queue.push(current);
    }
  }

  res.json(calculateResults(completed));
};

export { fcfs, sjf, priority, roundRobin, listProcesses, addProcess, clearProcesses, runScheduler };
