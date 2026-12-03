import { tool } from "langchain";
import { z } from "zod";
import { getTotal, getCategoryTotal, getBreakdown, getBudgetStatus, addExpense } from "./expenseService.js";

function log(name, args, result) {
  console.log(`[tool executed] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(result)}`);
}

export const getTotalExpenses = tool(
  async () => {
    const result = { currency: "INR", totalExpenses: getTotal() };
    log("get_total_expenses", {}, result);
    return JSON.stringify(result);
  },
  {
    name: "get_total_expenses",
    description: "Returns the total amount spent this month across all categories, in INR.",
    schema: z.object({}),
  }
);

export const getCategoryExpenses = tool(
  async ({ category }) => {
    const result = getCategoryTotal(category);
    log("get_category_expenses", { category }, result);
    return JSON.stringify(result);
  },
  {
    name: "get_category_expenses",
    description: "Returns how much was spent in ONE category this month (INR), or a not-found result if that category has no expenses.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category in lowercase, e.g. food, travel, shopping, entertainment, utilities"),
    }),
  }
);

export const getExpenseBreakdown = tool(
  async () => {
    const result = getBreakdown();
    log("get_expense_breakdown", {}, result);
    return JSON.stringify(result);
  },
  {
    name: "get_expense_breakdown",
    description: "Returns spending grouped by category, sorted from highest to lowest, with percentages. Use it to find the highest category or to give saving suggestions.",
    schema: z.object({}),
  }
);

export const getBudgetStatusTool = tool(
  async ({ proposedAmount }) => {
    const result = getBudgetStatus(proposedAmount);
    log("get_budget_status", { proposedAmount }, result);
    return JSON.stringify(result);
  },
  {
    name: "get_budget_status",
    description:
      "Returns the monthly budget, total spent and remaining balance in INR. " +
      "If the user asks whether they can afford an extra amount, pass it as proposedAmount and the tool calculates whether it fits.",
    schema: z.object({
      proposedAmount: z.number().positive().finite().optional().describe("Optional extra amount in INR the user wants to spend"),
    }),
  }
);

export const readOnlyTools = [getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatusTool];

// bonus tool. Permission is checked here in code, not left to the model.
// `authorized` comes from the request body (confirmAddExpense: true), so the model cannot grant it to itself.
export function makeAddExpenseTool(authorized) {
  return tool(
    async ({ category, amount }) => {
      if (!authorized) {
        const result = {
          added: false,
          reason: "Not authorized. The user must resend the request with confirmAddExpense set to true.",
        };
        log("add_expense", { category, amount }, result);
        return JSON.stringify(result);
      }
      const expense = addExpense(category, amount);
      const result = { added: true, expense, note: "Saved in memory only, it will reset when the server restarts." };
      log("add_expense", { category, amount }, result);
      return JSON.stringify(result);
    },
    {
      name: "add_expense",
      description: "Records a new expense. Only use it when the user clearly asks to add/record an expense.",
      schema: z.object({
        category: z.string().min(1).describe("Expense category in lowercase"),
        amount: z.number().positive().finite().describe("Amount in INR, must be positive"),
      }),
    }
  );
}
