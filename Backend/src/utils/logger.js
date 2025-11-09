let logs = [];

// Add a log
export function logEvent(type, message) {
  const entry = {
    timestamp: new Date().toISOString(),
    type,
    message
  };
  logs.push(entry);
}

// Get all logs
export function getLogs() {
  return logs;
}

// Clear logs (optional)
export function clearLogs() {
  logs = [];
}
