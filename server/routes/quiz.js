const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Quiz = require("../models/Quiz");
const Note = require("../models/Note");
const { generateQuiz } = require("../utils/aiService");

router.post("/generate", auth, async (req, res) => {
  try {
    const { noteId, numQuestions } = req.body;

    const note = await Note.findOne({ _id: noteId, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    const questions = await generateQuiz(note.content, numQuestions || 5);

    const quiz = new Quiz({
      user: req.user.id,
      note: noteId,
      title: `Quiz: ${note.title}`,
      questions,
      totalQuestions: questions.length,
    });

    await quiz.save();
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/generate-custom", auth, async (req, res) => {
  try {
    const { text, numQuestions, title } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Text is required" });
    }

    const questions = await generateQuiz(text, numQuestions || 5);

    const quiz = new Quiz({
      user: req.user.id,
      title: title || "Custom Quiz",
      questions,
      totalQuestions: questions.length,
    });

    await quiz.save();
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user.id });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/:id/submit", auth, async (req, res) => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user.id });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    let score = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        score++;
      }
    });

    quiz.score = score;
    await quiz.save();

    res.json({
      score,
      total: quiz.totalQuestions,
      percentage: Math.round((score / quiz.totalQuestions) * 100),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    res.json({ message: "Quiz deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
