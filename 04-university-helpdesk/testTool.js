// run with: npm run test:tool   (no API key needed, it never calls Gemini)
import { findUniversityInformation, getUniversityInformation } from "./tools.js";

console.log("plain function:");
console.log(findUniversityInformation("library"));
console.log(findUniversityInformation("  FEES "));
console.log(findUniversityInformation("exam"));
console.log(findUniversityInformation("hostel wifi"));

console.log("\nthrough the tool:");
console.log(await getUniversityInformation.invoke({ topic: "attendance" }));
console.log(await getUniversityInformation.invoke({ topic: "parking" }));

try {
  await getUniversityInformation.invoke({ topic: 42 });
} catch (err) {
  console.log("invalid input rejected by zod:", err.message.split("\n")[0]);
}
