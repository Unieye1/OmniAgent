import OpenAI from "openai";
import { toolRegistry } from "../tools/registry.js";


const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const tools = Object.values(toolRegistry).map((tool) => tool.definition);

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

  for (let i = 0; i < 5; i++) {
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

        try {
          result = await tool.execute(functionArgs);
        } catch (error) {
          console.error("Tool execution failed:", error.message);

          result = {
            error: error.message,
          };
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
