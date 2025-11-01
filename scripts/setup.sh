#!/usr/bin/env bash
set -euo pipefail

CONVERT_PROJECTS=false
if [[ "${1-}" == "--convert" ]]; then
  CONVERT_PROJECTS=true
fi

echo "Running setup (Unix)..."

command -v node >/dev/null 2>&1 || {
  echo "Node.js not found. Attempting to install..."
  if command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update && sudo apt-get install -y curl
    curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
    sudo apt-get install -y nodejs
  elif command -v yum >/dev/null 2>&1; then
    curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
    sudo yum install -y nodejs
  elif command -v apk >/dev/null 2>&1; then
    sudo apk add --no-cache nodejs npm
  elif command -v brew >/dev/null 2>&1; then
    brew install node
  else
    echo "No supported package manager found. Install Node.js manually: https://nodejs.org/"
    exit 1
  fi
}

echo "Node version: $(node -v)" "npm version: $(npm -v)"

# Ensure mountebank is installed globally
if ! command -v mb >/dev/null 2>&1; then
  echo "Installing mountebank globally..."
  sudo npm install -g mountebank@2.8.2
fi

# Install local dependencies if package.json exists
if [ -f package.json ]; then
  echo "Installing project dependencies..."
  npm install
else
  echo "No package.json found — skipping npm install"
fi

if [ "$CONVERT_PROJECTS" = true ]; then
  echo "Converting project configs..."
  node ./scripts/convert-configs.js --force
fi

echo "Setup complete. Run: npm run start:dynamic or docker-compose up --build"
