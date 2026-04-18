import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import Login from './pages/Login';
import Profile from './pages/Profile';
import CallScreen from './components/CallScreen';
import IncomingCall from './components/IncomingCall';
import { playRingSound, playBeepSound, playDisconnectSound } from './utils/sounds';
import './App.css';

const socket = io('https://voice-translate-server.onrender.com');

function App() {
  const [user, setUser] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [myText, setMyText] = useState('');
  const [myTranslated, setMyTranslated] = useState('');
  const [receivedText, setReceivedText] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [callStatus, setCallStatus] = useState('waiting');
  const [incomingCall, setIncomingCall] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('✅ Socket connected!', socket.id);
    });

    socket.on('user_left', () => {
  setCallStatus('waiting');
  setReceivedText('');
  alert('Other user left the call! 📵');
});

    // 📲 Incoming Call
    socket.on('incoming_call', (data) => {
  console.log('📲 Incoming call from:', data.callerName);
  alert('📲 Incoming: ' + data.callerName); // Simple alert test
  setIncomingCall(data.callerName);
  playRingSound();
});
    // ✅ Call Accepted - Both users connected
    socket.on('user_joined', (data) => {
      console.log('✅ User joined:', data);
      setCallStatus('connected');
      setIncomingCall(null);
    });

    // ❌ Call Rejected
    socket.on('call_rejected', () => {
      console.log('❌ Call rejected');
      alert('Call rejected! 📵');
      setIncomingCall(null);
    });

    // 📨 Receive Translation
    socket.on('receive_translation', (data) => {
      console.log('✅ Received:', data);
      setReceivedText(data.translated);

      setChatHistory(prev => [...prev, {
        sender: data.name,
        original: data.original,
        translated: data.translated,
        time: new Date().toLocaleTimeString(),
        isMe: false
      }]);

      const speak = () => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(data.translated);
        utterance.lang = data.targetLang || 'en-US';
        utterance.volume = 1;
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
      };

      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setTimeout(speak, 200);
      } else {
        speak();
      }
    });

    return () => {
      socket.off('connect');
      socket.off('incoming_call');
      socket.off('user_joined');
      socket.off('call_rejected');
      socket.off('receive_translation');
    };
  }, []);

  const handleLogin = ({ name, room, lang, translateCode }) => {
    setUser({ name, room, lang, translateCode });
    socket.emit('join_room', { name, room, lang, translateCode });
  };

  // ✅ Accept Call
  const handleAcceptCall = () => {
    setIncomingCall(null);
    setCallStatus('connected');
    socket.emit('call_accepted', { room: user.room });
    playRingSound();
  };

  // ❌ Reject Call
  const handleRejectCall = () => {
    socket.emit('call_rejected', { room: user.room });
    setIncomingCall(null);
  };

  const handleUpdateProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Chrome browser use பண்ணுங்க!');
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.lang = user.lang;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      playBeepSound();
    };

    recognition.onresult = async (event) => {
      const text = event.results[0][0].transcript;
      console.log('🗣️ Heard:', text);
      setMyText(text);
      await translateAndSend(text);
    };

    recognition.onend = () => setIsListening(false);

    recognition.onerror = (e) => {
      console.log('❌ Error:', e.error);
      setIsListening(false);
      if (e.error === 'not-allowed') {
        alert('Microphone permission allow பண்ணுங்க!');
      }
    };

    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const translateAndSend = async (text) => {
    try {
      const from = user.translateCode || 'ta';
      const to = from === 'en' ? 'ta' : 'en';
      const targetLang = from === 'en' ? 'ta-IN' : 'en-US';

      const res = await axios.post('https://voice-translate-server.onrender.com/translate', {
        text, from, to
      });

      const translated = res.data.translated;
      console.log('✅ Translated:', translated);
      setMyTranslated(translated);

      setChatHistory(prev => [...prev, {
        sender: user.name,
        original: text,
        translated: translated,
        time: new Date().toLocaleTimeString(),
        isMe: true
      }]);

      socket.emit('translated_text', {
        name: user.name,
        room: user.room,
        original: text,
        translated: translated,
        targetLang: targetLang
      });

    } catch (error) {
      console.log('❌ Translation error:', error);
    }
  };

  if (!user) return <Login onLogin={handleLogin} />;

  if (showProfile) return (
    <Profile
      user={user}
      chatHistory={chatHistory}
      onBack={() => setShowProfile(false)}
      onUpdateProfile={handleUpdateProfile}
    />
  );

  return (
    <>
      {/* 📲 Incoming Call Popup */}
      {incomingCall && (
        <IncomingCall
          callerName={incomingCall}
          onAccept={handleAcceptCall}
          onReject={handleRejectCall}
        />
      )}

      <CallScreen
        user={user}
        callStatus={callStatus}
        isListening={isListening}
        startListening={startListening}
        stopListening={stopListening}
        myText={myText}
        myTranslated={myTranslated}
        receivedText={receivedText}
        chatHistory={chatHistory}
        onOpenProfile={() => setShowProfile(true)}
       onEndCall={() => {
  playDisconnectSound();
  socket.emit('leave_room', { room: user.room }); // ← Add this!
  setUser(null);
  setCallStatus('waiting');
  setMyText('');
  setMyTranslated('');
  setReceivedText('');
  setChatHistory([]);
  setIncomingCall(null);
}}
        onToggleMute={(muted) => console.log('Muted:', muted)}
        onToggleSpeaker={(speaker) => console.log('Speaker:', speaker)}
      />
    </>
  );
}

export default App;