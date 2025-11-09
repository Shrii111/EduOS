let logs = [];

// 🔹 Exported utility function to log events
export function logEvent(type, message) {
  const entry = {
    timestamp: new Date().toISOString(),
    type,
    message
  };
  logs.push(entry);
  console.log(`[${type}] ${message}`);
}

// 🔹 API to fetch logs
export const getLogs = (req, res) => {
  res.json(logs);
};

// 🔹 Optional: clear logs
export const clearLogs = (req, res) => {
  logs = [];
  res.json({ msg: "Logs cleared" });
};
