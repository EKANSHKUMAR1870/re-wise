import React, { useState, useEffect } from "react";
import api from "../services/api";

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("upload");
  const [manualText, setManualText] = useState("");
  const [manualTitle, setManualTitle] = useState("");

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    setLoading(true);
    const data = await api.getNotes();
    if (Array.isArray(data)) setNotes(data);
    setLoading(false);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const note = await api.uploadPDF(file, title || file.name);
    if (note._id) {
      setNotes([note, ...notes]);
      setSelectedNote(note);
      setFile(null);
      setTitle("");
      setActiveTab("list");
    }
    setUploading(false);
  };

  const handleManualNote = async (e) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    setUploading(true);
    try {
      const note = await api.uploadPDF(new Blob([manualText], { type: "text/plain" }), manualTitle || "Manual Note");
      if (note._id) {
        setNotes([note, ...notes]);
        setSelectedNote(note);
        setManualText("");
        setManualTitle("");
        setActiveTab("list");
      }
    } catch (err) {
      console.error(err);
    }
    setUploading(false);
  };

  const handleSummarize = async (noteId) => {
    setUploading(true);
    const updated = await api.summarizeNote(noteId);
    if (updated._id) {
      setNotes(notes.map((n) => (n._id === updated._id ? updated : n)));
      setSelectedNote(updated);
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this note?")) return;
    await api.deleteNote(id);
    setNotes(notes.filter((n) => n._id !== id));
    if (selectedNote && selectedNote._id === id) setSelectedNote(null);
  };

  const handleGenerateQuiz = async (noteId) => {
    try {
      const quiz = await api.generateQuiz(noteId, 5);
      if (quiz._id) {
        window.location.href = `/quizzes`;
      }
    } catch (err) {
      alert("Failed to generate quiz");
    }
  };

  const handleGenerateFlashcards = async (noteId) => {
    try {
      const fc = await api.generateFlashcards(noteId, 8);
      if (fc._id) {
        window.location.href = `/flashcards`;
      }
    } catch (err) {
      alert("Failed to generate flashcards");
    }
  };

  return (
    <div className="page notes-page">
      <div className="page-header">
        <h1>My Notes</h1>
        <p>Upload PDFs or paste text to create study notes</p>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === "upload" ? "active" : ""}`} onClick={() => setActiveTab("upload")}>
          Upload PDF
        </button>
        <button className={`tab ${activeTab === "manual" ? "active" : ""}`} onClick={() => setActiveTab("manual")}>
          Paste Text
        </button>
        <button className={`tab ${activeTab === "list" ? "active" : ""}`} onClick={() => setActiveTab("list")}>
          All Notes ({notes.length})
        </button>
      </div>

      {activeTab === "upload" && (
        <div className="upload-section">
          <form onSubmit={handleUpload} className="upload-form">
            <div className="form-group">
              <label>Note Title (optional)</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Biology Chapter 5" />
            </div>
            <div className="file-drop">
              <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} id="pdf-input" hidden />
              <label htmlFor="pdf-input" className="file-label">
                {file ? (
                  <span className="file-selected">📎 {file.name}</span>
                ) : (
                  <>
                    <span className="upload-icon">⬆️</span>
                    <span>Click to upload a PDF file</span>
                    <span className="file-hint">Max 10MB</span>
                  </>
                )}
              </label>
            </div>
            <button className="btn btn-primary" type="submit" disabled={!file || uploading}>
              {uploading ? "Uploading & Summarizing..." : "Upload & Summarize"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "manual" && (
        <div className="upload-section">
          <form onSubmit={handleManualNote} className="upload-form">
            <div className="form-group">
              <label>Note Title</label>
              <input type="text" value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} placeholder="e.g. History Notes" />
            </div>
            <div className="form-group">
              <label>Paste your text</label>
              <textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                rows={12}
                placeholder="Paste your study material here..."
                className="text-input"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={!manualText.trim() || uploading}>
              {uploading ? "Processing..." : "Create Note & Summarize"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "list" && (
        <div className="notes-layout">
          <div className="notes-list">
            {loading ? (
              <div className="loading">Loading notes...</div>
            ) : notes.length === 0 ? (
              <div className="empty-state">
                <p>No notes yet. Upload a PDF or paste some text to get started!</p>
              </div>
            ) : (
              notes.map((note) => (
                <div
                  key={note._id}
                  className={`note-item ${selectedNote && selectedNote._id === note._id ? "active" : ""}`}
                  onClick={() => setSelectedNote(note)}
                >
                  <div className="note-item-header">
                    <span className="note-source">{note.source === "pdf" ? "📄" : "📝"}</span>
                    <h4>{note.title}</h4>
                  </div>
                  <p className="note-date">{new Date(note.createdAt).toLocaleDateString()}</p>
                </div>
              ))
            )}
          </div>

          {selectedNote && (
            <div className="note-detail">
              <div className="note-detail-header">
                <h2>{selectedNote.title}</h2>
                <div className="note-actions">
                  <button className="btn btn-sm btn-primary" onClick={() => handleGenerateQuiz(selectedNote._id)}>
                    Generate Quiz
                  </button>
                  <button className="btn btn-sm btn-outline" onClick={() => handleGenerateFlashcards(selectedNote._id)}>
                    Flashcards
                  </button>
                  <button className="btn btn-sm btn-outline" onClick={() => handleSummarize(selectedNote._id)}>
                    Re-summarize
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(selectedNote._id)}>
                    Delete
                  </button>
                </div>
              </div>

              {selectedNote.summary && (
                <div className="note-section">
                  <h3>AI Summary</h3>
                  <div className="summary-content">{selectedNote.summary}</div>
                </div>
              )}

              <div className="note-section">
                <h3>Full Content</h3>
                <div className="full-content">{selectedNote.content.substring(0, 3000)}{selectedNote.content.length > 3000 ? "..." : ""}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notes;
