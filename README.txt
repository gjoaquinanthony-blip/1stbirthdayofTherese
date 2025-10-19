
Birthday Attendance Website (1st Birthday — Nov 08, 2025)
-------------------------------------------------------

What this package includes
- A simple Node.js server (Express + Socket.IO) that serves a pink-themed
  attendance page and keeps persistent attendance in attendees.json.
- Realtime updates for all connected clients using Socket.IO.
- Entries are appended and previous entries are preserved.

Files
- index.js            : Node.js server
- package.json        : Node dependencies
- attendees.json      : Persistent storage (JSON array)
- public/             : Frontend (index.html, style.css, script.js)
- README.txt          : This file

How to run (on a server that supports Node.js)
1. Install Node.js (version 14+ recommended).
2. Upload these files to your server.
3. In the project directory, run:
     npm install
     npm start
   The app will listen on port 3000 by default (change via PORT env var).

Hosting notes
- This package requires a Node.js environment (not a static-only host).
- If you prefer a static-hosted solution (no server), I can provide a Firebase
  version that uses Firestore/Realtime Database; you'll need to supply a Firebase
  project config.
- Make sure the server can write to attendees.json (filesystem permissions).

Customization
- Change event details in public/index.html (title, date, location).
- To pre-load attendees, edit attendees.json (it's a JSON array of entries).

Security & privacy
- This simple demo does not include authentication; anyone who can POST to /api/attendees
  can add entries. If you need admin controls, I can add a simple password or token mechanism.

If you'd like, I can also:
- Produce a static + Firebase version (static hosting, no Node server required).
- Add CSV export, search, or CSV download button.
- Add QR-code based quick check-in flow.

Enjoy! 🎈
