import React, { useState, useRef, useEffect } from "react";
import api from "../services/api";

const Guru = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! I am your AI Guru. Ask me anything about any subject — science, math, history, programming, or anything else. I'm here to help you learn!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const askQuestion = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const question = input;
    setInput("");
    setLoading(true);

    setMessages((prev) => [...prev, { role: "user", content: question }]);

    try {
      const data = await api.askGuru(question);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
      ]);
    }
    setLoading(false);
  };

  return (
    <div className="page guru-page">
      <div className="guru-header">
        <h1>AI Guru</h1>
        <p>Your personal AI tutor — ask anything, learn everything</p>
      </div>

      <div className="guru-chat">
        <div className="guru-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`guru-message ${msg.role}`}>
              <div className="guru-avatar">{msg.role === "user" ? "🧑" : "🧘"}</div>
              <div className="guru-content">{msg.content}</div>
            </div>
          ))}
          {loading && (
            <div className="guru-message assistant">
              <div className="guru-avatar">🧘</div>
              <div className="guru-content typing">Thinking deeply...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form className="guru-input" onSubmit={askQuestion}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the AI Guru anything..."
            disabled={loading}
          />
          <button className="btn btn-primary" type="submit" disabled={!input.trim() || loading}>
            Ask
          </button>
        </form>
      </div>
    </div>
  );
};

export default Guru;
