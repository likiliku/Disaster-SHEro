# Disaster-SHEro — Simple Login Example

This is a minimal Node.js + Express app that demonstrates a login and registration flow storing user data in a local SQLite database.

Features
- Register new users (username, optional email, hashed password)
- Login existing users
- Simple session-based auth with `express-session`
- SQLite DB via `better-sqlite3`

Files added
- `server.js` — main Express server
- `db.js` — initializes SQLite DB and exposes it
- `public/login.html` — login page
- `public/register.html` — registration page
- `public/style.css` — small style file
- `package.json` — dependencies & start script

Quick start (PowerShell):

```powershell
cd "c:\Users\likhi\OneDrive\文档\loginllllll"
npm install
npm start
```

Open http://localhost:3000 in your browser.

Notes & next steps
- Replace `session.secret` with a secure secret in production.
- Add HTTPS, CSRF protection and stronger validation for production.
- This demo stores the SQLite file `users.db` next to the project — `.gitignore` already ignores it.

API endpoints
- POST /register { username, password, email? }
- POST /login { username, password }
- GET /profile — returns the logged-in user's public info
- POST /logout — destroys the session

If you'd like, I can:
- Run `npm install` and start the server here (I can do that for you now), or
- Add email confirmation, password reset, or integrate with an existing project structure.
