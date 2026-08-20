const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function analyzeText(text) {
  const cleanText = typeof text === "string" ? text.trim() : "";
  const words = cleanText ? cleanText.split(/\s+/).filter(Boolean) : [];
  const sentences = cleanText
    ? cleanText.split(/[.!?]+/).filter(sentence => sentence.trim()).length
    : 0;
  const paragraphs = cleanText
    ? cleanText.split(/\n\s*\n/).filter(paragraph => paragraph.trim()).length
    : 0;
  const characters = cleanText.length;
  const charactersNoSpaces = cleanText.replace(/\s/g, "").length;
  const readingTime = Math.max(0, Math.ceil(words.length / 200));

  return {
    words: words.length,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTime
  };
}

app.post("/api/analyze", (req, res) => {
  const text = req.body?.text ?? "";
  res.json(analyzeText(text));
});

app.post("/api/analyze", (req, res) => {
  const text = req.body?.text ?? "";
  res.json(analyzeText(text));
});

app.listen(PORT, () => {
  console.log(`Word Counter running at http://localhost:${PORT}`);
});

app.listen(PORT, () => {
  console.log(`Word Counter running at http://localhost:${PORT}`);
});