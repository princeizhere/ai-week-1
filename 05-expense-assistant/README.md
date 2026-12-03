# 05 - AI Smart Expense Assistant

An agent that answers questions about one month of expenses using four custom tools. All the maths is done in JavaScript, the model never calculates amounts.

## Setup

```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY and GEMINI_MODEL
npm run test:tools     # checks every calculation against the reference table (no API key needed)
npm start              # http://localhost:3005
```

## Files

- `data.js` - starter expenses and the INR 20,000 budget
- `expenseService.js` - calculations using `filter` / `reduce` (total, category total, breakdown, budget status, add expense)
- `tools.js` - the LangChain tools with Zod schemas
- `testTools.js` - assertions against the reference values
- `index.js` - agent + Express route

## Tools

| Tool | Input | Output |
| --- | --- | --- |
| get_total_expenses | `{}` | total spent |
| get_category_expenses | `{ category }` | category total, or not found |
| get_expense_breakdown | `{}` | totals per category, sorted, with % and the highest category |
| get_budget_status | `{ proposedAmount? }` | budget, spent, remaining. With `proposedAmount` it also says if that amount fits and by how much it goes over |
| add_expense (bonus) | `{ category, amount }` | adds to the in-memory list, only when authorized |

I added the optional `proposedAmount` to `get_budget_status` so a question like "can I spend 8,000 more?" is also answered by JavaScript (exceeds by INR 1,500).

**Bonus - add_expense:** the amount must be a positive finite number (Zod). The tool only writes if the request body has `"confirmAddExpense": true`. This check is in the code, so the model cannot authorize itself. The data is only kept in memory and resets when the server restarts.

## Endpoint

`POST /expenses/chat`

| Field | Type | Rules |
| --- | --- | --- |
| prompt | string | required, not blank, max 1000 chars |
| confirmAddExpense | boolean | optional, only needed for adding expenses |

```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```

Response `200`:

```json
{ "response": "Shopping is your highest category at INR 5,500. You have spent INR 13,500 of INR 20,000, so INR 6,500 is left ..." }
```

## Reference values (checked by `npm run test:tools`)

| Category | INR |
| --- | ---: |
| Food | 2,200 |
| Travel | 1,800 |
| Shopping | 5,500 |
| Entertainment | 2,200 |
| Utilities | 1,800 |
| **Total** | **13,500** |
| **Remaining** | **6,500** |

## Tests

| Prompt | Expected |
| --- | --- |
| How much have I spent? | INR 13,500 |
| How much did I spend on food? | INR 2,200 |
| Which category is highest? | Shopping |
| How much budget remains? | INR 6,500 |
| Can I spend another INR 8,000? | Exceeds budget by INR 1,500 |
| How can I reduce expenses? | Suggestions based on the breakdown |
| How much did I spend on rent? | No recorded category |
| Add a food expense (without / with confirm) | Refused / added |
| Empty prompt | 400 |

The terminal shows each tool call with its input and output, e.g.
`[tool executed] get_budget_status({"proposedAmount":8000}) -> {... "exceedsBudgetBy":1500}`.

## Screenshots

Real runs: the server started with `npm start` in one terminal and the requests sent with `curl` from another.
Full text of every response is also in `sample-output.txt`.

**1. Total spent, food total, highest category, remaining budget**

![Total spent, food total, highest category, remaining budget](screenshots/requests-1.png)

**2. Server terminal: tool calls with inputs and the exact JS results**

![Server terminal: tool calls with inputs and the exact JS results](screenshots/server-log-1.png)

**3. Extra INR 8,000 (exceeds by 1,500), saving suggestions, rent (not recorded), combined question**

![Extra INR 8,000 (exceeds by 1,500), saving suggestions, rent (not recorded), combined question](screenshots/requests-2.png)

**4. Server terminal: proposedAmount passed to get_budget_status, two tools for the combined question**

![Server terminal: proposedAmount passed to get_budget_status, two tools for the combined question](screenshots/server-log-2.png)

**5. Bonus add_expense without and with confirmAddExpense, empty prompt -> 400**

![Bonus add_expense without and with confirmAddExpense, empty prompt -> 400](screenshots/requests-3.png)

**6. Server terminal: add_expense refused, then added after confirmation**

![Server terminal: add_expense refused, then added after confirmation](screenshots/server-log-3.png)
