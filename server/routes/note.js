const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Note = require("../models/Note");
const Chat = require("../models/Chat");
const { chatWithNotes } = require("../utils/aiService");

router.post("/start", auth, async (req, res) => {
  try {
    const { noteId } = req.body;

    const note = await Note.findOne({ _id: noteId, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    const chat = new Chat({
      user: req.user.id,
      note: noteId,
      messages: [
        {
          role: "assistant",
          content: `Hi! I'm ready to help you study "${note.title}". Ask me anything about this note!`,
        },
      ],
    });

    await chat.save();
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/:id/message", auth, async (req, res) => {
  try {
    const { message } = req.body;

    const chat = await Chat.findOne({ _id: req.params.id, user: req.user.id });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const note = await Note.findOne({ _id: chat.note, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: "Associated note not found" });
    }

    chat.messages.push({ role: "user", content: message });

    const aiMessages = chat.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const reply = await chatWithNotes(aiMessages, note.content);

    chat.messages.push({ role: "assistant", content: reply });
    await chat.save();

    res.json({ reply, messages: chat.messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user.id })
      .populate("note", "title")
      .sort({ createdAt: -1 });
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user.id });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const chat = await Chat.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }
    res.json({ message: "Chat deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
