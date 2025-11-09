// server.js
const express = require('express');
const app = express();
const PORT = 5000;

// Middleware to parse JSON bodies
app.use(express.json());

// In-memory array to store processes
let processes = [];

// POST route to add a process
app.post('/api/process/add', (req, res) => {
  const { arrival, burst, priority } = req.body;

  // Basic validation
  if (arrival === undefined || burst === undefined || priority === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const process = { id: processes.length + 1, arrival, burst, priority };
  processes.push(process);

  res.status(201).json({
    message: 'Process added successfully',
    process,
  });
});

// Optional: GET route to see all processes
app.get('/api/process', (req, res) => {
  res.json(processes);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
