# 06 - AI Shopping Advisor and Market Comparison Agent

An agent that combines store catalogue tools (custom) with Tavily web search (external). Store facts come from the store tools, and online prices come from search.

## Setup

```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY, GEMINI_MODEL and TAVILY_API_KEY
npm run test:tools     # tests the store rules without any API key
npm start              # http://localhost:3006
```

## Files

- `data.js` - fictional catalogue
- `storeService.js` - product lookup, filter (category / inclusive max price / min RAM), stock check, bundle price
- `tools.js` - the LangChain tools (Zod schemas) + Tavily setup
- `testTools.js` - assertions for the business rules
- `index.js` - agent + Express route

## Tools

| Tool | Type | Input | What it does |
| --- | --- | --- | --- |
| search_product | custom | `productName` | Store price, RAM and stock for one product (handles partial names like "macbook") |
| filter_products | custom | `category`, `maxPrice?`, `minRamGB?` | Filters in JS. `maxPrice` is inclusive. Out-of-stock items are returned with `inStock: false` |
| check_stock | custom | `productName` | Available or not, and units left |
| calculate_bundle_price | custom (bonus) | `items[{productName, quantity}]`, `budget?` | Exact combined price and budget check |
| tavily_search | external | query | Online prices / specs, only for comparisons |

RAM is stored as a string ("16GB"), so it is converted to a number before comparing. Accessories have no RAM, so they never match a RAM filter.

## Endpoint

`POST /shopping/chat`

```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```

Response `200`:

```json
{ "response": "The ASUS Vivobook (INR 55,000, 16GB RAM) is in stock and fits your budget. The Dell Inspiron also matches but is currently out of stock." }
```

Errors: `400` for a missing/blank prompt or bad JSON. `502` if the agent fails.

## Agent rules (system prompt)

- Store prices, specs and stock only from the store tools. Bundle totals only from `calculate_bundle_price`.
- Web search only for online comparisons or market questions, not for normal store lookups.
- Never present an out-of-stock product as something you can buy now.
- Keep store prices and online prices separate and list the real source URLs.
- Say the comparison is approximate when the exact model/configuration online is unclear.
- General questions ("what is an operating system?") are answered directly without tools.

## Tests

| Prompt | Expected |
| --- | --- |
| Price of MacBook Air? | INR 90,000 (search_product only) |
| Laptops under or equal to INR 60,000? | Lenovo, ASUS, Dell - Dell out of stock |
| Is Dell Inspiron available? | Out of stock |
| Available 16GB laptop within INR 60,000 | ASUS Vivobook |
| Compare ASUS Vivobook with online prices | search_product + tavily_search, approximate comparison with sources |
| Laptop and accessories within INR 60,000 | filter + bundle tool |
| What is an operating system? | Direct answer, no tools |
| Empty prompt | 400 |

Check the terminal to see which tools ran for each request (`[tool executed] ...` and `[tool call] tavily_search ...`).

## Screenshots

Real runs: the server started with `npm start` in one terminal and the requests sent with `curl` from another.
Full text of every response is also in `sample-output.txt`.

**1. MacBook Air price, laptops up to INR 60,000 (Dell shown as out of stock), Dell availability**

![MacBook Air price, laptops up to INR 60,000 (Dell shown as out of stock), Dell availability](screenshots/requests-1.png)

**2. Server terminal: only store tools used, no web search**

![Server terminal: only store tools used, no web search](screenshots/server-log-1.png)

**3. Available 16GB laptop within 60,000 (ASUS Vivobook), online price comparison with sources**

![Available 16GB laptop within 60,000 (ASUS Vivobook), online price comparison with sources](screenshots/requests-2.png)

**4. Server terminal: search_product + tavily_search for the comparison**

![Server terminal: search_product + tavily_search for the comparison](screenshots/server-log-2.png)

**5. Laptop + accessories bundle within budget, general OS question, empty prompt -> 400**

![Laptop + accessories bundle within budget, general OS question, empty prompt -> 400](screenshots/requests-3.png)

**6. Server terminal: filter_products + calculate_bundle_price, and no tools for the OS question**

![Server terminal: filter_products + calculate_bundle_price, and no tools for the OS question](screenshots/server-log-3.png)
