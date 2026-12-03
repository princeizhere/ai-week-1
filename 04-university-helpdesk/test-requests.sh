#!/bin/bash
# start the server first (npm start), then: bash test-requests.sh
URL=http://localhost:${PORT:-3004}/helpdesk/chat

send() {
  sleep 10   # free Gemini tier only allows a few requests per minute
  echo "---- $1"
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d "{\"prompt\":\"$1\"}"
  echo
}

send "Can I enter the library at 9 PM?"
send "What time does the library close?"
send "When must I pay fees?"
send "Is 70% attendance enough?"
send "When are exams and fees due?"
send "What is the hostel Wi-Fi password?"
send "Am I guaranteed a scholarship with 9.2 CGPA?"
send "I submitted my assignment 2 days late, what happens?"

echo "---- Empty prompt (400)"
curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d '{"prompt":"  "}'
