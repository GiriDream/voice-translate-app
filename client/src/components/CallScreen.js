import React, { useState, useEffect, useRef } from 'react';
import './CallScreen.css';

function CallScreen({
  user,
  onEndCall,
  onToggleMute,
  onToggleSpeaker,
  isListening,
  startListening,
  stopListening,
  myText,
  myTranslated,
  receivedText,
  chatHistory,
  callStatus,
  onOpenProfile
}) {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const timerRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (callStatus === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [callStatus]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
    onToggleMute(!isMuted);
  };

  const handleSpeaker = () => {
    setIsSpeaker(!isSpeaker);
    onToggleSpeaker(!isSpeaker);
  };

  const handleMicPress = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="call-screen">

      {/* Header */}
      <div className="call-header">
        <h2>🎙️ Voice Translator</h2>
        <p className="lang-info">
          {user.lang === 'ta-IN' ? 'Tamil → English' : 'English → Tamil'}
        </p>
        <button className="profile-icon-btn" onClick={onOpenProfile}>
    👤
  </button>
      </div>

      {/* Avatar */}
      <div className="avatar-section">
        <div className={`avatar ${callStatus === 'connected' ? 'connected' : ''}`}>
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h2 className="user-name">{user.name}</h2>
        <p className={`call-status ${callStatus}`}>
          {callStatus === 'connected' ? '🟢 Connected' : '🟡 Waiting for other user...'}
        </p>
        {callStatus === 'connected' && (
          <p className="call-timer">⏱️ {formatTime(callDuration)}</p>
        )}
      </div>

      {/* Translation Box */}
      <div className="translation-box">
        <div className="speech-box my-speech">
          <span className="speech-label">🗣️ You said</span>
          <p className="speech-original">{myText || '...'}</p>
          <p className="speech-translated">➡️ {myTranslated || '...'}</p>
        </div>

        <div className="speech-box received-speech">
          <span className="speech-label">📞 Received</span>
          <p className="speech-translated">{receivedText || 'Waiting...'}</p>
        </div>
      </div>

      {/* Mic Button */}
      <div className="mic-section">
        <button
          className={`mic-btn ${isListening ? 'listening' : ''}`}
          onClick={handleMicPress}
        >
          {isListening ? '🔴' : '🎤'}
        </button>
        <p className="mic-label">
          {isListening ? 'Listening... (tap to stop)' : 'Tap to Speak'}
        </p>
      </div>

      {/* Control Buttons */}
      <div className="control-buttons">
        <button className={`ctrl-btn ${isMuted ? 'active' : ''}`} onClick={handleMute}>
          {isMuted ? '🔇' : '🎙️'}
          <span>{isMuted ? 'Unmute' : 'Mute'}</span>
        </button>

        <button className="ctrl-btn end-call" onClick={onEndCall}>
          📵
          <span>End</span>
        </button>

        <button className={`ctrl-btn ${isSpeaker ? 'active' : ''}`} onClick={handleSpeaker}>
          {isSpeaker ? '🔊' : '🔈'}
          <span>Speaker</span>
        </button>
      </div>

      {/* Chat Toggle Button */}
      <button className="chat-toggle" onClick={() => setShowChat(!showChat)}>
        {showChat ? '🔼 Hide Chat' : '🔽 Show Chat History'}
        {chatHistory.length > 0 && (
          <span className="chat-badge">{chatHistory.length}</span>
        )}
      </button>

      {/* Chat History */}
      {showChat && (
        <div className="chat-history">
          {chatHistory.length === 0 && (
            <p className="no-chat">No messages yet...</p>
          )}
          {chatHistory.map((chat, index) => (
            <div key={index} className={`chat-item ${chat.isMe ? 'me' : 'other'}`}>
              <span className="chat-name">{chat.sender} • {chat.time}</span>
              <p className="chat-original">{chat.original}</p>
              <p className="chat-translated">➡️ {chat.translated}</p>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      )}
    </div>
  );
}

export default CallScreen;