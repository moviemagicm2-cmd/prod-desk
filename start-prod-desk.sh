#!/bin/sh
# Start Prod Desk on Mac or Linux: sh start-prod-desk.sh
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install the LTS version from https://nodejs.org and run this again."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "First start: downloading the parts Prod Desk needs. This takes a few minutes..."
  npm install || { echo "The download failed. Check your internet connection and try again."; exit 1; }
fi

if [ ! -f dist/index.html ]; then
  echo "Building Prod Desk..."
  npm run build || { echo "The build failed. See the messages above."; exit 1; }
fi

URL="http://localhost:${PORT:-5173}/app"
echo "Prod Desk is starting: $URL"
echo "Keep this window open while you work. Press Ctrl+C to stop."
( sleep 2; if command -v open >/dev/null 2>&1; then open "$URL"; elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL"; fi ) &
exec node server.mjs
