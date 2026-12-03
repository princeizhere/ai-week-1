#!/bin/bash
# start the server first (npm start), then: bash test-requests.sh
URL=http://localhost:${PORT:-3006}/shopping/chat

send() {
  sleep 10   # free Gemini tier only allows a few requests per minute
  echo "---- $1"
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d "{\"prompt\":\"$1\"}"
  echo
}

send "What is the price of the MacBook Air?"
send "Which laptops do you have under or equal to INR 60,000?"
send "Is the Dell Inspiron available?"
send "Recommend an available 16GB laptop within INR 60,000"
send "Compare the ASUS Vivobook price in your store with online prices"
send "I need a laptop and accessories within INR 60,000. What should I get?"
send "What is an operating system?"
send "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"

echo "---- Empty prompt (400)"
curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d '{"prompt":"   "}'
