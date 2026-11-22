import { extractWebpage } from "./tools/extractWebpage.js";

const result =await extractWebpage({ url: "https://react.dev/learn" });

console.log(result);