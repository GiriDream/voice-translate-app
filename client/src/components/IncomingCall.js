import React, { useEffect } from 'react';
import './IncomingCall.css';

function IncomingCall({ callerName, onAccept, onReject }) {

  useEffect(() => {
    // Ring sound loop
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let stopped = false;

    const ring = () => {
      if (stopped) return;
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
      oscillator.frequency.setValueAtTime(660, audioCtx.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.5);
      setTimeout(ring, 1500);
    };

    ring();

    return () => { stopped = true; };
  }, []);

  return (
    <div className="incoming-overlay">
      <div className="incoming-box">

        <div className="incoming-avatar">
          {callerName.charAt(0).toUpperCase()}
        </div>

        <p className="incoming-label">Incoming Call...</p>
        <h2 className="incoming-name">{callerName}</h2>
        <p className="incoming-sub">Voice Translator Call</p>

        <div className="incoming-buttons">
          <button className="reject-btn" onClick={onReject}>
            📵
            <span>Decline</span>
          </button>
          <button className="accept-btn" onClick={onAccept}>
            📞
            <span>Accept</span>
          </button>
        </div>

      </div>
    </div>
  );
}

export default IncomingCall;