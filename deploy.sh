#!/bin/bash
# Deployment script for Vita Aire Web UI (Vite version, build on Mac)

# Variables
PI_USER=pi
PI_HOST=vita.local
PI_PASS='qwer'

# Step 1: Ensure Node.js and npm are installed on the Pi
sshpass -p "$PI_PASS" ssh $PI_USER@$PI_HOST \
  "if ! command -v node &> /dev/null; then \
     curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash - && \
     sudo apt-get install -y nodejs; \
   fi"

# Step 1.5: Ensure playerctl is installed on the Pi
sshpass -p "$PI_PASS" ssh $PI_USER@$PI_HOST \
  "if ! command -v playerctl &> /dev/null; then \
     sudo apt-get update && sudo apt-get install -y playerctl; \
   fi"

# Step 2: Build frontend locally (on Mac)
cd webui/client
npm install
npm run build
cd ../..

# Step 3: Build backend locally (on Mac)
cd webui
npm install # Ensure backend dev dependencies are installed for build
npm run build
cd ..

# Step 4: Copy project to Pi (include dist folders, exclude node_modules)
sshpass -p "$PI_PASS" rsync -a --exclude=node_modules webui/ $PI_USER@$PI_HOST:~/webui

# Step 5: Install backend production dependencies on Pi
sshpass -p "$PI_PASS" ssh $PI_USER@$PI_HOST \
  "cd ~/webui && npm install --production"

# Step 6: Copy systemd service file to Pi
sshpass -p "$PI_PASS" rsync -a webui.service $PI_USER@$PI_HOST:~/webui.service

# Step 7: Install and enable systemd service on Pi
sshpass -p "$PI_PASS" ssh $PI_USER@$PI_HOST \
  "sudo mv ~/webui.service /etc/systemd/system/webui.service && \
   sudo systemctl daemon-reload && \
   sudo systemctl enable webui.service && \
   sudo systemctl restart webui.service" # Use restart to ensure latest code is loaded

# Step 8: Verify service status (optional, for debugging)
sshpass -p "$PI_PASS" ssh $PI_USER@$PI_HOST "sudo systemctl status webui.service"
