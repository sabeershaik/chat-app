import { useState } from 'react';

const QUICK_ROOMS = ['general', 'hangout', 'chill'];

function JoinForm({ onJoin }) {
  const [nameInput, setNameInput] = useState('');
  const [roomInput, setRoomInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (nameInput.trim() && roomInput.trim()) {
      onJoin(nameInput.trim(), roomInput.trim());
    }
  };

  return (
    <form className="join-card" onSubmit={handleSubmit}>
      <div className="join-header-visual">
        <div className="join-icon-ring">
          {nameInput.trim() ? (
            <span className="live-avatar-letter">
              {nameInput.trim().charAt(0).toUpperCase()}
            </span>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          )}
        </div>
        <h2>Join a Room</h2>
        <p className="join-subtitle">Connect instantly with your name and room ID</p>
      </div>

      <div className="input-group">
        <label>Display Name</label>
        <div className="input-with-icon">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <input
            type="text"
            placeholder="Enter your name"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="input-group">
        <label>Room ID</label>
        <div className="input-with-icon">
          {/* Door / Room Entry Icon */}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 4h3a2 2 0 0 1 2 2v14" />
            <path d="M2 20h3" />
            <path d="M13 20h9" />
            <path d="M10 12v.01" />
            <path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z" />
          </svg>
          <input
            type="text"
            placeholder="Enter room ID"
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            required
          />
        </div>

        <div className="quick-rooms">
          <span>Quick join:</span>
          {QUICK_ROOMS.map((r) => (
            <button
              key={r}
              type="button"
              className={`room-chip ${roomInput === r ? 'selected' : ''}`}
              onClick={() => setRoomInput(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <button type="submit" className="join-submit-btn">
        <span>Enter Room</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </button>
    </form>
  );
}

export default JoinForm;