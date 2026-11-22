import "dotenv/config";
import { webSearch } from "./tools/webSearch.js";

const results = await webSearch({ query: "Latest developments in RAG" });

console.log("First result:");
console.log(results[0]);

console.log("\nRaw content:");
console.log(results[0].rawContent);
console.log("results",results)