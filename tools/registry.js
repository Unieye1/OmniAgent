import { webSearch } from "./webSearch.js";
import { extractWebpage } from "./extractWebpage.js";

export const toolRegistry = {
  webSearch: {
    definition: {
      type: "function",
      function: {
        name: "webSearch",
        description:
          "Search the web for current information about a topic. Use this when the user asks about recent events, current information, or needs web research.",
        parameters: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "The search query to send to the web search engine",
            },
          },
          required: ["query"],
        },
      },
    },
    execute: webSearch,
  },

  extractWebpage: {
    definition: {
      type: "function",
      function: {
        name: "extractWebpage",
        description:
          "Extract readable text and title from a webpage. Only use Id returned by webSearch. Never invent IDs",
        parameters: {
          type: "object",
          properties: {
            resultId: {
              type: "integer",
              description:
                "The ID of a search result returned by webSearch",
            },
          },
          required: ["resultId"],
        },
      },
    },
    execute: extractWebpage,
  },
};
