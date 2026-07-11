const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Note = require("../models/Note");
const Chat = require("../models/Chat");
const { askGuru } = require("../utils/aiService");

router.post("/ask", auth, async (req, res) => {
  try {
    const { question, noteId } = req.body;

    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    let context = "";
    if (noteId) {
      const note = await Note.findOne({ _id: noteId, user: req.user.id });
      if (note) {
        context = note.content;
      }
    }

    const reply = await askGuru(question, context);

    res.json({ reply });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
