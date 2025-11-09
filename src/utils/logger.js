let logs = [];

// 🔹 Add a log entry
export function logEvent(type, message) {
  const entry = {
    timestamp: new Date().toISOString(),
    type,
    message
  };
  logs.push(entry);
  console.log(`[${type}] ${message}`);
}

// 🔹 Get all logs
export function getAllLogs() {
  return logs;
}

// 🔹 Clear logs
export function clearAllLogs() {
  logs = [];
}
