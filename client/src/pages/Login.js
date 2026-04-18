import React, { useState } from 'react';
import './Login.css';

const LANGUAGES = [
  { code: 'ta-IN', label: '🇮🇳 Tamil', translateCode: 'ta' },
  { code: 'hi-IN', label: '🇮🇳 Hindi', translateCode: 'hi' },
  { code: 'te-IN', label: '🇮🇳 Telugu', translateCode: 'te' },
  { code: 'kn-IN', label: '🇮🇳 Kannada', translateCode: 'kn' },
  { code: 'ml-IN', label: '🇮🇳 Malayalam', translateCode: 'ml' },
  { code: 'en-US', label: '🇬🇧 English', translateCode: 'en' },
];

function Login({ onLogin }) {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [lang, setLang] = useState('ta-IN');

  const handleSubmit = () => {
    if (name.trim() && room.trim()) {
      const selectedLang = LANGUAGES.find(l => l.code === lang);
      console.log('Selected lang:', selectedLang);
      onLogin({
        name,
        room,
        lang: selectedLang.code,
        translateCode: selectedLang.translateCode
      });
    } else {
      alert('Name and Room ID enter பண்ணுங்க!');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>🎙️ Voice Translator</h1>
        <h3>Real-time Call Translation</h3>

        <input
          type="text"
          placeholder="உங்கள் பெயர் (Your Name)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Room ID (Example: room123)"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
        />

        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>

        <p className="lang-hint">
          நீங்கள் பேசும் மொழியை select பண்ணுங்க
        </p>

        <button onClick={handleSubmit}>
          🚀 Join Call
        </button>
      </div>
    </div>
  );
}

export default Login;