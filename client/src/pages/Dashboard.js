import React from "react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const sections = [
    { icon: "📄", title: "My Notes", desc: "View and manage your uploaded PDFs and summaries", link: "/notes", color: "#6c5ce7" },
    { icon: "❓", title: "Quizzes", desc: "Review quiz results and generate new quizzes", link: "/quizzes", color: "#00b894" },
    { icon: "🃏", title: "Flashcards", desc: "Study with your generated flashcard sets", link: "/flashcards", color: "#e17055" },
    { icon: "💬", title: "Chat History", desc: "Continue conversations with your notes", link: "/chat", color: "#0984e3" },
    { icon: "🧘", title: "AI Guru", desc: "Ask any question to your personal AI tutor", link: "/guru", color: "#fdcb6e" },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Your Study Dashboard</h1>
        <p>Pick up where you left off or start something new</p>
      </div>
      <div className="dashboard-grid">
        {sections.map((s, i) => (
          <Link to={s.link} key={i} className="dashboard-card" style={{ borderTopColor: s.color }}>
            <div className="dashboard-card-icon" style={{ background: s.color + "20", color: s.color }}>
              {s.icon}
            </div>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
