# Deployment Instructions for Vita Aire Web Interface

## Goal

Develop a **Node.js + Express + React/TypeScript web interface** for the Vita Aire speaker.  
Code is developed on my Mac Mini using Gemini CLI, then deployed to my Raspberry Pi 2 (hostname `vita.local`, user `pi`).  

---

## Workflow

### 1. Generate Project

- Scaffold a fullstack project:
  - **Backend**: Node.js + Express.
  - **Frontend**: React + TypeScript + TailwindCSS.
- Place files in `./webui` folder.

### 2. Test Locally on Mac

Commands to run locally:

```bash
cd webui
npm install
npm run dev
```

Access via [http://localhost:3000](http://localhost:3000).

---

### 3. Deploy to Raspberry Pi

Provide deployment script `deploy.sh` with these steps:

```bash
#!/bin/bash
# Deployment script for Vita Aire Web UI

# Variables
PI_USER=pi
PI_HOST=vita.local
APP_DIR=webui

# Step 1: Copy project to Pi
scp -r $APP_DIR $PI_USER@$PI_HOST:~/

# Step 2: Install dependencies on Pi
ssh $PI_USER@$PI_HOST "cd $APP_DIR && npm install --production"

# Step 3: Start app manually for testing
ssh $PI_USER@$PI_HOST "cd $APP_DIR && npm run start"
```

---

### 4. Run as a Systemd Service

Generate `webui.service` for auto-start:

```ini
[Unit]
Description=Vita Aire Web UI
After=network.target

[Service]
ExecStart=/usr/bin/npm start
WorkingDirectory=/home/pi/webui
Restart=always
User=pi
Environment=NODE_ENV=production
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=webui

[Install]
WantedBy=multi-user.target
```

Installation commands:

```bash
scp webui.service pi@vita.local:/home/pi/
ssh pi@vita.local "sudo mv /home/pi/webui.service /etc/systemd/system/"
ssh pi@vita.local "sudo systemctl daemon-reload && sudo systemctl enable webui && sudo systemctl start webui"
```

---

## Deliverables

- Fullstack project in `./webui`.
- `deploy.sh` for automated Mac → Pi deployment.
- `webui.service` for running on boot.

