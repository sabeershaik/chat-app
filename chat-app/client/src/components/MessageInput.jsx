import { useState, useRef } from 'react';

const EMOJIS = ['👍', '😂', '🔥', '❤️', '🎉', '👋', '😎', '🙌'];

// Compress & resize large gallery photos so Socket.io transfers them instantly
function compressImage(file, maxWidth = 900, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function MessageInput({ onSend, onTyping }) {
  const [text, setText] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setText(e.target.value);
    onTyping();
  };

  const handleAddEmoji = (emoji) => {
    setText((prev) => prev + emoji);
    onTyping();
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file from your gallery.');
      return;
    }

    const compressedDataUrl = await compressImage(file);
    setImagePreview(compressedDataUrl);
    e.target.value = ''; // Reset input so same file can be re-selected if needed
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() || imagePreview) {
      onSend(text.trim(), imagePreview);
      setText('');
      setImagePreview(null);
      setShowEmojis(false);
    }
  };

  return (
    <div className="footer-wrapper">
      {/* Gallery Image Preview Strip */}
      {imagePreview && (
        <div className="image-preview-bar">
          <div className="preview-thumb-box">
            <img src={imagePreview} alt="Upload preview" />
            <button
              type="button"
              className="remove-preview-btn"
              onClick={() => setImagePreview(null)}
              title="Remove image"
            >
              ✕
            </button>
          </div>
          <span className="preview-hint">Ready to send • Add an optional caption below</span>
        </div>
      )}

      {showEmojis && (
        <div className="emoji-bar">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="emoji-btn"
              onClick={() => handleAddEmoji(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <form className="chat-footer" onSubmit={handleSubmit}>
        {/* Hidden Gallery File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />

        {/* Upload from Gallery Button */}
        <button
          type="button"
          className="icon-action-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Upload from gallery"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3" ry="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </button>

        {/* Emoji Toggle Button */}
        <button
          type="button"
          className={`icon-action-btn ${showEmojis ? 'active' : ''}`}
          onClick={() => setShowEmojis((prev) => !prev)}
          title="Add emoji"
        >
          😊
        </button>

        <input
          type="text"
          placeholder={imagePreview ? 'Add a caption...' : 'Type a message...'}
          value={text}
          onChange={handleChange}
        />

        <button type="submit" className="send-btn" title="Send message">
          <span>Send</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
}

export default MessageInput;