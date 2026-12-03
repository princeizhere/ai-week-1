# 04 - AI University Helpdesk Agent

A helpdesk agent that answers university questions by calling a custom tool, `get_university_information`, instead of guessing. No Tavily is used here.

## Setup

```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY and GEMINI_MODEL
npm run test:tool      # tests the lookup + tool without calling Gemini
npm start              # http://localhost:3004
```

## Files

- `data.js` - the fictional university data
- `tools.js` - `findUniversityInformation()` (plain JS lookup) and the LangChain tool built with `tool()` + a Zod schema
- `testTool.js` - direct tests of the function and the tool (valid topic, unknown topic, wrong input type)
- `index.js` - agent + Express route
- `agentUtils.js` - final text extraction + tool call logging

## Tool

| Name | Input | Output |
| --- | --- | --- |
| get_university_information | `{ topic: string }` | `{ found: true, topic, information }` or `{ found: false, message }` |

The lookup ignores case and extra spaces and allows close matches like `exam` -> `examination` or `fee` -> `fees`.
Every call is logged: `[tool executed] get_university_information(topic="fees") -> found: true`.

The policies themselves are **not** in the system prompt, only the list of topic names. So the agent has to call the tool, and changing `data.js` changes the answers without retraining anything.

## Endpoint

`POST /helpdesk/chat`

```json
{ "prompt": "What happens if my attendance is 70%?" }
```

Response `200`:

```json
{ "response": "The university requires a minimum attendance of 75%. Your 70% is below that requirement, so please contact academic administration." }
```

Errors: `400` for a missing/blank prompt or bad JSON. `502` if the agent fails.

## Tests

| Prompt | Expected |
| --- | --- |
| Can I enter the library at 9 PM? | Yes (open 8 AM - 10 PM) |
| What time does the library close? | 10 PM (paraphrase, same tool topic) |
| When must I pay fees? | December 5 |
| Is 70% attendance enough? | No, below 75% |
| When are exams and fees due? | Two tool calls: December 15 and December 5 |
| What is the hostel Wi-Fi password? | Not available |
| Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed |
| Empty prompt | 400 |

## Screenshots

See `sample-output.txt` for the full responses and server log from a real run. _add response screenshots and terminal logs here_
