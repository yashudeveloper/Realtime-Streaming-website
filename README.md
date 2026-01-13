# 🎬 StreamFlow - High-Performance Realtime Video Streamer

StreamFlow is a modern, high-performance web-based video player designed for seamless streaming from direct URLs. It features a custom-built interface with advanced buffering management, a local proxy to bypass network restrictions, and powerful playback controls.

![StreamFlow UI](https://img.shields.io/badge/Stream-Flow-00F5D4?style=for-the-badge&logo=playstation5)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript)
![Node.js](https://img.shields.io/badge/Node.js-Proxy-339933?style=for-the-badge&logo=node.js)

---

## 🚀 Core Concepts

### 1. Direct URL Streaming
Unlike traditional players that require a backend database of videos, StreamFlow works by consuming direct file URLs. It supports standard video containers like **MP4, WebM, and OGG**, as well as adaptive streaming protocols like **HLS (.m3u8)** and **DASH (.mpd)**.

### 2. The Local Proxy Server (`server.js`)
Many video servers block "hotlinking" or cross-origin requests (CORS). StreamFlow includes a Node.js proxy that:
- **Bypasses CORS**: Forwards your request with custom headers to make it look like a direct browser access.
- **Range Request Support**: Forwards `Range` headers, enabling high-speed seeking (jumping to any part of the video) without downloading the entire file.
- **Header Masking**: Mimics standard browser headers to prevent access denial from restrictive servers (like Google Video).

### 3. Smart Buffering & Network Stats
StreamFlow monitors your connection in real-time.
- **Rolling Average Speed**: Calculates your download speed based on how fast the buffer fills.
- **Buffer Ahead**: Shows exactly how many seconds of video are ready for playback.
- **Pause-Buffering**: Unlike many web players, StreamFlow continues to aggressively buffer data even when the video is paused, ensuring a buffer-free experience once you resume.

---

## ✨ Features

- ⚡ **Ultra-Fast Loading**: Instant playback for direct links.
- 🕒 **Watch History**: Automatically saves your recently watched URLs locally.
- ⏩ **Extreme Speed Control**: Playback speeds from **0.1x to 100x** with custom input.
- 📱 **Responsive Design**: Fluid UI that works on all screen sizes.
- 🖥️ **Power Features**: Picture-in-Picture (PiP), Fullscreen, and Precise Time Jumping.
- ⌨️ **Keyboard Shortcuts**: Complete control without touching the mouse.

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (Required for the Proxy Server)

### Installation
1. Clone the repository or download the files.
2. Open a terminal in the project directory.
3. Start the proxy server:
   ```bash
   node server.js
   ```
4. Open your browser and navigate to:
   ```
   http://localhost:4000
   ```

---

## 🔗 Testing with Example Links

Copy and paste these direct links into the StreamFlow input to test the player:

| Format | Example URL (Copy & Paste) |
| :--- | :--- |
| **MP4** | `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4` |
| **MP4** | `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4` |
| **WebM** | `https://dl6.webmfiles.org/elephants-dream.webm` |

> **Pro Tip:** If a link doesn't play immediately due to security restrictions, toggle the **"Use Local Proxy"** switch before clicking Stream!

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| <kbd>Space</kbd> / <kbd>K</kbd> | Play / Pause |
| <kbd>F</kbd> | Toggle Fullscreen |
| <kbd>M</kbd> | Mute / Unmute |
| <kbd>P</kbd> | Picture-in-Picture |
| <kbd>←</kbd> / <kbd>J</kbd> | Back 10 seconds |
| <kbd>→</kbd> / <kbd>L</kbd> | Forward 10 seconds |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Volume Up / Down |
| <kbd>0-9</kbd> | Jump to 0% - 90% of video |
| <kbd>?</kbd> | Show Shortcuts Menu |

---

## 📂 Project Structure

- `index.html` - The main UI structure and layout.
- `styles.css` - Modern "Glassmorphism" UI styling and animations.
- `player.js` - Core logic for video handling, history, and stats.
- `server.js` - Node.js proxy server for bypassing CORS and serving the app.

---

## 📝 License
MIT License. Feel free to use and contribute!
