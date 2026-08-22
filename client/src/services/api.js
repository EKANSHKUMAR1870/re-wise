const API_URL =
  process.env.NODE_ENV === "production" ? "/api" : "http://localhost:5000/api";

const getToken = () => localStorage.getItem("rewise_token");

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const api = {
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  register: async (name, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    return res.json();
  },

  getMe: async () => {
    const res = await fetch(`${API_URL}/auth/me`, { headers: headers() });
    return res.json();
  },

  uploadPDF: async (file, title) => {
    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("title", title);
    const res = await fetch(`${API_URL}/pdf/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });
    return res.json();
  },

  getNotes: async () => {
    const res = await fetch(`${API_URL}/pdf`, { headers: headers() });
    return res.json();
  },

  getNote: async (id) => {
    const res = await fetch(`${API_URL}/pdf/${id}`, { headers: headers() });
    return res.json();
  },

  deleteNote: async (id) => {
    const res = await fetch(`${API_URL}/pdf/${id}`, {
      method: "DELETE",
      headers: headers(),
    });
    return res.json();
  },

  summarizeNote: async (noteId) => {
    const res = await fetch(`${API_URL}/pdf/summarize`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ noteId }),
    });
    return res.json();
  },

  generateQuiz: async (noteId, numQuestions) => {
    const res = await fetch(`${API_URL}/quizzes/generate`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ noteId, numQuestions }),
    });
    return res.json();
  },

  generateCustomQuiz: async (text, numQuestions, title) => {
    const res = await fetch(`${API_URL}/quizzes/generate-custom`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ text, numQuestions, title }),
    });
    return res.json();
  },

  getQuizzes: async () => {
    const res = await fetch(`${API_URL}/quizzes`, { headers: headers() });
    return res.json();
  },

  getQuiz: async (id) => {
    const res = await fetch(`${API_URL}/quizzes/${id}`, { headers: headers() });
    return res.json();
  },

  submitQuiz: async (id, answers) => {
    const res = await fetch(`${API_URL}/quizzes/${id}/submit`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ answers }),
    });
    return res.json();
  },

  deleteQuiz: async (id) => {
    const res = await fetch(`${API_URL}/quizzes/${id}`, {
      method: "DELETE",
      headers: headers(),
    });
    return res.json();
  },

  generateFlashcards: async (noteId, numCards) => {
    const res = await fetch(`${API_URL}/flashcards/generate`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ noteId, numCards }),
    });
    return res.json();
  },

  generateCustomFlashcards: async (text, numCards, title) => {
    const res = await fetch(`${API_URL}/flashcards/generate-custom`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ text, numCards, title }),
    });
    return res.json();
  },

  getFlashcards: async () => {
    const res = await fetch(`${API_URL}/flashcards`, { headers: headers() });
    return res.json();
  },

  getFlashcard: async (id) => {
    const res = await fetch(`${API_URL}/flashcards/${id}`, { headers: headers() });
    return res.json();
  },

  toggleFlashcard: async (id, cardIndex) => {
    const res = await fetch(`${API_URL}/flashcards/${id}/toggle/${cardIndex}`, {
      method: "PUT",
      headers: headers(),
    });
    return res.json();
  },

  deleteFlashcard: async (id) => {
    const res = await fetch(`${API_URL}/flashcards/${id}`, {
      method: "DELETE",
      headers: headers(),
    });
    return res.json();
  },

  startChat: async (noteId) => {
    const res = await fetch(`${API_URL}/notes/start`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ noteId }),
    });
    return res.json();
  },

  sendMessage: async (chatId, message) => {
    const res = await fetch(`${API_URL}/notes/${chatId}/message`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ message }),
    });
    return res.json();
  },

  getChats: async () => {
    const res = await fetch(`${API_URL}/notes`, { headers: headers() });
    return res.json();
  },

  getChat: async (id) => {
    const res = await fetch(`${API_URL}/notes/${id}`, { headers: headers() });
    return res.json();
  },

  deleteChat: async (id) => {
    const res = await fetch(`${API_URL}/notes/${id}`, {
      method: "DELETE",
      headers: headers(),
    });
    return res.json();
  },

  askGuru: async (question, noteId) => {
    const res = await fetch(`${API_URL}/guru/ask`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ question, noteId }),
    });
    return res.json();
  },
};

export default api;
