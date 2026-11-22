import express from "express";
import { askLLM } from "../agent/agent.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { question } = req.body;

    const answer = await askLLM(question);

    res.json({
      success: true,
      answer,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      error: "Something went wrong",
    });
  }
});

export default router;