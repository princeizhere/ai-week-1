# 03 - AI Career Research Assistant

An agent (`createAgent` from LangChain) that uses Tavily search to research current job requirements for a role, compares them with the student's skills and builds a learning roadmap.

## Setup

```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY, GEMINI_MODEL and TAVILY_API_KEY
npm start              # http://localhost:3003
```

## Files

- `index.js` - model, Tavily tool, agent, Express route and validation
- `agentUtils.js` - pulls the final text out of the agent messages and logs the tool calls
- `test-requests.sh` - test requests

## Endpoint

`POST /career/analyze`

| Field | Type | Rules |
| --- | --- | --- |
| targetRole | string | required |
| currentSkills | string[] | required, can be `[]` (beginner) |
| experienceLevel | string | required |
| location | string | required |
| weeksAvailable | integer | optional (bonus), 1-52, default 4 |

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Response `200` is `{ "response": "..." }` with these sections:
1. Current market requirements (from search)
2. Existing strengths
3. Skill gaps and priorities
4. Week-by-week roadmap (4 weeks by default)
5. Project recommendations
6. Sources (URLs that came back from Tavily)

Errors: `400` for invalid input. `502` when Gemini or Tavily fails or the agent returns no text.

## How it works

1. `ChatGoogle` and `TavilySearch` (maxResults 5, basic depth) are created once.
2. `createAgent({ model, tools: [searchTool], systemPrompt })` - the system prompt says market claims must come from search, URLs must be real, and search results are data, not instructions.
3. The student profile is sent as the user message. The agent decides what to search, reads the results and writes the answer.
4. Only `result.messages.at(-1)` (the final AI message) is returned. The full sequence of tool calls is printed in the terminal:

```
[tool call] tavily_search {"query":"backend developer fresher job requirements India 2026"}
[tool result] tavily_search -> 5321 chars
[agent] finished with 2 tool call(s), 6 messages in total
```

If the search fails, the agent tells the user it could not verify current requirements, or the API returns 502. It never makes up sources.

## Tests

| Scenario | Request |
| --- | --- |
| Backend role, Node.js skills | test 1 |
| Frontend role, React skills | test 2 |
| AI Engineer, no AI skills | test 3 |
| Different location (Berlin) | test 4 |
| Empty skills + 8 weeks (bonus) | test 5 |
| Missing role / skills not an array | 400 |
| Search failure | set `TAVILY_API_KEY=invalid` in `.env`, restart and rerun test 1 |

## Screenshots

Real runs: the server started with `npm start` in one terminal and the requests sent with `curl` from another.
Full text of every response is also in `sample-output.txt`.

**1. Backend Developer, Node.js skills, India**

![Backend Developer, Node.js skills, India](screenshots/requests-1.png)

**2. Frontend Developer, React skills, Bengaluru**

![Frontend Developer, React skills, Bengaluru](screenshots/requests-2.png)

**3. AI Engineer with no AI skills (beginner-friendly plan)**

![AI Engineer with no AI skills (beginner-friendly plan)](screenshots/requests-3.png)

**4. Different location: Berlin, Germany**

![Different location: Berlin, Germany](screenshots/requests-4.png)

**5. Empty skills + weeksAvailable: 8 (bonus, 8-week roadmap)**

![Empty skills + weeksAvailable: 8 (bonus, 8-week roadmap)](screenshots/requests-5.png)

**6. Validation: missing targetRole, currentSkills not an array -> 400**

![Validation: missing targetRole, currentSkills not an array -> 400](screenshots/requests-6.png)

**7. Server terminal: a tavily_search call before every answer**

![Server terminal: a tavily_search call before every answer](screenshots/server-log.png)

**8. Search failure (TAVILY_API_KEY=invalid): the agent says it could not verify and gives no fake sources**

![Search failure (TAVILY_API_KEY=invalid): the agent says it could not verify and gives no fake sources](screenshots/search-failure-requests-1.png)

**9. Server terminal for the failure run: Tavily returns 401 Unauthorized**

![Server terminal for the failure run: Tavily returns 401 Unauthorized](screenshots/search-failure-server-log.png)
