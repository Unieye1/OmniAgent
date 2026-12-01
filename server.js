import "dotenv/config";
import express from "express";
import { askLLM } from "./agent/agent.js";

const app = express();

app.use(express.json());

const PORT = 3000;








import researchRoutes from "./routes/research.js";
app.use("/api/research", researchRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// askLLM("What is agentic AI?")
//   .then((answer) => console.log(answer))
//   .catch((error) => console.error(error));