import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import JoinForm from './components/JoinForm';
import ChatHeader from './components/ChatHeader';
import UserSidebar from './components/UserSidebar';
import MessageList from './components/MessageList';
import MessageInput from './components/MessageInput';
import './App.css';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
const socket = io.connect(BACKEND_URL);

// Deterministic DM channel ID for any two users
function getDmChannelId(room, userA, userB) {
  return `dm:${room}:${[userA, userB].sort().join('__')}`;
}

// Subtle Web Audio notification chime when a message arrives in another tab
function playNotificationSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore audio errors if browser blocks autoplay before interaction
  }
}

function updateMessageReaction(messages, messageId, emoji, reactor) {
  return messages.map((msg) => {
    if (msg.id !== messageId) return msg;
    const currentUsers = msg.reactions?.[emoji] || [];
    const alreadyReacted = currentUsers.includes(reactor);
    const updatedUsers = alreadyReacted
      ? currentUsers.filter((u) => u !== reactor)
      : [...currentUsers, reactor];

    const updatedReactions = { ...msg.reactions };
    if (updatedUsers.length > 0) {
      updatedReactions[emoji] = updatedUsers;
    } else {
      delete updatedReactions[emoji];
    }
    return { ...msg, reactions: updatedReactions };
  });
}

function App() {
  const [username, setUsername] = useState(() => sessionStorage.getItem('chat_user') || '');
  const [room, setRoom] = useState(() => sessionStorage.getItem('chat_room') || '');
  const [joined, setJoined] = useState(() => Boolean(sessionStorage.getItem('chat_user') && sessionStorage.getItem('chat_room')));

  // Active target: null = main room, or string = target username for 1-on-1 DM
  const [dmTarget, setDmTarget] = useState(null);
  const [messagesByChannel, setMessagesByChannel] = useState({});
  const [unreadCounts, setUnreadCounts] = useState({});
  const [roomUsers, setRoomUsers] = useState([]);
  const [typingUser, setTypingUser] = useState('');

  const activeChannel = dmTarget ? getDmChannelId(room, username, dmTarget) : room;
  const activeChannelRef = useRef(activeChannel);
  activeChannelRef.current = activeChannel;

  // Auto-rejoin room on page refresh if session exists
  useEffect(() => {
    if (joined && username && room) {
      socket.emit('join_room', { username, room });
    }
  }, []);

  const handleJoinRoom = (user, roomName) => {
    sessionStorage.setItem('chat_user', user);
    sessionStorage.setItem('chat_room', roomName);
    setUsername(user);
    setRoom(roomName);
    setDmTarget(null);
    socket.emit('join_room', { username: user, room: roomName });
    setJoined(true);
  };

  const handleLeaveRoom = () => {
    sessionStorage.removeItem('chat_user');
    sessionStorage.removeItem('chat_room');
    window.location.reload();
  };

  const handleSelectChannel = (targetUser) => {
    setDmTarget(targetUser); // null for main room, or username for DM
    setTypingUser('');

    const channelId = targetUser ? getDmChannelId(room, username, targetUser) : room;
    setUnreadCounts((prev) => ({ ...prev, [channelId]: 0 }));

    if (targetUser) {
      socket.emit('join_dm', { dmChannel: channelId });
    }
  };

  const handleSendMessage = (text, image = null) => {
    const messageData = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      channel: activeChannel,
      room,
      author: username,
      message: text,
      image,
      type: 'user',
      reactions: {},
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    socket.emit('send_message', messageData);
    setMessagesByChannel((prev) => ({
      ...prev,
      [activeChannel]: [...(prev[activeChannel] || []), messageData],
    }));
  };

  const handleDeleteMessage = (messageId) => {
    socket.emit('delete_message', { channel: activeChannel, messageId });
  };

  const handleToggleReaction = (messageId, emoji) => {
    setMessagesByChannel((prev) => ({
      ...prev,
      [activeChannel]: updateMessageReaction(prev[activeChannel] || [], messageId, emoji, username),
    }));
    socket.emit('toggle_reaction', { channel: activeChannel, messageId, emoji, username });
  };

  const handleTyping = () => {
    socket.emit('typing', { channel: activeChannel, username });
  };

  useEffect(() => {
    let typingTimeout;

    const onChatHistory = ({ channel, messages }) => {
      setMessagesByChannel((prev) => ({ ...prev, [channel]: messages }));
    };

    const onReceiveMessage = (data) => {
      const targetChannel = data.channel || data.room;
      setMessagesByChannel((prev) => ({
        ...prev,
        [targetChannel]: [...(prev[targetChannel] || []), { reactions: {}, ...data }],
      }));
      setTypingUser('');

      if (targetChannel !== activeChannelRef.current && data.type === 'user') {
        setUnreadCounts((prev) => ({
          ...prev,
          [targetChannel]: (prev[targetChannel] || 0) + 1,
        }));
      }

      if (document.hidden && data.type === 'user') {
        playNotificationSound();
      }
    };

    const onMessageDeleted = ({ channel, messageId }) => {
      setMessagesByChannel((prev) => ({
        ...prev,
        [channel]: (prev[channel] || []).filter((m) => m.id !== messageId),
      }));
    };

    const onMessageReaction = ({ channel, messageId, emoji, username: reactor }) => {
      setMessagesByChannel((prev) => ({
        ...prev,
        [channel]: updateMessageReaction(prev[channel] || [], messageId, emoji, reactor),
      }));
    };

    const onRoomUsers = (usersList) => {
      setRoomUsers(usersList);
    };

    const onUserTyping = ({ channel, username: typer }) => {
      if (channel !== activeChannelRef.current) return;
      setTypingUser(`${typer} is typing...`);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => setTypingUser(''), 2000);
    };

    socket.on('chat_history', onChatHistory);
    socket.on('receive_message', onReceiveMessage);
    socket.on('message_deleted', onMessageDeleted);
    socket.on('message_reaction', onMessageReaction);
    socket.on('room_users', onRoomUsers);
    socket.on('user_typing', onUserTyping);

    return () => {
      socket.off('chat_history', onChatHistory);
      socket.off('receive_message', onReceiveMessage);
      socket.off('message_deleted', onMessageDeleted);
      socket.off('message_reaction', onMessageReaction);
      socket.off('room_users', onRoomUsers);
      socket.off('user_typing', onUserTyping);
      clearTimeout(typingTimeout);
    };
  }, []);

  const currentMessages = messagesByChannel[activeChannel] || [];

  return (
    <div className="app-container">
      {!joined ? (
        <JoinForm onJoin={handleJoinRoom} />
      ) : (
        <div className="chat-layout">
          <UserSidebar
            users={roomUsers}
            currentUser={username}
            room={room}
            dmTarget={dmTarget}
            unreadCounts={unreadCounts}
            onSelectChannel={handleSelectChannel}
          />
          <div className="chat-main">
            <ChatHeader
              room={dmTarget ? `${dmTarget} (Direct Message)` : room}
              roomId={room}
              isDm={Boolean(dmTarget)}
              username={username}
              userCount={roomUsers.length}
              onLeave={handleLeaveRoom}
            />
            <MessageList
              messages={currentMessages}
              currentUser={username}
              onReact={handleToggleReaction}
              onDelete={handleDeleteMessage}
            />
            <div className="typing-bar">{typingUser}</div>
            <MessageInput onSend={handleSendMessage} onTyping={handleTyping} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;