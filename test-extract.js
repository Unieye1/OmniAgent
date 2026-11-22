import { extractWebpage } from "./tools/extractWebpage.js";

const result =await extractWebpage({ url: "https://react.dev/learn/describing-the-ui" });

console.log(result);