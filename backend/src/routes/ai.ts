import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = Router();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

if (!GEMINI_API_KEY) {
    console.error("⚠️ GEMINI_API_KEY is missing! AI features will not work.");
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

router.post("/improve", async (req, res) => {
    try {
        const { content, instruction } = req.body;

        if (!content) {
            return res.status(400).json({ error: "Content is required" });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Default prompt or custom instruction
        const prompt = instruction
            ? `Improve the following note based on this instruction: "${instruction}".\n\nNote:\n${content}`
            : `Improve the clarity, grammar, and structure of the following note while keeping the original meaning:\n\n${content}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({ improvedContent: text });
    } catch (error: any) {
        console.error("AI Error:", error);
        return res.status(500).json({ error: "Failed to process AI request" });
    }
});

router.post("/summarize", async (req, res) => {
    try {
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ error: "Content is required" });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `Summarize the following note in a concise way:\n\n${content}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({ summary: text });
    } catch (error: any) {
        console.error("AI Summarize Error:", error);
        return res.status(500).json({ error: "Failed to summarize note" });
    }
});

export default router;
