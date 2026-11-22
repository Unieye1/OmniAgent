import { tavily } from "@tavily/core";

const tavilyClient = tavily({
  apiKey: process.env.TAVILY_API_KEY,
});


export async function webSearch({ query }) {
  const response = await tavilyClient.search(query, {
    maxResults: 5,
    searchDepth: "basic",
  });

  return response.results;
}