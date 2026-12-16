import { useState, useEffect, useRef } from 'react';

const REACTION_OPTIONS = ['👍', '❤️', '😂', '🔥'];

function MessageList({ messages, currentUser, onReact, onDelete }) {
  const bottomRef = useRef(null);
  const [lightboxImg, setLightboxImg] = useState(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="chat-body">
      {messages.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">💬</div>
          <h4>No messages yet</h4>
          <p>Start the conversation by sending a text or uploading a photo from your gallery.</p>
        </div>
      ) : (
        messages.map((msg, index) => {
          if (msg.type === 'system') {
            return (
              <div key={msg.id || index} className="system-message">
                {msg.message} • {msg.time}
              </div>
            );
          }

          const isOwn = msg.author === currentUser;
          const prevMsg = messages[index - 1];
          const isGrouped =
            prevMsg && prevMsg.type === 'user' && prevMsg.author === msg.author;

          const reactionEntries = Object.entries(msg.reactions || {});

          return (
            <div
              key={msg.id || index}
              className={`message-row ${isOwn ? 'own' : 'other'} ${
                isGrouped ? 'grouped' : ''
              }`}
            >
              {!isOwn && (
                <div className="msg-avatar-col">
                  {!isGrouped && (
                    <div className="msg-sender-avatar">
                      {msg.author.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              )}

              <div className="message-wrapper">
                <div className="bubble-hover-zone">
                  <div className="hover-react-bar">
                    {REACTION_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => onReact(msg.id, emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>

                  {isOwn && (
                    <button
                      type="button"
                      className="delete-msg-btn"
                      onClick={() => onDelete(msg.id)}
                      title="Unsend message"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  )}

                  <div className={`message-bubble ${msg.image ? 'has-image' : ''}`}>
                    {!isOwn && !isGrouped && (
                      <div className="sender-name">{msg.author}</div>
                    )}

                    {msg.image && (
                      <img
                        src={msg.image}
                        alt="Shared attachment"
                        className="chat-shared-image"
                        onClick={() => setLightboxImg(msg.image)}
                        title="Click to view full size"
                      />
                    )}

                    <div className="message-content">
                      {msg.message && (
                        <span className="message-text">{msg.message}</span>
                      )}
                      <span className="message-meta-inline">
                        <span className="message-time">{msg.time}</span>
                        {isOwn && <span className="read-ticks">✓✓</span>}
                      </span>
                    </div>
                  </div>
                </div>

                {reactionEntries.length > 0 && (
                  <div className="reaction-badges">
                    {reactionEntries.map(([emoji, users]) => (
                      <button
                        key={emoji}
                        type="button"
                        className={`reaction-pill ${
                          users.includes(currentUser) ? 'reacted' : ''
                        }`}
                        onClick={() => onReact(msg.id, emoji)}
                        title={users.join(', ')}
                      >
                        <span>{emoji}</span>
                        <span>{users.length}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
      <div ref={bottomRef} />

      {lightboxImg && (
        <div className="image-lightbox" onClick={() => setLightboxImg(null)}>
          <img src={lightboxImg} alt="Full view" />
          <button type="button" className="close-lightbox-btn">✕</button>
        </div>
      )}
    </div>
  );
}

export default MessageList;