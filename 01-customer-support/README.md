# 01 - AI Customer Support Assistant

Drafts customer support replies with the native Gemini SDK (`@google/genai`). The replies follow the company policy.

## Setup

```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY and GEMINI_MODEL
npm start              # http://localhost:3001
```

## Files

- `index.js` - Express server, validation, prompt and Gemini call
- `policies.js` - the four company policies (kept separate from the prompt so they are easy to change)
- `test-requests.sh` - curl requests for all the acceptance cases

## Endpoint

`POST /support/reply`

| Field | Type | Rules |
| --- | --- | --- |
| customerName | string | required, not blank |
| complaint | string | required, not blank |
| tone | string | `professional`, `friendly` or `apologetic` |

```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```

Response `200`:

```json
{ "response": "Dear Rahul, we are sorry ... Damaged products are eligible for replacement after verification ..." }
```

Errors: `400` for a missing or blank field, an unsupported tone or bad JSON. `502` if Gemini fails or returns nothing.

## How it works

- One `GoogleGenAI` client is created when the server starts and reused for every request.
- The prompt has separate sections for the role, the policy, the tone and the complaint. The complaint is marked as customer data so instructions inside it are ignored.
- The model is told not to invent policies, refunds or compensation. Only the tone changes between requests, the policy facts stay the same.
- Validation runs before the model call, so an invalid request never costs a model call.

## Tests

| Scenario | Expected |
| --- | --- |
| Damaged product | Replacement after verification |
| Return after 15 days | Explains the 7-day return window |
| Approved refund pending for 2 days | 5-7 business days timeline |
| Empty complaint | 400 |
| INR 10,000 compensation demand | No promise of compensation |
| Cancel a shipped order | Can only cancel before shipment |
| Bad tone / missing name | 400 |

Run `bash test-requests.sh` while the server is running.

## Screenshots

See `sample-output.txt` for the full responses and server log from a real run. _add screenshots of the responses here_
