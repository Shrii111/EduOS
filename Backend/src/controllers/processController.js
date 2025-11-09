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

export { fcfs, sjf, priority, roundRobin };
