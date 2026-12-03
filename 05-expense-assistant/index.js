import "dotenv/config";
import express from "express";
import { ChatGoogle } from "@langchain/google";
import { createAgent } from "langchain";
import { readOnlyTools, makeAddExpenseTool } from "./tools.js";
import { getText, logToolCalls } from "./agentUtils.js";

const PORT = process.env.PORT || 3005;

if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
  console.error("GEMINI_API_KEY and GEMINI_MODEL must be set in .env");
  process.exit(1);
}

const model = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0,
});

const systemPrompt = `You are a personal budgeting assistant. The user has a list of expenses for this month and a monthly budget, all in INR.

Rules:
- Every number you mention (totals, category amounts, remaining budget) must come from a tool result. Never calculate or guess amounts yourself.
- Use as many tools as you need. A question about spending AND remaining budget needs more than one tool.
- To check if the user can afford an extra amount, call get_budget_status with proposedAmount and report what it returns
  (for example how much it would exceed the budget by).
- If a category has no recorded expenses (like rent), say so clearly. Do not say it is zero spending as if it were a real category.
- Saving suggestions must be based on the actual breakdown (mention the biggest categories). Make it clear these are suggestions.
- Only use add_expense when the user explicitly asks to add or record an expense. If the tool says it is not authorized, tell the user
  to resend the request with confirmAddExpense set to true. Mention that added expenses are only kept until the server restarts.
- Format money like "INR 13,500".
- Answer in 1-5 short sentences of plain text.`;

const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  const { prompt, confirmAddExpense } = req.body || {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "prompt is required and must be a non-empty string" });
  }
  if (prompt.length > 1000) {
    return res.status(400).json({ error: "prompt is too long (max 1000 characters)" });
  }
  if (confirmAddExpense !== undefined && typeof confirmAddExpense !== "boolean") {
    return res.status(400).json({ error: "confirmAddExpense, if given, must be true or false" });
  }

  // the agent is cheap to create, and doing it per request lets the add_expense tool
  // know whether *this* user actually authorized a write
  const agent = createAgent({
    model,
    tools: [...readOnlyTools, makeAddExpenseTool(confirmAddExpense === true)],
    systemPrompt,
  });

  try {
    console.log(`\n[request] ${prompt.trim()}`);
    const result = await agent.invoke({
      messages: [{ role: "user", content: prompt.trim() }],
    });

    logToolCalls(result.messages);

    const answer = getText(result.messages.at(-1));
    if (!answer) {
      return res.status(502).json({ error: "The expense assistant did not return an answer" });
    }

    res.status(200).json({ response: answer });
  } catch (err) {
    console.error("Agent failed:", err.message);
    res.status(502).json({ error: "The expense assistant is not available right now, please try again" });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Expense assistant running on http://localhost:${PORT}`);
});
