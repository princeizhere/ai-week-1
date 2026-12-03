#!/bin/bash
# start the server first (npm start), then: bash test-requests.sh
# agent calls take a while (search + model), so be patient
URL=http://localhost:${PORT:-3003}/career/analyze

send() {
  sleep 10   # free Gemini tier only allows a few requests per minute
  echo "---- $1"
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$URL" -H "Content-Type: application/json" -d "$2"
  echo
}

send "Backend role, Node.js skills" '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
send "Frontend role, React skills" '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bengaluru"}'
send "AI Engineer, no AI skills" '{"targetRole":"AI Engineer","currentSkills":["Python","SQL"],"experienceLevel":"Fresher","location":"India"}'
send "Different location" '{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"1 year","location":"Berlin, Germany"}'
send "Empty skills + weeksAvailable bonus" '{"targetRole":"DevOps Engineer","currentSkills":[],"experienceLevel":"Student","location":"India","weeksAvailable":8}'
send "Missing target role (400)" '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
send "Skills not an array (400)" '{"targetRole":"Backend Developer","currentSkills":"JavaScript","experienceLevel":"Fresher","location":"India"}'
# search failure: stop the server, set TAVILY_API_KEY=invalid in .env, start again and rerun the first request
