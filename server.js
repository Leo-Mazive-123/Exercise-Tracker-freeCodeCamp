const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));

// In-memory database
let users = [];

// Generate ID
const generateId = () => Math.random().toString(36).substring(2, 10);

// HOME
app.get('/', (req, res) => {
  res.send('Exercise Tracker Microservice');
});

// CREATE USER
app.post('/api/users', (req, res) => {
  const username = req.body.username;

  const user = {
    username,
    _id: generateId(),
    log: []
  };

  users.push(user);

  res.json({
    username: user.username,
    _id: user._id
  });
});

// GET ALL USERS
app.get('/api/users', (req, res) => {
  res.json(users.map(u => ({
    username: u.username,
    _id: u._id
  })));
});

// ADD EXERCISE
app.post('/api/users/:_id/exercises', (req, res) => {
  const { description, duration, date } = req.body;
  const { _id } = req.params;

  const user = users.find(u => u._id === _id);

  if (!user) return res.json({ error: 'user not found' });

  const exerciseDate = date ? new Date(date) : new Date();

  const exercise = {
    description,
    duration: parseInt(duration),
    date: exerciseDate.toDateString()
  };

  user.log.push(exercise);

  res.json({
    _id: user._id,
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date
  });
});

// GET LOGS
app.get('/api/users/:_id/logs', (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;

  const user = users.find(u => u._id === _id);

  if (!user) return res.json({ error: 'user not found' });

  let log = [...user.log];

  // filter from/to
  if (from) {
    const fromDate = new Date(from);
    log = log.filter(e => new Date(e.date) >= fromDate);
  }

  if (to) {
    const toDate = new Date(to);
    log = log.filter(e => new Date(e.date) <= toDate);
  }

  // limit
  if (limit) {
    log = log.slice(0, parseInt(limit));
  }

  res.json({
    _id: user._id,
    username: user.username,
    count: log.length,
    log
  });
});

// START SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});