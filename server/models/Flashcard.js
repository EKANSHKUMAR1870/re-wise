const mongoose = require("mongoose");

const flashcardSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    note: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
    },
    title: {
      type: String,
      required: true,
    },
    cards: [
      {
        front: { type: String, required: true },
        back: { type: String, required: true },
        mastered: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Flashcard", flashcardSchema);
