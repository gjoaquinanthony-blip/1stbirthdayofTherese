/**
 * Simple Node.js + Express + Socket.IO server
 * - Realtime updates via Socket.IO
 * - Persistent storage in attendees.json (won't erase previous entries)
 *
 * To run:
 * 1. npm install
 * 2. node index.js
 *
 * Note: This server writes to attendees.json in the project root. Ensure the host
 * environment permits writing files (most VPS/containers do). If you deploy to
 * a platform where the filesystem is ephemeral (e.g., some free hosts), consider
 * using an external database (MongoDB, Firebase, etc.) instead.
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const DATA_FILE = path.join(__dirname, 'attendees.json');
const PORT = process.env.PORT || 3000;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([] , null, 2));
}

// Helper to read/write attendees safely (basic)
function readAttendees(){
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    console.error('Error reading attendees:', e);
    return [];
  }
}

function writeAttendees(list){
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
  } catch (e) {
    console.error('Error writing attendees:', e);
  }
}

// API to get attendees
app.get('/api/attendees', (req, res) => {
  res.json(readAttendees());
});

// API to add attendee (POST)
app.post('/api/attendees', (req, res) => {
  const { name, relation, note } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const attendees = readAttendees();
  const entry = {
    id: Date.now().toString() + Math.floor(Math.random()*1000).toString(),
    name: name.trim(),
    relation: relation ? relation.trim() : '',
    note: note ? note.trim() : '',
    timestamp: new Date().toISOString()
  };
  attendees.push(entry);
  writeAttendees(attendees);
  // emit realtime update
  io.emit('attendee_added', entry);
  res.json({ success: true, entry });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  // Optionally, send current attendees on connect
  socket.emit('initial_attendees', readAttendees());
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Attendance app listening on port ${PORT}`);
});