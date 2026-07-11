import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const features = [
  {
    icon: "📄",
    title: "PDF Summarizer",
    desc: "Upload any PDF and get an instant AI-powered summary of key concepts.",
    link: "/notes",
  },
  {
    icon: "❓",
    title: "Quiz Generator",
    desc: "Turn your notes into interactive multiple-choice quizzes to test knowledge.",
    link: "/quizzes",
  },
  {
    icon: "🃏",
    title: "Flashcards",
    desc: "Generate smart flashcards from your study materials for efficient memorization.",
    link: "/flashcards",
  },
  {
    icon: "💬",
    title: "Chat with Notes",
    desc: "Have a conversation with your notes — ask questions, get explanations.",
    link: "/chat",
  },
  {
    icon: "🧘",
    title: "AI Guru",
    desc: "Your personal AI tutor for any study question, available 24/7.",
    link: "/guru",
  },
];

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>
            Study <span className="gradient-text">Smarter</span>, Not Harder
          </h1>
          <p className="hero-subtitle">
            Re-wise is your AI-powered study assistant. Upload notes, generate
            quizzes, create flashcards, and chat with your study materials.
          </p>
          <div className="hero-buttons">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Free
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-card card-1">📄 PDF Upload</div>
          <div className="floating-card card-2">🧠 AI Summary</div>
          <div className="floating-card card-3">📝 Quiz Ready</div>
        </div>
      </section>

      <section className="features">
        <h2>
          Everything You Need to <span className="gradient-text">Ace Your Exams</span>
        </h2>
        <div className="features-grid">
          {features.map((f, i) => (
            <Link to={f.link} key={i} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
