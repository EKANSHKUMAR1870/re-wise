const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL:
    process.env.AI_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const MODEL = process.env.AI_MODEL || "gemini-3.6-flash";

const extractJSON = (text) => {
  const thinkMatch = text.match(/<\/think>[\s\S]*/);
  let cleaned = thinkMatch ? thinkMatch[0].replace(/<\/think>/, "") : text;
  cleaned = cleaned.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start !== -1 && end !== -1) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  return JSON.parse(cleaned);
};

const generateSummary = async (text) => {
  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content:
          "You are a study assistant. Summarize the following text in clear, concise bullet points suitable for studying. Focus on key concepts, definitions, and important details.",
      },
      {
        role: "user",
        content: `Summarize this text:\n\n${text}`,
      },
    ],
    temperature: 0.5,
    max_tokens: 1500,
  });
  return response.choices[0].message.content.replace(/<think>[\s\S]*?<\/think>\s*/g, "");
};

const generateQuiz = async (text, numQuestions = 5) => {
  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `You are a quiz generator. Create ${numQuestions} multiple choice questions based on the provided text. Return ONLY a valid JSON array in this exact format:
[
  {
    "question": "The question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "explanation": "Why this answer is correct"
  }
]
Do not include any text outside the JSON array.`,
      },
      {
        role: "user",
        content: `Generate ${numQuestions} quiz questions from this text:\n\n${text}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = response.choices[0].message.content;
  return extractJSON(content);
};

const generateFlashcards = async (text, numCards = 8) => {
  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `You are a flashcard generator. Create ${numCards} flashcards based on the provided text. Return ONLY a valid JSON array in this exact format:
[
  {
    "front": "Question or term on the front",
    "back": "Answer or definition on the back"
  }
]
Focus on key terms, concepts, formulas, and important facts. Do not include any text outside the JSON array.`,
      },
      {
        role: "user",
        content: `Generate ${numCards} flashcards from this text:\n\n${text}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = response.choices[0].message.content;
  return extractJSON(content);
};

const chatWithNotes = async (messages, noteContent) => {
  const systemMessage = {
    role: "system",
    content: `You are a helpful study assistant. Answer questions based on the following notes. Be concise and accurate. If the answer is not in the notes, say so and provide general knowledge if helpful.\n\n--- NOTES ---\n${noteContent}\n--- END NOTES ---`,
  };

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [systemMessage, ...messages],
    temperature: 0.7,
    max_tokens: 1000,
  });

  return response.choices[0].message.content.replace(/<think>[\s\S]*?<\/think>\s*/g, "");
};

const askGuru = async (question, context = "") => {
  const systemMessage = {
    role: "system",
    content: `You are an AI Guru - an expert tutor and study mentor. Answer the student's question thoroughly, explain concepts clearly, provide examples when helpful, and suggest related topics to explore. Be encouraging and supportive.`,
  };

  const userMessage = context
    ? `Context from my notes: ${context}\n\nMy question: ${question}`
    : question;

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [systemMessage, { role: "user", content: userMessage }],
    temperature: 0.7,
    max_tokens: 1500,
  });

  return response.choices[0].message.content.replace(/<think>[\s\S]*?<\/think>\s*/g, "");
};

module.exports = {
  generateSummary,
  generateQuiz,
  generateFlashcards,
  chatWithNotes,
  askGuru,
};
