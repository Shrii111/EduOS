import { fcfs, sjf, priorityScheduling, roundRobin } from "../core/processScheduler.js";

let processTable = [];
let pidCounter = 1;

/**
 * ✅ Clear all processes
 */
export const clearProcesses = (req, res) => {
  try {
    processTable = [];
    pidCounter = 1;
    res.json({ success: true, message: "All processes cleared ✅" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * ➕ Add a new process
 */
export const addProcess = (req, res) => {
  try {
    const { arrival = 0, burst, priority = 1 } = req.body;

    // Validation
    if (burst === undefined || burst <= 0) {
      return res
        .status(400)
        .json({ success: false, error: "Burst time must be a positive number" });
    }

    const process = {
      pid: pidCounter++,
      arrival: Number(arrival),
      burst: Number(burst),
      priority: Number(priority),
    };

    processTable.push(process);

    res.status(201).json({
      success: true,
      message: "Process added successfully ✅",
      process,
      allProcesses: processTable,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * 📋 List all processes
 */
export const listProcesses = (req, res) => {
  try {
    res.json({
      success: true,
      count: processTable.length,
      processes: processTable,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * ⚙️ Run selected scheduling algorithm
 */
export const runScheduler = (req, res) => {
  try {
    const { algorithm, quantum } = req.body;
    if (!algorithm) {
      return res
        .status(400)
        .json({ success: false, error: "Algorithm type is required" });
    }

    let result;
    switch (algorithm.toUpperCase()) {
      case "FCFS":
        result = fcfs(processTable);
        break;
      case "SJF":
        result = sjf(processTable);
        break;
      case "PRIORITY":
        result = priorityScheduling(processTable);
        break;
      case "RR":
        result = roundRobin(processTable, Number(quantum) || 2);
        break;
      default:
        return res.status(400).json({ success: false, error: "Invalid algorithm type" });
    }

    res.json({
      success: true,
      algorithm,
      result,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
