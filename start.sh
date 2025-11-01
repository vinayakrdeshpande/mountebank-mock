#!/bin/sh

# Start the dynamic configuration watcher
node dynamic-config.js &

# Wait a moment for initial config to be generated
sleep 2

# Start Mountebank with the dynamic config on control port 2525
mb --configfile ./config.json --allowInjection --port 2525