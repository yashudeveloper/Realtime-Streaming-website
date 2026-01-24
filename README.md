# 🎬 StreamFlow

> A premium, real-time web-based streaming platform with advanced buffering and low-latency playback.

StreamFlow is a modern, high-performance video streaming client designed to bypass common web restrictions like CORS and hotlinking while providing a sleek, responsive, and native-feeling user experience.

---

## 🚀 Overview

StreamFlow solves the problem of unreliable or restricted direct-link video streaming. By integrating a secure Node.js proxy server with a modular frontend built on ES6 modules, it ensures that your streams are accessible, smooth, and persistent.

**Who is it for?**

- **Developers** looking for a clean, modular reference for PWA and video engineering.
- **Streamers** who need a reliable way to view direct video links without browser restrictions.
- **Power Users** who want a customizable, buffer-heavy playback experience.

---

## ✨ Features

- **🛡️ Secure Proxy**: Bypasses CORS and hotlink protection with a built-in Node.js relay.
- **📱 PWA Ready**: Installable on Desktop and Mobile with full offline caching support.
- **📶 Adaptive Streaming**: Native-like support for HLS (.m3u8) and DASH (.mpd) with manual quality selection.
- **🎼 Playlist & Queue**: Manage multiple streams with auto-play and persistent storage.
- **🎨 Glassmorphism UI**: Beautiful, responsive design that scales from 4K monitors to mobile phones.
- **🧠 Smart Buffering**: Advanced health tracking and network speed estimation.
- **💾 Settings Persistence**: Remembers your volume, speed, and mute preferences across sessions.
- **⌨️ Pro Shortcuts**: Full keyboard control (Space, F, M, P, Q, N, B, 0-9).

---

## 🛠️ Tech Stack

- **Frontend**: Vanilla JavaScript (ES6 Modules), Modern CSS (Variables, Clamp, Backdrop filters).
- **Backend**: Node.js (CommonJS), `http`, `https` (Zero-dependency core).
- **Protocols**: HLS, DASH, Direct MP4/WebM/OGG.
- **Libraries**: `hls.js`, `dash.js` (loaded via CDN).
- **PWA**: Service Workers with Cache-First strategy, Web App Manifest.

---

## 📂 Project Structure

```text
StreamFlow/
├── server/                 # Backend Node.js Environment
│   ├── app.js              # Server entry point
│   ├── config/             # Environment & MIME constants
│   ├── controllers/        # Request handlers (Proxy, Static)
│   ├── middleware/         # Security (CORS, Rate Limit, Logs)
│   └── services/           # Core Proxy Engine
├── public/                 # Frontend Web Assets
│   ├── index.html          # Main application entry
│   ├── css/                # Styling (Modern Design System)
│   ├── js/                 # Modular Frontend Logic
│   │   ├── main.js         # Client bootstrap & PWA registry
│   │   └── modules/        # Domain-specific ES Modules
│   └── sw.js               # Service Worker for Offline access
├── .env                    # Configuration (Port, Origins)
├── package.json            # Scripts & Core dependencies
└── README.md               # You are here!
```

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/StreamFlow.git
   cd StreamFlow
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure Environment**
   Create a `.env` file in the root (optional, defaults provided):
   ```env
   PORT=4000
   ALLOWED_ORIGINS=http://localhost:4000
   ```

### Running the App

```bash
npm start
```

Open **[http://localhost:4000](http://localhost:4000)** in your browser.

---

## 📖 Usage

1. **Paste URL**: Enter a direct video link (MP4, M3U8, MPD) into the search bar.
2. **Use Proxy**: Check the "Use Local Proxy" toggle if the video is blocked by CORS.
3. **Add to Queue**: Click the `+` button to save videos for later.
4. **Change Quality**: Click the "Auto/Quality" button in the player to select a specific resolution.
5. **Install**: Click the "Install" button in the header to add StreamFlow to your home screen.

---

## 🗺️ Roadmap

- [x] Backend Hardening (Rate Limiting, Security)
- [x] Full Project Modularization
- [x] Playlist & Queue System
- [x] UI/UX Glow-up (Glassmorphism & Responsive)
- [x] PWA & Offline Support
- [ ] Chromecast & AirPlay Integration
- [ ] User Authentication & Cloud Sync
- [ ] Custom Subtitle support (.vtt / .srt)

---

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information (or "License not specified yet").
