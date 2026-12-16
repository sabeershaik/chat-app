import { useState } from 'react';

function getDmChannelId(room, userA, userB) {
  return `dm:${room}:${[userA, userB].sort().join('__')}`;
}

function UserSidebar({ users, currentUser, room, dmTarget, unreadCounts, onSelectChannel }) {
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) =>
    u.toLowerCase().includes(search.toLowerCase())
  );

  const roomUnread = unreadCounts[room] || 0;

  return (
    <aside className="user-sidebar">
      <div className="sidebar-workspace-header">
        <div className="workspace-logo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <div>
          <h3>{room}</h3>
          <span>{users.length} online</span>
        </div>
      </div>

      <div className="sidebar-search">
        <input
          type="text"
          placeholder="Search people..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="sidebar-section-label">GROUP ROOM</div>
      <ul className="channel-list">
        <li
          className={!dmTarget ? 'current-user clickable-item' : 'clickable-item'}
          onClick={() => onSelectChannel(null)}
        >
          <div className="user-avatar room-icon-avatar">R</div>
          <div className="user-info">
            <span className="user-name">{room} (Everyone)</span>
            <span className="user-status-text">Group channel</span>
          </div>
          {roomUnread > 0 && <span className="unread-badge">{roomUnread}</span>}
        </li>
      </ul>

      <div className="sidebar-section-label">DIRECT MESSAGES — {filteredUsers.length}</div>
      <ul>
        {filteredUsers.map((user, index) => {
          const isMe = user === currentUser;
          const dmChannel = getDmChannelId(room, currentUser, user);
          const unread = unreadCounts[dmChannel] || 0;
          const isSelected = dmTarget === user;

          return (
            <li
              key={index}
              className={`${isSelected ? 'current-user' : ''} ${!isMe ? 'clickable-item' : ''}`}
              onClick={() => {
                if (!isMe) onSelectChannel(user);
              }}
              title={isMe ? 'Your account' : `Message ${user} privately`}
            >
              <div className="user-avatar">
                {user.charAt(0).toUpperCase()}
                <span className="status-dot"></span>
              </div>
              <div className="user-info">
                <span className="user-name">
                  {user} {isMe ? '(You)' : ''}
                </span>
                <span className="user-status-text">
                  {isMe ? 'Online' : 'Click to message'}
                </span>
              </div>
              {unread > 0 && <span className="unread-badge">{unread}</span>}
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer-profile">
        <div className="user-avatar">
          {currentUser.charAt(0).toUpperCase()}
          <span className="status-dot"></span>
        </div>
        <div className="user-info">
          <span className="user-name">{currentUser}</span>
          <span className="user-status-text">Connected</span>
        </div>
      </div>
    </aside>
  );
}

export default UserSidebar;