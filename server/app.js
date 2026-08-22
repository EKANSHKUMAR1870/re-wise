const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

connectDB();

app.use("/api/auth", require("./routes/auth"));
app.use("/api/pdf", require("./routes/pdf"));
app.use("/api/quizzes", require("./routes/quiz"));
app.use("/api/flashcards", require("./routes/flashcard"));
app.use("/api/notes", require("./routes/note"));
app.use("/api/guru", require("./routes/guru"));

app.get("/api", (req, res) => {
  res.json({ message: "Re-wise API is running" });
});

module.exports = app;
