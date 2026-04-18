# 🎙️ Voice Translator App

A real-time voice translation app that translates Tamil speech to English and vice versa during live calls.

## 🌟 Features

- 🎤 Real-time Speech Recognition
- 🌐 Multi-language Support (Tamil, Hindi, Telugu, Kannada, Malayalam, English)
- 📞 Live Call with Translation
- 💬 Chat History
- 🔔 Incoming Call Notification
- 👤 User Profile
- 🔊 Text-to-Speech Output
- 📱 Mobile Responsive UI

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js |
| Backend | Node.js + Express.js |
| Real-time | Socket.io |
| Speech-to-Text | Web Speech API |
| Translation | MyMemory API (Free) |
| Text-to-Speech | Web Speech Synthesis |
| Hosting | Vercel + Render |

## 🚀 How It Works
User A speaks Tamil
↓
Web Speech API converts to text
↓
MyMemory API translates to English
↓
Socket.io sends to User B
↓
Text-to-Speech plays English audio

## 📦 Installation

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/voice-translate-app.git
cd voice-translate-app
```

### 2. Backend Setup
```bash
cd server
npm install
node server.js
```

### 3. Frontend Setup
```bash
cd client
npm install
npm start
```

## 🌍 Environment

Update IP address in `client/src/App.js`:
```javascript
const socket = io('http://YOUR_IP:5000');
```

## 📱 Usage

1. Open app in Chrome browser
2. Enter your Name and Room ID
3. Select your language
4. Share Room ID with friend
5. Click 🎤 to start speaking
6. Your speech will be translated automatically!

## 👨‍💻 Developer

**Girimurugan**
- 📍 Salem, Tamil Nadu
- 💼 Front-End Developer
- 🛠️ React.js | Node.js | JavaScript

## 📄 License

MIT License - Free to use!