# Real-Time Chat Application (React + Node.js + Socket.io)

## Folder Structure
```text
chat-app/
├── client/                  # React (Vite) Frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx          # Main state & Socket.io connection
│       ├── App.css          # Complete styling
│       └── components/
│           ├── JoinForm.jsx     # Login & Room selection screen
│           ├── ChatHeader.jsx   # Room title, online count & leave button
│           ├── UserSidebar.jsx  # Live list of active users in the room
│           ├── MessageList.jsx  # Message feed with auto-scroll & system notices
│           └── MessageInput.jsx # Text box, typing indicator emitter & send button
└── server/                  # Node.js + Express + Socket.io Backend
    ├── package.json
    └── index.js             # WebSocket rooms, typing events & active user tracking
```

## How to Run

### 1. Start the Backend Server
Open a terminal in `chat-app/server`:
```bash
npm install
npm start
```
The server will run on `http://localhost:3001`.

### 2. Start the Frontend Client
Open a second terminal in `chat-app/client`:
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in two browser tabs, enter different names with the **same Room ID**, and start chatting!
