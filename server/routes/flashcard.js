const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Flashcard = require("../models/Flashcard");
const Note = require("../models/Note");
const { generateFlashcards } = require("../utils/aiService");

router.post("/generate", auth, async (req, res) => {
  try {
    const { noteId, numCards } = req.body;

    const note = await Note.findOne({ _id: noteId, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    const cards = await generateFlashcards(note.content, numCards || 8);

    const flashcard = new Flashcard({
      user: req.user.id,
      note: noteId,
      title: `Flashcards: ${note.title}`,
      cards,
    });

    await flashcard.save();
    res.status(201).json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/generate-custom", auth, async (req, res) => {
  try {
    const { text, numCards, title } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Text is required" });
    }

    const cards = await generateFlashcards(text, numCards || 8);

    const flashcard = new Flashcard({
      user: req.user.id,
      title: title || "Custom Flashcards",
      cards,
    });

    await flashcard.save();
    res.status(201).json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const flashcards = await Flashcard.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(flashcards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const flashcard = await Flashcard.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!flashcard) {
      return res.status(404).json({ message: "Flashcard set not found" });
    }
    res.json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id/toggle/:cardIndex", auth, async (req, res) => {
  try {
    const flashcard = await Flashcard.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!flashcard) {
      return res.status(404).json({ message: "Flashcard set not found" });
    }

    const index = parseInt(req.params.cardIndex);
    if (index >= 0 && index < flashcard.cards.length) {
      flashcard.cards[index].mastered = !flashcard.cards[index].mastered;
      await flashcard.save();
    }

    res.json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const flashcard = await Flashcard.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!flashcard) {
      return res.status(404).json({ message: "Flashcard set not found" });
    }
    res.json({ message: "Flashcard set deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
