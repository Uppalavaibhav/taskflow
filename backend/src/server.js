const express = require('express');
const cors = require('cors');

const boardRoutes = require('./routes/boards');
const taskRoutes = require('./routes/tasks');
const { tasksPerColumn } = require('./controllers/taskController');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/boards', boardRoutes);
app.use('/api/tasks', taskRoutes);
app.get('/api/stats/tasks-per-column', tasksPerColumn);

// Fallback error handler: turns thrown errors into a JSON response
// instead of leaking a stack trace or crashing the process.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const PORT = process.env.PORT || 4000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`TaskFlow backend listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
