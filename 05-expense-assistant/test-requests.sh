#!/bin/bash
# start the server first (npm start), then: bash test-requests.sh
URL=http://localhost:${PORT:-3005}/expenses/chat

send() {
  sleep 10   # free Gemini tier only allows a few requests per minute
  echo "---- $1"
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d "{\"prompt\":\"$1\"}"
  echo
}

send "How much have I spent?"
send "How much did I spend on food?"
send "Which category is highest?"
send "How much budget remains?"
send "Can I spend another INR 8,000?"
send "How can I reduce expenses?"
send "How much did I spend on rent?"
send "Where am I spending the most money and how much budget is left?"

echo "---- add expense WITHOUT confirmation (should not be added)"
curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of 300 rupees"}'
echo "---- add expense WITH confirmation (bonus)"
curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of 300 rupees","confirmAddExpense":true}'
echo "---- Empty prompt (400)"
curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d '{"prompt":""}'
