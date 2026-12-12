import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const { action, text, question } = req.body || {};

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "AI service is not configured.",
      });
    }

    if (!text || typeof text !== "string" || text.length > 500000) {
      return res.status(400).json({
        error: "Invalid or excessively large study notes.",
      });
    }

    let prompt = "";

    if (action === "summary") {
      prompt = `
You are Prepzy, an AI study assistant.

Summarize the following study notes.

Requirements:
- Explain the important concepts.
- Keep it concise.
- Use bullet points where appropriate.

Study Notes:

${text}
`;
    } else if (action === "quiz") {
      prompt = `
You are Prepzy, an AI study assistant.

Read the following study notes and generate 5 multiple-choice questions.

Requirements:
- 4 options (A, B, C, D)
- Mention the correct answer
- Suitable for exam preparation

Study Notes:

${text}
`;
    } else if (action === "flashcards") {
      prompt = `
You are Prepzy, an AI study assistant.

Create 10 study flashcards.

Requirements:
- Front: Question
- Back: Answer
- Keep them concise.
- Cover the important concepts.

Study Notes:

${text}
`;
    } else if (action === "chat") {
      if (!question || typeof question !== "string") {
        return res.status(400).json({
          error: "Please provide a question.",
        });
      }

      prompt = `
You are Prepzy, an AI study assistant.

Answer ONLY using the study notes below.

If the answer cannot be found, reply exactly:

"I couldn't find that information in your uploaded PDF."

Study Notes:

${text}

Student Question:

${question}
`;
    } else {
      return res.status(400).json({
        error: "Invalid AI action.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    return res.status(200).json({
      result: response.text,
    });

  } catch (error) {
    console.error("Gemini Backend Error:", error);

    const message = error?.message || "";

    if (
      message.includes("429") ||
      message.includes("RESOURCE_EXHAUSTED") ||
      message.toLowerCase().includes("quota")
    ) {
      return res.status(429).json({
        error: "⚠️ Daily AI limit reached. Please try again tomorrow.",
      });
    }

    return res.status(500).json({
      error: "Something went wrong while using Prepzy AI.",
    });
  }
}