# AI Engineering - Week 1 Assignments

Six small Express backends built with Node.js, Gemini, LangChain, Tavily and Zod.
Each folder is a separate project with its own `package.json`, `.env.example`, README and test script.

| # | Folder | Endpoint | Main concept | Port |
| --- | --- | --- | --- | --- |
| 01 | [01-customer-support](01-customer-support) | `POST /support/reply` | Gemini SDK (`@google/genai`) | 3001 |
| 02 | [02-interview-evaluator](02-interview-evaluator) | `POST /interview/evaluate` | LangChain `llm.invoke()` | 3002 |
| 03 | [03-career-research](03-career-research) | `POST /career/analyze` | `createAgent` + Tavily search | 3003 |
| 04 | [04-university-helpdesk](04-university-helpdesk) | `POST /helpdesk/chat` | One custom tool (`tool` + Zod) | 3004 |
| 05 | [05-expense-assistant](05-expense-assistant) | `POST /expenses/chat` | Four custom tools | 3005 |
| 06 | [06-shopping-advisor](06-shopping-advisor) | `POST /shopping/chat` | Custom tools + Tavily | 3006 |

## Running any assignment

```bash
cd 01-customer-support
npm install
cp .env.example .env      # then put your real keys in .env
npm start
bash test-requests.sh     # in a second terminal
```

- `GEMINI_API_KEY` and `GEMINI_MODEL` are needed for all of them.
- `TAVILY_API_KEY` is only needed for 03 and 06.
- Model used: `gemini-3.5-flash-lite` (`gemini-2.5-flash` is no longer available to new API keys).
- `.env` is in `.gitignore`. Only `.env.example` with placeholders is committed.

## Common behaviour

- Request fields are validated before any model call. Invalid input returns **400**.
- If Gemini or Tavily fails, or the model returns an empty answer, the API returns **502** with a generic message.
- Success returns **200** with `{ "response": "..." }`.
- The agents (03-06) return only the final AI message. Tool calls are printed in the server terminal instead
  (`[tool call]`, `[tool executed]`, `[tool result]` lines) to show that the tools really ran.
- All calculations and lookups in 04-06 are plain JavaScript. The model only decides which tool to call and explains the result.
- 04, 05 and 06 have an offline test (`npm run test:tool` / `npm run test:tools`) that checks the business logic without an API key.

## Test results and screenshots

Every folder has a `sample-output.txt` with the real responses from `test-requests.sh` and the server
terminal log (tool calls) from my run, and a `screenshots/` folder with real terminal screenshots
(curl requests + server log) that are shown in that folder's README. To rerun one and refresh that file:

```bash
bash run-tests.sh 05-expense-assistant
```

The agent test scripts wait 10 seconds between requests because the free Gemini tier only allows a few requests per minute
(going over it gives a 502, which is the expected error handling).
