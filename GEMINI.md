# Vita Aire Speaker – Web Interface Specification

also see ./DEPLOYMENT.md

## 🎯 Purpose
Provide a clean, mobile-friendly **web interface** to control and monitor the Vita Aire smart speaker from a phone, laptop, or even Apple Watch.  

---

## 🌐 Goals
- Accessible at `http://vita.local` on the local network.
- Minimal resource usage (runs comfortably on Raspberry Pi 2).
- Cross-device compatible (responsive mobile-first design).
- Extensible (future features like EQ presets, LED control, or DSP tuning).

---

## ⚙️ Core Features
- **Playback status**:
  - Current source (Spotify / AirPlay / Bluetooth).
  - Track metadata (title, artist, album art if available).
- **Controls**:
  - Play / Pause.
  - Volume slider (linked to ALSA / PulseAudio / PipeWire).
  - Source selection (future).
- **System status**:
  - Service health (raspotify, shairport-sync, bluetooth).
  - Network status (IP, Wi-Fi SSID).
  - CPU load & temperature.
- **Admin actions**:
  - Restart services.
  - System reboot/shutdown.

---

## 🛠️ Implementation Options

### 1. Custom Node.js + TypeScript App
- **Backend**: Node.js + Express.
  - REST endpoints for `/status`, `/playpause`, `/volume`, `/restart`.
  - Interfaces with D-Bus, ALSA/PulseAudio, and `systemctl`.
- **Frontend**: React + TypeScript + TailwindCSS.
  - Single-page app, responsive UI.
  - WebSockets for live updates (track metadata, volume changes).
- **Deployment**: Runs as a `systemd` service, autostarts on boot.

✅ Best balance between flexibility, modern dev stack, and future features.

---

### 2. Existing Lightweight Web UI Projects
- **Snapcast Web UI** (multiroom audio controller).
- **Mopidy + Iris** (full-featured music server + web client).
- **Volumio / Moode** (full OS distributions with UI).
  
⚠️ These are heavier, and may overlap with functionality you already get from Spotify/AirPlay/Bluetooth.

---

### 3. Ultra-light Custom Dashboard
- Backend: Flask (Python) or Express (Node.js).
- Frontend: Single HTML/JS page.
- Simple REST API (`/status`, `/playpause`, `/volume`).
- Minimal CPU/RAM load.

✅ Great if you only want **status + basic controls**.

---

## 📐 Recommended Approach
- **Option 1**: Node.js + Express + React/TypeScript frontend.
- Start lightweight (status + volume control).
- Expand later with:
  - Track metadata & album art (from Spotify D-Bus).
  - DSP/EQ controls (CamillaDSP integration).
  - LED effect toggles.
  - Voice control integration (if Alexa SDK added in Phase 4).

---

## 🔮 Future Ideas
- **Album art display** on small external screen or Waveshare XPT2046.
- **Apple Watch web shortcut** → quick volume/mute control.
- **Secure remote access** via Tailscale/VPN for control outside home network.

---

## Initial build
- **Build on mac** in current folder which is ~/Sites/vitaaire and put web files in ~/Sites/vitaaire/web
