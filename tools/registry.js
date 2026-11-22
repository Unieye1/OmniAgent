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
          "Extract the readable text and title from a webpage URL. Use this when you need detailed information from a page returned by webSearch.",
        parameters: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description:
                "The url of site which content needs to be extracted",
            },
          },
          required: ["url"],
        },
      },
    },
    execute: extractWebpage,
  },
};
