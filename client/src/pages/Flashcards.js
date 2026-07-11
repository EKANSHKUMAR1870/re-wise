import React, { useState, useEffect } from "react";
import api from "../services/api";

const Flashcards = () => {
  const [flashcardSets, setFlashcardSets] = useState([]);
  const [activeSet, setActiveSet] = useState(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [customText, setCustomText] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [numCards, setNumCards] = useState(8);
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    loadFlashcards();
  }, []);

  const loadFlashcards = async () => {
    setLoading(true);
    const data = await api.getFlashcards();
    if (Array.isArray(data)) setFlashcardSets(data);
    setLoading(false);
  };

  const startStudy = (set) => {
    setActiveSet(set);
    setCurrentCard(0);
    setFlipped(false);
  };

  const flipCard = () => setFlipped(!flipped);

  const nextCard = () => {
    if (activeSet && currentCard < activeSet.cards.length - 1) {
      setCurrentCard(currentCard + 1);
      setFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1);
      setFlipped(false);
    }
  };

  const toggleMastered = async (cardIndex) => {
    const updated = await api.toggleFlashcard(activeSet._id, cardIndex);
    if (updated._id) {
      setActiveSet(updated);
      setFlashcardSets(flashcardSets.map((s) => (s._id === updated._id ? updated : s)));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this flashcard set?")) return;
    await api.deleteFlashcard(id);
    setFlashcardSets(flashcardSets.filter((s) => s._id !== id));
    if (activeSet && activeSet._id === id) setActiveSet(null);
  };

  const generateCustomFlashcards = async (e) => {
    e.preventDefault();
    if (!customText.trim()) return;
    setGenerating(true);
    try {
      const fc = await api.generateCustomFlashcards(customText, numCards, customTitle || "Custom Flashcards");
      if (fc._id) {
        setFlashcardSets([fc, ...flashcardSets]);
        setShowCustom(false);
        setCustomText("");
        setCustomTitle("");
        startStudy(fc);
      }
    } catch (err) {
      alert("Failed to generate flashcards.");
    }
    setGenerating(false);
  };

  if (activeSet) {
    const card = activeSet.cards[currentCard];
    const masteredCount = activeSet.cards.filter((c) => c.mastered).length;

    return (
      <div className="page flashcard-study">
        <div className="flashcard-header">
          <button className="btn btn-outline btn-sm" onClick={() => setActiveSet(null)}>
            ← Back
          </button>
          <h2>{activeSet.title}</h2>
          <span className="card-counter">
            Card {currentCard + 1} / {activeSet.cards.length} | Mastered: {masteredCount}
          </span>
        </div>

        <div className="flashcard-area">
          <div className={`flashcard ${flipped ? "flipped" : ""}`} onClick={flipCard}>
            <div className="flashcard-front">
              <span className="card-label">Front</span>
              <p>{card.front}</p>
              <span className="flip-hint">Click to flip</span>
            </div>
            <div className="flashcard-back">
              <span className="card-label">Back</span>
              <p>{card.back}</p>
              <span className="flip-hint">Click to flip back</span>
            </div>
          </div>
        </div>

        <div className="flashcard-controls">
          <button className="btn btn-outline" onClick={prevCard} disabled={currentCard === 0}>
            ← Previous
          </button>
          <button
            className={`btn ${card.mastered ? "btn-success" : "btn-outline"}`}
            onClick={() => toggleMastered(currentCard)}
          >
            {card.mastered ? "✓ Mastered" : "Mark as Mastered"}
          </button>
          <button
            className="btn btn-primary"
            onClick={nextCard}
            disabled={currentCard === activeSet.cards.length - 1}
          >
            Next →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Flashcards</h1>
        <p>Create and study flashcard sets from your notes</p>
        <button className="btn btn-primary" onClick={() => setShowCustom(!showCustom)}>
          {showCustom ? "Cancel" : "Generate Custom Flashcards"}
        </button>
      </div>

      {showCustom && (
        <div className="custom-form">
          <form onSubmit={generateCustomFlashcards}>
            <div className="form-group">
              <label>Set Title</label>
              <input type="text" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="e.g. Vocab Chapter 4" />
            </div>
            <div className="form-group">
              <label>Number of Cards</label>
              <input type="number" min={4} max={30} value={numCards} onChange={(e) => setNumCards(parseInt(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Paste study material</label>
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                rows={10}
                placeholder="Paste text to generate flashcards from..."
                className="text-input"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={!customText.trim() || generating}>
              {generating ? "Generating..." : "Generate Flashcards"}
            </button>
          </form>
        </div>
      )}

      <div className="flashcard-sets">
        {loading ? (
          <div className="loading">Loading flashcards...</div>
        ) : flashcardSets.length === 0 ? (
          <div className="empty-state">
            <p>No flashcard sets yet. Generate from your notes or create custom ones!</p>
          </div>
        ) : (
          flashcardSets.map((set) => {
            const mastered = set.cards.filter((c) => c.mastered).length;
            return (
              <div key={set._id} className="flashcard-set-card">
                <div className="set-info">
                  <h3>{set.title}</h3>
                  <p>
                    {set.cards.length} cards | {mastered} mastered
                  </p>
                  <div className="mastery-bar">
                    <div className="mastery-fill" style={{ width: `${(mastered / set.cards.length) * 100}%` }} />
                  </div>
                </div>
                <div className="set-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => startStudy(set)}>
                    Study
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(set._id)}>
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Flashcards;
