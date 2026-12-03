#!/bin/bash
# usage: bash run-tests.sh 01-customer-support
# starts the server, runs its test-requests.sh and saves server + client output to sample-output.txt
set -e
cd "$1"
node index.js > server.log 2>&1 &
PID=$!
sleep 3
PORT=$(grep '^PORT=' .env | cut -d= -f2) bash test-requests.sh > client.log 2>&1 || true
kill $PID
{ echo "===== REQUESTS AND RESPONSES ====="; cat client.log; echo; echo "===== SERVER TERMINAL LOG ====="; cat server.log; } > sample-output.txt
rm client.log server.log
cat sample-output.txt
