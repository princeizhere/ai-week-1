import { tool } from "langchain";
import { z } from "zod";
import { TavilySearch } from "@langchain/tavily";
import { findProduct, filterProducts, checkStock, calculateBundle } from "./storeService.js";

function log(name, args, result) {
  console.log(`[tool executed] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(result).slice(0, 300)}`);
}

export const searchProduct = tool(
  async ({ productName }) => {
    const result = findProduct(productName);
    log("search_product", { productName }, result);
    return JSON.stringify(result);
  },
  {
    name: "search_product",
    description: "Looks up ONE product in OUR store by name and returns its store price (INR), RAM, category and stock.",
    schema: z.object({
      productName: z.string().min(1).describe("Product name, e.g. 'MacBook Air'"),
    }),
  }
);

export const filterProductsTool = tool(
  async (args) => {
    const result = filterProducts(args);
    log("filter_products", args, result);
    return JSON.stringify(result);
  },
  {
    name: "filter_products",
    description:
      "Lists products in OUR store for a category (laptop or accessories), optionally with a maximum price (inclusive) and minimum RAM. " +
      "Results include out-of-stock items with inStock false.",
    schema: z.object({
      category: z.string().min(1).describe("Store category: 'laptop' or 'accessories'"),
      maxPrice: z.number().nonnegative().finite().optional().describe("Maximum price in INR, inclusive"),
      minRamGB: z.number().int().positive().max(256).optional().describe("Minimum RAM in GB, e.g. 16"),
    }),
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    const result = checkStock(productName);
    log("check_stock", { productName }, result);
    return JSON.stringify(result);
  },
  {
    name: "check_stock",
    description: "Checks if ONE product is available in OUR store right now and how many units are left.",
    schema: z.object({
      productName: z.string().min(1).describe("Product name, e.g. 'Dell Inspiron'"),
    }),
  }
);

// bonus tool
export const calculateBundleTool = tool(
  async ({ items, budget }) => {
    const result = calculateBundle(items, budget);
    log("calculate_bundle_price", { items, budget }, result);
    return JSON.stringify(result);
  },
  {
    name: "calculate_bundle_price",
    description: "Calculates the exact combined store price of several products (with quantities) and checks it against a budget. Use it for any bundle total.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().min(1),
            quantity: z.number().int().positive().max(50).default(1),
          })
        )
        .min(1)
        .describe("Products to combine"),
      budget: z.number().nonnegative().finite().optional().describe("Budget in INR"),
    }),
  }
);

export function makeWebSearch() {
  return new TavilySearch({
    tavilyApiKey: process.env.TAVILY_API_KEY,
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
  });
}

export const storeTools = [searchProduct, filterProductsTool, checkStockTool, calculateBundleTool];
