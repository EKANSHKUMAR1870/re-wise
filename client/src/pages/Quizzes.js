import React, { useState, useEffect } from "react";
import api from "../services/api";

const Quizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [customText, setCustomText] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    setLoading(true);
    const data = await api.getQuizzes();
    if (Array.isArray(data)) setQuizzes(data);
    setLoading(false);
  };

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setCurrentQ(0);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
  };

  const selectAnswer = (qIndex, answer) => {
    setAnswers({ ...answers, [qIndex]: answer });
  };

  const nextQuestion = () => {
    if (currentQ < activeQuiz.questions.length - 1) {
      setCurrentQ(currentQ + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
    }
  };

  const submitQuiz = async () => {
    const data = await api.submitQuiz(activeQuiz._id, answers);
    setResult(data);
    setSubmitted(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this quiz?")) return;
    await api.deleteQuiz(id);
    setQuizzes(quizzes.filter((q) => q._id !== id));
    if (activeQuiz && activeQuiz._id === id) {
      setActiveQuiz(null);
      setSubmitted(false);
      setResult(null);
    }
  };

  const generateCustomQuiz = async (e) => {
    e.preventDefault();
    if (!customText.trim()) return;
    setGenerating(true);
    try {
      const quiz = await api.generateCustomQuiz(customText, numQuestions, customTitle || "Custom Quiz");
      if (quiz._id) {
        setQuizzes([quiz, ...quizzes]);
        setShowCustom(false);
        setCustomText("");
        setCustomTitle("");
        startQuiz(quiz);
      }
    } catch (err) {
      alert("Failed to generate quiz. Please try again.");
    }
    setGenerating(false);
  };

  if (activeQuiz && !submitted) {
    const q = activeQuiz.questions[currentQ];
    const progress = ((currentQ + 1) / activeQuiz.questions.length) * 100;

    return (
      <div className="page quiz-take">
        <div className="quiz-header">
          <button className="btn btn-outline btn-sm" onClick={() => setActiveQuiz(null)}>
            ← Back to Quizzes
          </button>
          <h2>{activeQuiz.title}</h2>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-text">
            Question {currentQ + 1} of {activeQuiz.questions.length}
          </span>
        </div>

        <div className="quiz-question-card">
          <h3 className="question-text">{q.question}</h3>
          <div className="options">
            {q.options.map((opt, i) => (
              <button
                key={i}
                className={`option-btn ${answers[currentQ] === opt ? "selected" : ""}`}
                onClick={() => selectAnswer(currentQ, opt)}
              >
                <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                {opt}
              </button>
            ))}
          </div>
          <div className="quiz-nav">
            <button className="btn btn-outline" onClick={prevQuestion} disabled={currentQ === 0}>
              Previous
            </button>
            {currentQ === activeQuiz.questions.length - 1 ? (
              <button className="btn btn-primary" onClick={submitQuiz}>
                Submit Quiz
              </button>
            ) : (
              <button className="btn btn-primary" onClick={nextQuestion}>
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeQuiz && submitted && result) {
    return (
      <div className="page quiz-result">
        <div className="result-card">
          <h2>Quiz Complete!</h2>
          <div className="score-circle">
            <span className="score-number">{result.percentage}%</span>
            <span className="score-detail">
              {result.score}/{result.total} correct
            </span>
          </div>
          <div className="result-breakdown">
            {activeQuiz.questions.map((q, i) => (
              <div key={i} className={`result-item ${answers[i] === q.correctAnswer ? "correct" : "wrong"}`}>
                <span className="result-icon">{answers[i] === q.correctAnswer ? "✓" : "✗"}</span>
                <div>
                  <p className="result-q">{q.question}</p>
                  {answers[i] !== q.correctAnswer && (
                    <p className="result-answer">
                      Your answer: {answers[i]} | Correct: {q.correctAnswer}
                    </p>
                  )}
                  {q.explanation && <p className="result-explanation">{q.explanation}</p>}
                </div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => setActiveQuiz(null)}>
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Quiz Generator</h1>
        <p>Test your knowledge with AI-generated quizzes</p>
        <button className="btn btn-primary" onClick={() => setShowCustom(!showCustom)}>
          {showCustom ? "Cancel" : "Generate Custom Quiz"}
        </button>
      </div>

      {showCustom && (
        <div className="custom-form">
          <form onSubmit={generateCustomQuiz}>
            <div className="form-group">
              <label>Quiz Title</label>
              <input type="text" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="e.g. Chapter 3 Review" />
            </div>
            <div className="form-group">
              <label>Number of Questions</label>
              <input type="number" min={3} max={20} value={numQuestions} onChange={(e) => setNumQuestions(parseInt(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Paste study material</label>
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                rows={10}
                placeholder="Paste text to generate quiz from..."
                className="text-input"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={!customText.trim() || generating}>
              {generating ? "Generating Quiz..." : "Generate Quiz"}
            </button>
          </form>
        </div>
      )}

      <div className="quiz-list">
        {loading ? (
          <div className="loading">Loading quizzes...</div>
        ) : quizzes.length === 0 ? (
          <div className="empty-state">
            <p>No quizzes yet. Upload notes first, then generate quizzes from them, or create a custom quiz above!</p>
          </div>
        ) : (
          quizzes.map((quiz) => (
            <div key={quiz._id} className="quiz-card">
              <div className="quiz-card-info">
                <h3>{quiz.title}</h3>
                <p>
                  {quiz.totalQuestions} questions
                  {quiz.score !== null && quiz.score !== undefined && (
                    <span className="quiz-score"> | Last score: {quiz.score}/{quiz.totalQuestions}</span>
                  )}
                </p>
                <p className="quiz-date">{new Date(quiz.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="quiz-card-actions">
                <button className="btn btn-primary btn-sm" onClick={() => startQuiz(quiz)}>
                  {quiz.score !== null && quiz.score !== undefined ? "Retake" : "Start"}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(quiz._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Quizzes;
