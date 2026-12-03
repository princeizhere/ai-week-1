// all the money calculations are done here in plain JavaScript, the LLM never does the arithmetic
import { expenses, monthlyBudget } from "./data.js";

export function getTotal() {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getCategoryTotal(category) {
  const name = String(category).trim().toLowerCase();
  const items = expenses.filter((e) => e.category === name);

  if (items.length === 0) {
    const known = [...new Set(expenses.map((e) => e.category))];
    return { found: false, category: name, message: `No expenses recorded for "${name}". Recorded categories: ${known.join(", ")}.` };
  }
  return {
    found: true,
    category: name,
    total: items.reduce((sum, e) => sum + e.amount, 0),
    transactions: items.length,
  };
}

export function getBreakdown() {
  const totals = {};
  for (const e of expenses) {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  }
  const total = getTotal();

  const categories = Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentOfSpending: total ? Math.round((amount / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return { currency: "INR", total, highestCategory: categories[0]?.category ?? null, categories };
}

export function getBudgetStatus(proposedAmount) {
  const totalSpent = getTotal();
  const remaining = monthlyBudget - totalSpent;
  const status = {
    currency: "INR",
    monthlyBudget,
    totalSpent,
    remaining,
    percentUsed: Math.round((totalSpent / monthlyBudget) * 1000) / 10,
  };

  if (proposedAmount !== undefined) {
    const afterPurchase = remaining - proposedAmount;
    status.proposedAmount = proposedAmount;
    status.remainingAfterProposed = afterPurchase;
    status.fitsInBudget = afterPurchase >= 0;
    if (afterPurchase < 0) status.exceedsBudgetBy = -afterPurchase;
  }
  return status;
}

// bonus: changes only the in-memory array, everything resets when the server restarts
export function addExpense(category, amount) {
  const nextId = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;
  const expense = { id: nextId, category: String(category).trim().toLowerCase(), amount };
  expenses.push(expense);
  return expense;
}
