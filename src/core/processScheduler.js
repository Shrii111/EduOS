// ✅ First Come First Serve (FCFS)
export function fcfs(processes) {
  let time = 0, gantt = [];
  let n = processes.length;
  let results = [];
  let waiting = 0, turnaround = 0;

  let procs = JSON.parse(JSON.stringify(processes));
  procs.sort((a, b) => a.arrival - b.arrival);

  procs.forEach(p => {
    if (time < p.arrival) time = p.arrival; // CPU idle
    let start = time;
    let completion = start + p.burst;
    let tat = completion - p.arrival;
    let wt = tat - p.burst;

    gantt.push({ pid: p.pid, start, end: completion });
    results.push({ ...p, completion, turnaround: tat, waiting: wt });

    waiting += wt;
    turnaround += tat;
    time = completion;
  });

  return {
    processes: results,
    gantt,
    avgWaiting: waiting / n,
    avgTurnaround: turnaround / n
  };
}

// ✅ Shortest Job First (SJF - Non-Preemptive)
export function sjf(processes) {
  let time = 0, gantt = [];
  let n = processes.length;
  let results = [];
  let waiting = 0, turnaround = 0;

  let procs = JSON.parse(JSON.stringify(processes));
  procs.sort((a, b) => a.arrival - b.arrival);

  let completed = [];
  while (completed.length < n) {
    let available = procs.filter(p => !completed.includes(p) && p.arrival <= time);
    if (available.length === 0) {
      time = procs.find(p => !completed.includes(p)).arrival;
      continue;
    }
    available.sort((a, b) => a.burst - b.burst);
    let p = available[0];

    let start = time;
    let completion = start + p.burst;
    let tat = completion - p.arrival;
    let wt = tat - p.burst;

    gantt.push({ pid: p.pid, start, end: completion });
    results.push({ ...p, completion, turnaround: tat, waiting: wt });

    waiting += wt;
    turnaround += tat;
    time = completion;
    completed.push(p);
  }

  return {
    processes: results,
    gantt,
    avgWaiting: waiting / n,
    avgTurnaround: turnaround / n
  };
}

// ✅ Priority Scheduling (Non-Preemptive)
export function priorityScheduling(processes) {
  let time = 0, gantt = [];
  let n = processes.length;
  let results = [];
  let waiting = 0, turnaround = 0;

  let procs = JSON.parse(JSON.stringify(processes));
  procs.sort((a, b) => a.arrival - b.arrival);

  let completed = [];
  while (completed.length < n) {
    let available = procs.filter(p => !completed.includes(p) && p.arrival <= time);
    if (available.length === 0) {
      time = procs.find(p => !completed.includes(p)).arrival;
      continue;
    }
    available.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival);
    let p = available[0];

    let start = time;
    let completion = start + p.burst;
    let tat = completion - p.arrival;
    let wt = tat - p.burst;

    gantt.push({ pid: p.pid, start, end: completion });
    results.push({ ...p, completion, turnaround: tat, waiting: wt });

    waiting += wt;
    turnaround += tat;
    time = completion;
    completed.push(p);
  }

  return {
    processes: results,
    gantt,
    avgWaiting: waiting / n,
    avgTurnaround: turnaround / n
  };
}

// ✅ Round Robin (Preemptive)
export function roundRobin(processes, quantum = 2) {
  let time = 0, gantt = [];
  let n = processes.length;
  let results = [];
  let waiting = {}, turnaround = {}, completion = {};
  let remaining = {};
  
  let procs = JSON.parse(JSON.stringify(processes));
  procs.forEach(p => { remaining[p.pid] = p.burst; });

  let queue = [];
  let visited = new Set();

  while (Object.values(remaining).some(r => r > 0)) {
    procs.forEach(p => {
      if (p.arrival <= time && !visited.has(p.pid)) {
        queue.push(p);
        visited.add(p.pid);
      }
    });

    if (queue.length === 0) {
      time++;
      continue;
    }

    let p = queue.shift();
    let exec = Math.min(quantum, remaining[p.pid]);
    let start = time;
    time += exec;
    remaining[p.pid] -= exec;

    gantt.push({ pid: p.pid, start, end: time });

    procs.forEach(q => {
      if (q.arrival <= time && !visited.has(q.pid)) {
        queue.push(q);
        visited.add(q.pid);
      }
    });

    if (remaining[p.pid] > 0) {
      queue.push(p);
    } else {
      completion[p.pid] = time;
      turnaround[p.pid] = completion[p.pid] - p.arrival;
      waiting[p.pid] = turnaround[p.pid] - p.burst;
    }
  }

  let resultsArr = procs.map(p => ({
    ...p,
    completion: completion[p.pid],
    turnaround: turnaround[p.pid],
    waiting: waiting[p.pid]
  }));

  let avgWaiting = procs.reduce((sum, p) => sum + waiting[p.pid], 0) / n;
  let avgTurnaround = procs.reduce((sum, p) => sum + turnaround[p.pid], 0) / n;

  return { processes: resultsArr, gantt, avgWaiting, avgTurnaround };
}

// ✅ Shortest Remaining Time First (SRTF - Preemptive)
export function srtf(processes) {
  let time = 0, gantt = [];
  let n = processes.length;
  let results = [];
  let remaining = {};
  let completion = {}, waiting = {}, turnaround = {};

  let procs = JSON.parse(JSON.stringify(processes));
  procs.forEach(p => { remaining[p.pid] = p.burst; });

  let lastPid = null;

  while (Object.values(remaining).some(r => r > 0)) {
    let available = procs.filter(p => p.arrival <= time && remaining[p.pid] > 0);
    if (available.length === 0) {
      time++;
      continue;
    }

    available.sort((a, b) => remaining[a.pid] - remaining[b.pid] || a.arrival - b.arrival);
    let p = available[0];

    if (lastPid !== p.pid) {
      if (lastPid !== null && gantt[gantt.length - 1].end === undefined) {
        gantt[gantt.length - 1].end = time;
      }
      gantt.push({ pid: p.pid, start: time });
      lastPid = p.pid;
    }

    remaining[p.pid]--;
    time++;

    if (remaining[p.pid] === 0) {
      completion[p.pid] = time;
      turnaround[p.pid] = completion[p.pid] - p.arrival;
      waiting[p.pid] = turnaround[p.pid] - p.burst;
      gantt[gantt.length - 1].end = time;
    }
  }

  let resultsArr = procs.map(p => ({
    ...p,
    completion: completion[p.pid],
    turnaround: turnaround[p.pid],
    waiting: waiting[p.pid]
  }));

  let avgWaiting = procs.reduce((sum, p) => sum + waiting[p.pid], 0) / n;
  let avgTurnaround = procs.reduce((sum, p) => sum + turnaround[p.pid], 0) / n;

  return { processes: resultsArr, gantt, avgWaiting, avgTurnaround };
}
