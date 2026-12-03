// run with: npm run test:tools   (no API keys needed, only the store tools are tested)
import assert from "node:assert/strict";
import { findProduct, filterProducts, checkStock, calculateBundle, ramInGB } from "./storeService.js";
import { filterProductsTool, searchProduct } from "./tools.js";

assert.equal(findProduct("MacBook Air").product.priceINR, 90000);
assert.equal(findProduct("  macbook ").product.name, "MacBook Air");
assert.equal(findProduct("iPhone").found, false);
assert.equal(ramInGB("16GB"), 16);
assert.equal(ramInGB(undefined), null);

const under60k = filterProducts({ category: "laptop", maxPrice: 60000 });
assert.deepEqual(under60k.products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]); // 60000 included

const sixteenGb = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
assert.deepEqual(sixteenGb.products.map((p) => p.name), ["ASUS Vivobook", "Dell Inspiron"]);
assert.deepEqual(sixteenGb.products.filter((p) => p.inStock).map((p) => p.name), ["ASUS Vivobook"]);

assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).count, 0);
assert.equal(checkStock("Dell Inspiron").available, false);
assert.equal(checkStock("ASUS Vivobook").stock, 5);

const bundle = calculateBundle([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }], 60000);
assert.equal(bundle.totalINR, 56500);
assert.equal(bundle.withinBudget, true);
console.log("all store rules pass");

console.log(await searchProduct.invoke({ productName: "Dell Inspiron" }));
try {
  await filterProductsTool.invoke({ category: "laptop", maxPrice: -10 });
} catch {
  console.log("negative maxPrice rejected by zod");
}
