// load .env in development
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const path = require('path');
const db = require('./db');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'replace-with-a-secure-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

app.use(express.static(path.join(__dirname, 'public')));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// simple auth middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) return next();
  // if client expects HTML, redirect to login; otherwise return 401
  if (req.accepts('html')) return res.redirect('/');
  return res.status(401).json({ error: 'not authenticated' });
}

// Protected home route: serves the repository's top-level home.html only when logged in
app.get('/home', requireAuth, (req, res) => {
  // home.html is one level up from this login folder
  res.sendFile(path.join(__dirname, '..', 'home.html'));
});

// Protected routes for other top-level pages (dashboard, games, drills, etc.)
const protectedPages = {
  '/dashboard': 'dashboard.html',
  '/dashboard.html': 'dashboard.html',
  '/virtualDrill': 'virtualDrill.html',
  '/virtualDrill.html': 'virtualDrill.html',
  '/game2': 'game2.html',
  '/game2.html': 'game2.html',
  '/minigame': 'minigame.html',
  '/minigame.html': 'minigame.html',
  '/chatbot': 'chatbot.html',
  '/chatbot.html': 'chatbot.html',
  '/quiz': 'quiz.html',
  '/quiz.html': 'quiz.html',
  // files with spaces in name - map friendly routes
  '/prep-UNO': 'prep UNO.html',
  '/prep-UNO.html': 'prep UNO.html',
  '/prep-PAL': 'Prep PAL.html',
  '/prep-PAL.html': 'Prep PAL.html'
};

Object.entries(protectedPages).forEach(([route, filename]) => {
  app.get(route, requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, '..', filename));
  });
});

// VR Learning App route - serves the Vite React app (static files)
// Accept requests without trailing slash and redirect to the static mount.
// Always redirect bare `/vr-learning` to the mounted path with trailing slash.
// Do not apply `requireAuth` here so the redirect won't cause a loop with the
// auth redirect that sends unauthenticated users to `/` (login page).
// Only redirect when the original request was exactly `/vr-learning` (no
// trailing slash). Express route matching treats `/vr-learning` and
// `/vr-learning/` equivalently, so guard to avoid redirecting when the
// request already contains a trailing slash (which would cause a self-redirect).
app.get('/vr-learning', (req, res, next) => {
  const original = req.originalUrl || req.url || '';
  if (original === '/vr-learning') {
    console.log('Redirecting exact /vr-learning -> /vr-learning/ (auth=', !!(req.session && req.session.userId), ')');
    return res.redirect('/vr-learning/');
  }
  // Not the exact bare path — pass through to the next middleware (static)
  return next();
});

// Determine if auth is required (set REQUIRE_VR_AUTH=true to enable authentication)
const requireVRAuth = process.env.REQUIRE_VR_AUTH === 'true' ? requireAuth : (req, res, next) => next();

// VR Learning App - serve static files with SPA fallback
app.use('/vr-learning/', requireVRAuth, (req, res, next) => {
  const fs = require('fs');
  const vrPath = path.join(__dirname, '..', 'disaster-vr-learn-main', 'dist');
  
  // Remove leading slash to get the relative path
  const requestedPath = req.path.startsWith('/') ? req.path.slice(1) : req.path;
  const filePath = path.join(vrPath, requestedPath);
  
  console.log('VR request:', req.path, '-> file:', filePath);
  
  // Check if file exists and is a file (not directory)
  fs.stat(filePath, (err, stats) => {
    if (!err && stats.isFile()) {
      // File exists, serve it
      console.log('Serving VR file:', filePath);
      return res.sendFile(filePath);
    }
    
    // File doesn't exist or is a directory, serve index.html for SPA routing
    console.log('File not found or is directory, serving index.html');
    const indexPath = path.join(vrPath, 'index.html');
    res.sendFile(indexPath, (spaErr) => {
      if (spaErr) {
        console.error('Error sending index.html:', spaErr.message);
        res.status(404).send('Not Found');
      }
    });
  });
});

// Helpers (use JSON DB functions)
const { findUserByUsername, findUserById, createUser, findUserByEmail, setResetToken, findUserByResetToken, updatePassword } = db;
const { addEmergency, getEmergencies } = db;

// nodemailer transporter (optional). Configure via env vars SMTP_USER and SMTP_PASS
let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

// diagnostic info at startup
function mask(s) {
  if (!s) return null;
  const parts = s.split('@');
  return parts[0].slice(0, 2) + '***@' + (parts[1] || '***');
}

// expose a lightweight diagnostic endpoint
app.get('/__whoami', (req, res) => {
  res.json({
    pid: process.pid,
    cwd: __dirname,
    transporterConfigured: transporter !== null,
    smtpUser: transporter ? mask(process.env.SMTP_USER) : null
  });
});

// startup info
console.log('Server starting. SMTP configured:', transporter !== null, 'NODE_ENV=', process.env.NODE_ENV || 'development');
if (!transporter) console.log('If you want emails delivered, create a .env file with SMTP_USER and SMTP_PASS (Gmail app password) or set those env vars. See .env.example');

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Password reset request form
app.get('/forgot', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'forgot.html'));
});

app.post('/forgot', async (req, res) => {
  const { email } = req.body;
  // Always respond 200 to avoid revealing whether email exists
  if (!email) return res.status(400).json({ error: 'email required' });

  console.log('POST /forgot received for', email, 'transporterConfigured=', transporter !== null);

  const user = findUserByEmail(email);
  if (!user) {
    // respond success but do nothing
    return res.json({ success: true });
  }

  const token = crypto.randomBytes(24).toString('hex');
  const expires = Date.now() + 60 * 60 * 1000; // 1 hour
  setResetToken(user.id, token, expires);

  const resetUrl = `${req.protocol}://${req.get('host')}/reset?token=${token}`;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Password reset',
        text: `Reset your password: ${resetUrl}`,
        html: `<p>Reset your password by clicking <a href="${resetUrl}">this link</a>. The link expires in 1 hour.</p>`
      });
      console.log('Reset email sent to', email);
    } catch (err) {
      console.error('failed to send reset email', err);
    }
  } else {
    // In dev without SMTP configured, log the URL so developer can use it.
    // Don't print the URL in production to avoid leaking tokens to logs.
    if (process.env.NODE_ENV !== 'production') {
      console.log('Password reset URL (no SMTP configured):', resetUrl);
    }
  }

  return res.json({ success: true });
});

// Serve reset form
app.get('/reset', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'reset.html'));
});

app.post('/reset', async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).json({ error: 'token and password required' });

  const user = findUserByResetToken(token);
  if (!user) return res.status(400).json({ error: 'invalid or expired token' });

  try {
    const hash = await bcrypt.hash(password, 10);
    updatePassword(user.id, hash);
    return res.json({ success: true });
  } catch (err) {
    console.error('reset error', err);
    return res.status(500).json({ error: 'internal error' });
  }
});

// Test SMTP send endpoint (for debugging only) - POST { to: 'you@domain' }
app.post('/__sendtestemail', async (req, res) => {
  const { to } = req.body;
  if (!to) return res.status(400).json({ error: 'to required' });
  if (!transporter) return res.status(400).json({ error: 'smtp not configured on server' });
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject: 'Test email from Disaster-SHERO',
      text: 'This is a test email sent from the local server.'
    });
    console.log('Test email sent', info);
    return res.json({ success: true, info });
  } catch (err) {
    console.error('test email failed', err);
    return res.status(500).json({ error: 'send failed', details: err.message });
  }
});

app.post('/register', async (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password required' });
  }

  // simple validation
  if (username.length < 3 || password.length < 6) {
    return res.status(400).json({ error: 'username must be >=3 and password >=6 characters' });
  }

  const existing = findUserByUsername(username);
  if (existing) {
    return res.status(409).json({ error: 'username already exists' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const id = createUser(username, hash, email);
    req.session.userId = id;
    res.json({ success: true, id });
  } catch (err) {
    console.error('register error', err);
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const user = findUserByUsername(username);
  if (!user) return res.status(401).json({ error: 'invalid credentials' });

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });

  req.session.userId = user.id;
  res.json({ success: true, id: user.id, username: user.username, email: user.email });
});

app.get('/profile', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'not logged in' });
  const user = findUserById(req.session.userId);
  if (!user) return res.status(404).json({ error: 'user not found' });
  res.json({ user: { id: user.id, username: user.username, email: user.email } });
});

// Emergencies API
app.get('/api/emergencies', (req, res) => {
  try {
    const events = getEmergencies(100);
    res.json({ success: true, events });
  } catch (err) {
    console.error('failed to read emergencies', err);
    res.status(500).json({ error: 'failed to read emergencies' });
  }
});

app.post('/api/emergencies', (req, res) => {
  const { type, description, reporter, location } = req.body || {};
  if (!type && !description) return res.status(400).json({ error: 'type or description required' });
  try {
    const ev = addEmergency({ type, description, reporter, location, timestamp: Date.now() });
    console.log('New emergency added', ev);
    // respond with created event
    res.json({ success: true, event: ev });
  } catch (err) {
    console.error('failed to add emergency', err);
    res.status(500).json({ error: 'failed to add emergency' });
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'failed to logout' });
    res.json({ success: true });
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
