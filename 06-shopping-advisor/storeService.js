// store business logic in plain JS. The agent only explains what these return.
import { products } from "./data.js";

function normalize(text) {
  return String(text).toLowerCase().replace(/\s+/g, " ").trim();
}

// "16GB" -> 16, missing ram (accessories) -> null
export function ramInGB(ram) {
  if (!ram) return null;
  const match = String(ram).match(/(\d+)\s*gb/i);
  return match ? Number(match[1]) : null;
}

function toPublic(p) {
  return {
    name: p.name,
    category: p.category,
    priceINR: p.price,
    ram: p.ram ?? "not applicable",
    stock: p.stock,
    inStock: p.stock > 0,
  };
}

export function findProduct(productName) {
  const wanted = normalize(productName);
  if (!wanted) return { found: false, message: "Empty product name." };

  // exact name, then partial name ("macbook" -> MacBook Air)
  const exact = products.find((p) => normalize(p.name) === wanted);
  if (exact) return { found: true, product: toPublic(exact) };

  const partial = products.filter(
    (p) => normalize(p.name).includes(wanted) || wanted.includes(normalize(p.name))
  );
  if (partial.length === 1) return { found: true, product: toPublic(partial[0]) };
  if (partial.length > 1) {
    return { found: false, ambiguous: true, message: "More than one product matches.", matches: partial.map((p) => p.name) };
  }
  return { found: false, message: `"${productName}" is not in the store catalogue.`, catalogue: products.map((p) => p.name) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const cat = normalize(category);
  const matches = products.filter((p) => {
    if (normalize(p.category) !== cat) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false; // maxPrice is inclusive
    if (minRamGB !== undefined) {
      const ram = ramInGB(p.ram);
      if (ram === null || ram < minRamGB) return false; // products without RAM can't meet a RAM requirement
    }
    return true;
  });

  const categories = [...new Set(products.map((p) => p.category))];
  return {
    category: cat,
    filters: { maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null },
    count: matches.length,
    products: matches.map(toPublic),
    note: matches.length
      ? "Products with inStock false are out of stock and cannot be bought right now."
      : `No products match. Store categories: ${categories.join(", ")}.`,
  };
}

export function checkStock(productName) {
  const result = findProduct(productName);
  if (!result.found) return result;
  const { name, stock, inStock } = result.product;
  return { found: true, name, stock, available: inStock, message: inStock ? `${stock} unit(s) in stock.` : "Out of stock." };
}

// bonus: total price of selected items, checked against an optional budget
export function calculateBundle(items, budget) {
  const lines = [];
  const problems = [];

  for (const { productName, quantity } of items) {
    const result = findProduct(productName);
    if (!result.found) {
      problems.push(`${productName}: ${result.message}`);
      continue;
    }
    const p = result.product;
    if (p.stock < quantity) {
      problems.push(`${p.name}: only ${p.stock} in stock, requested ${quantity}`);
    }
    lines.push({ name: p.name, unitPriceINR: p.priceINR, quantity, subtotalINR: p.priceINR * quantity });
  }

  const totalINR = lines.reduce((sum, l) => sum + l.subtotalINR, 0);
  const summary = { items: lines, totalINR, problems };
  if (budget !== undefined) {
    summary.budgetINR = budget;
    summary.withinBudget = totalINR <= budget;
    summary.differenceINR = budget - totalINR; // negative means over budget
  }
  return summary;
}
