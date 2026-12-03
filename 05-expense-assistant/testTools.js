// run with: npm run test:tools   (no API key needed)
// compares the calculations against the reference table from the assignment
import assert from "node:assert/strict";
import { getTotal, getCategoryTotal, getBreakdown, getBudgetStatus } from "./expenseService.js";
import { getCategoryExpenses, getBudgetStatusTool, makeAddExpenseTool } from "./tools.js";

assert.equal(getTotal(), 13500);
assert.equal(getCategoryTotal("food").total, 2200);
assert.equal(getCategoryTotal(" Travel ").total, 1800);
assert.equal(getCategoryTotal("shopping").total, 5500);
assert.equal(getCategoryTotal("entertainment").total, 2200);
assert.equal(getCategoryTotal("utilities").total, 1800);
assert.equal(getCategoryTotal("rent").found, false);
assert.equal(getBreakdown().highestCategory, "shopping");
assert.equal(getBudgetStatus().remaining, 6500);
assert.equal(getBudgetStatus(8000).exceedsBudgetBy, 1500);
assert.equal(getBudgetStatus(5000).fitsInBudget, true);
console.log("all calculations match the reference values");

console.log(getBreakdown());
console.log(await getCategoryExpenses.invoke({ category: "rent" }));
console.log(await getBudgetStatusTool.invoke({ proposedAmount: 8000 }));

try {
  await getBudgetStatusTool.invoke({ proposedAmount: -50 });
} catch (err) {
  console.log("negative amount rejected by zod");
}

console.log(await makeAddExpenseTool(false).invoke({ category: "food", amount: 300 }));
console.log("total still", getTotal());
