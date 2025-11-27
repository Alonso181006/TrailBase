#!/bin/bash

# === CONFIGURATION ===
REMOTE_USER="abastida"
REMOTE_HOST="remote.students.cs.ubc.ca"
REMOTE_DIR="trailbase"

# === 1. Build React app ===
echo "Building React app..."
cd client || exit 1
npm run build || { echo "Build failed"; exit 1; }
cd ..

# === 2. Copy build to server/public ===
echo ""
echo "Copying build files into server/public..."
rm -rf server/public/*
mkdir -p server/public
cp -r client/dist/* server/public/

# === 3. Prepare remote directory ===
echo ""
echo "Preparing remote directory..."
ssh $REMOTE_USER@$REMOTE_HOST "
    mkdir -p $REMOTE_DIR &&
    cd $REMOTE_DIR &&
    echo 'Cleaning old server folder...' &&
    pkill -f 'node server.js' 2>/dev/null || true &&
    rm -rf server
"

# === 4. Upload new server ===
echo ""
echo "Uploading new server to $REMOTE_HOST..."
scp -r ./server $REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR/


# === 5. Start remote server in a new macOS Terminal ===
echo ""
echo "Starting remote Oracle server in new Terminal window..."
osascript <<EOF
tell application "Terminal"
    do script "ssh $REMOTE_USER@$REMOTE_HOST 'cd $REMOTE_DIR/server && chmod +x ./remote-start.sh && ./remote-start.sh'"
    activate
end tell
EOF

echo ""
read -p "Remote server starting... press Enter AFTER it finishes initial setup to continue."

# === 5. Run application locally ===
echo ""
echo "Setting up SSH tunnel (macOS)..."
chmod +x ./server/scripts/mac/server-tunnel.sh
./server/scripts/mac/server-tunnel.sh

echo "Deployment complete. You can now access your app locally!"
