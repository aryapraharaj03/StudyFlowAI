const callGemini = async (action, text, question = "") => {
  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action,
        text,
        question,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Something went wrong while using Prepzy AI."
      );
    }

    return data.result;

  } catch (error) {
    console.error("Prepzy AI Error:", error);
    throw error;
  }
};

export const generateSummary = async (text) => {
  return callGemini("summary", text);
};

export const generateQuiz = async (text) => {
  return callGemini("quiz", text);
};

export const generateFlashcards = async (text) => {
  return callGemini("flashcards", text);
};

export const askQuestion = async (pdfText, question) => {
  return callGemini("chat", pdfText, question);
};