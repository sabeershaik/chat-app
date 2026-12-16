import { useState } from 'react';

function ChatHeader({ room, roomId, isDm, username, userCount, onLeave }) {
  const [copied, setCopied] = useState(false);

  const handleCopyRoom = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="chat-header">
      <div className="header-left">
        <div>
          <div className="header-title-row">
            <h3>{room}</h3>
            {!isDm && (
              <button
                type="button"
                className="copy-room-btn"
                onClick={handleCopyRoom}
                title="Copy Room ID to invite others"
              >
                {copied ? 'Copied!' : 'Copy Room ID'}
              </button>
            )}
          </div>
          <span className="header-subtext">
            Signed in as <strong>{username}</strong> • {isDm ? 'Private 1-on-1 chat' : `${userCount} online`}
          </span>
        </div>
      </div>

      <button type="button" className="leave-btn" onClick={onLeave}>
        Leave
      </button>
    </header>
  );
}

export default ChatHeader;