import React, { useState } from 'react';
import './Profile.css';

const LANGUAGES = [
  { code: 'ta-IN', label: '🇮🇳 Tamil', translateCode: 'ta' },
  { code: 'hi-IN', label: '🇮🇳 Hindi', translateCode: 'hi' },
  { code: 'te-IN', label: '🇮🇳 Telugu', translateCode: 'te' },
  { code: 'kn-IN', label: '🇮🇳 Kannada', translateCode: 'kn' },
  { code: 'ml-IN', label: '🇮🇳 Malayalam', translateCode: 'ml' },
  { code: 'en-US', label: '🇬🇧 English', translateCode: 'en' },
];

function Profile({ user, chatHistory, onBack, onUpdateProfile }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [lang, setLang] = useState(user.lang);

  const handleSave = () => {
    const selectedLang = LANGUAGES.find(l => l.code === lang);
    onUpdateProfile({
      ...user,
      name,
      lang: selectedLang.code,
      translateCode: selectedLang.translateCode
    });
    setIsEditing(false);
  };

  const getLangLabel = () => {
    const found = LANGUAGES.find(l => l.code === user.lang);
    return found ? found.label : 'Tamil';
  };

  return (
    <div className="profile-container">

      {/* Header */}
      <div className="profile-header">
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
        <h2>My Profile</h2>
        <button className="edit-btn" onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? '✕' : '✏️'}
        </button>
      </div>

      {/* Avatar */}
      <div className="profile-avatar-section">
        <div className="profile-avatar">
          {user.name.charAt(0).toUpperCase()}
        </div>
        {!isEditing ? (
          <>
            <h2 className="profile-name">{user.name}</h2>
            <p className="profile-lang">{getLangLabel()}</p>
            <p className="profile-room">🏠 Room: {user.room}</p>
          </>
        ) : (
          <div className="edit-form">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
            />
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <button className="save-btn" onClick={handleSave}>
              💾 Save
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="profile-stats">
        <div className="stat-box">
          <span className="stat-number">{chatHistory.length}</span>
          <span className="stat-label">💬 Messages</span>
        </div>
        <div className="stat-box">
          <span className="stat-number">
            {chatHistory.filter(c => c.isMe).length}
          </span>
          <span className="stat-label">🗣️ Sent</span>
        </div>
        <div className="stat-box">
          <span className="stat-number">
            {chatHistory.filter(c => !c.isMe).length}
          </span>
          <span className="stat-label">📞 Received</span>
        </div>
      </div>

      {/* Chat History */}
      <div className="profile-history">
        <h3>💬 Recent Messages</h3>
        {chatHistory.length === 0 ? (
          <p className="no-history">No messages yet...</p>
        ) : (
          chatHistory.slice(-10).reverse().map((chat, index) => (
            <div key={index} className={`history-item ${chat.isMe ? 'me' : 'other'}`}>
              <span className="history-time">{chat.time}</span>
              <p className="history-original">{chat.original}</p>
              <p className="history-translated">➡️ {chat.translated}</p>
            </div>
          ))
        )}
      </div>

    </div>
  );
}

export default Profile;