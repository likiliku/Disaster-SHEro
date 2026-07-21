const fs = require('fs');
const path = require('path');

// Simple JSON file DB for users to avoid native build requirements.
const file = path.join(__dirname, 'users.json');
const eventsFile = path.join(__dirname, 'emergencies.json');

function readDB() {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { users: [], lastId: 0 };
  }
}

function writeDB(data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function findUserByUsername(username) {
  const db = readDB();
  return db.users.find(u => u.username === username) || null;
}

function findUserByEmail(email) {
  const db = readDB();
  return db.users.find(u => u.email === email) || null;
}

function findUserById(id) {
  const db = readDB();
  return db.users.find(u => u.id === id) || null;
}

function createUser(username, passwordHash, email) {
  const db = readDB();
  const id = ++db.lastId;
  const user = { id, username, password_hash: passwordHash, email: email || null };
  db.users.push(user);
  writeDB(db);
  return id;
}

function setResetToken(userId, token, expires) {
  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) return false;
  user.reset_token = token;
  user.reset_expires = expires;
  writeDB(db);
  return true;
}

function findUserByResetToken(token) {
  const db = readDB();
  const now = Date.now();
  return db.users.find(u => u.reset_token === token && u.reset_expires && u.reset_expires > now) || null;
}

function updatePassword(userId, newPasswordHash) {
  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) return false;
  user.password_hash = newPasswordHash;
  // clear reset token
  delete user.reset_token;
  delete user.reset_expires;
  writeDB(db);
  return true;
}

// Emergencies storage (separate file to keep users file simple)
function readEmergencies() {
  try {
    const raw = fs.readFileSync(eventsFile, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { events: [], lastId: 0 };
  }
}

function writeEmergencies(data) {
  fs.writeFileSync(eventsFile, JSON.stringify(data, null, 2), 'utf8');
}

function addEmergency({ type, description, reporter, location, timestamp }) {
  const db = readEmergencies();
  const id = ++db.lastId;
  const ev = { id, type: type || 'Other', description: description || '', reporter: reporter || null, location: location || null, timestamp: timestamp || Date.now() };
  db.events.unshift(ev); // newest first
  // keep file trimmed to last 1000 events to avoid unbounded growth
  if (db.events.length > 1000) db.events = db.events.slice(0, 1000);
  writeEmergencies(db);
  return ev;
}

function getEmergencies(limit = 50) {
  const db = readEmergencies();
  return db.events.slice(0, limit);
}

module.exports = { findUserByUsername, findUserById, createUser, findUserByEmail, setResetToken, findUserByResetToken, updatePassword, addEmergency, getEmergencies };
