import OpenAI from "openai";
import { toolRegistry } from "../tools/registry.js";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const tools = Object.values(toolRegistry).map((tool) => tool.definition);

export function resolveSearchResult(resultId, searchResults) {
  const selectedResult = searchResults.find(
    (item) => item.id === resultId
  );

  if (!selectedResult) {
    throw new Error(`Invalid search result ID: ${resultId}`);
  }

  return selectedResult;
}

export function isSearchLimitReached(searchCount, limit = 2) {
  return searchCount >= limit;
}

export function isExtractionLimitReached(extractionCount, limit = 3) {
  return extractionCount >= limit;
}

export async function askLLM(userMessage) {
  const messages = [
    {
      role: "system",
      content:
        "You are an AI research assistant. Use web search when the question requires current information or research. Base your answers on search results when you use the tool.",
    },
    {
      role: "user",
      content: userMessage,
    },
  ];
  let searchResults = [];
  let searchCount = 0;
  let extractionCount = 0;
  let totalToolCalls = 0;

  for (let i = 0; i < 5; i++) {
    console.log(
      "Tools sent to LLM:",
      tools.map((tool) => tool.function.name),
    );
    const response = await client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages,
      tools,
    });

    const { finish_reason, message } = response.choices[0];
    console.log("response:", response);
    console.log("-------------------------");
    if (finish_reason === "tool_calls") {
      messages.push(message);

      for (const toolCall of message.tool_calls) {
        const functionName = toolCall.function.name;
        console.log("functionName:", functionName);
        console.log("-------------------------");

        const functionArgs = JSON.parse(toolCall.function.arguments);
        console.log("Function arguments:", functionArgs);

        const tool = toolRegistry[functionName];

        let result;

        if (totalToolCalls >= 5) {
          result = {
            error:
              "Maximum total tool execution limit reached. Use the information already collected to answer.",
          };
        } else if (functionName === "webSearch" && isSearchLimitReached(searchCount)) {
          result = {
            error: "Web search limit reached. Use the existing search results.",
          };
        } else if (functionName === "extractWebpage" && isExtractionLimitReached(extractionCount)) {
          result = {
            error:
              "Webpage extraction limit reached. Use the information already collected.",
          };
        } else {
          totalToolCalls++;

          if (functionName === "webSearch") {
            searchCount++;
          }

          if (functionName === "extractWebpage") {
            extractionCount++;
          }

          try {
            if (functionName === "webSearch") {
              // 1. Execute web search
              result = await tool.execute(functionArgs);

              // 2. Assign unique IDs to the results
              const newResults = result.map((item, index) => ({
                ...item,
                id: searchResults.length + index + 1,
              }));

              // 3. Store results in request-scoped state
              searchResults.push(...newResults);

              // 4. Send results (including IDs) back to the LLM
              result = newResults;
            } else if (functionName === "extractWebpage") {
              // 1. Get the ID selected by the LLM
              const { resultId } = functionArgs;

              const selectedResult = resolveSearchResult(resultId, searchResults);
              // // 2. Find the corresponding search result
              // const selectedResult = searchResults.find(
              //   (item) => item.id === resultId,
              // );

              // // 3. Validate that the ID exists
              // if (!selectedResult) {
              //   throw new Error(`Invalid search result ID: ${resultId}`);
              // }

              // 4. Retrieve the original URL from our stored results
              const url = selectedResult.url;

              // 5. Execute webpage extraction using that URL
              result = await tool.execute({ url });
            }
          } catch (error) {
            console.error("Tool execution failed:", error.message);

            result = {
              error: error.message,
            };
          }
        }

        console.log("Tool result:", result);
        console.log("-------------------------");

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }

      continue;
    }

    if (finish_reason === "stop") {
      return message.content;
    }

    throw new Error(`Unexpected finish reason: ${finish_reason}`);
  }

  return "Research could not be completed within the allowed iterations.";
}

export default client;
