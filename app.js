const textInput = document.getElementById("textInput");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const themeBtn = document.getElementById("themeBtn");

const status = document.getElementById("status");
const characterCount = document.getElementById("characterCount");
const mostUsedWords = document.getElementById("mostUsedWords");

const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");
const toastIcon = document.getElementById("toastIcon");

const fields = {
  words: document.getElementById("words"),
  characters: document.getElementById("characters"),
  charactersNoSpaces: document.getElementById("charactersNoSpaces"),
  sentences: document.getElementById("sentences"),
  paragraphs: document.getElementById("paragraphs"),
  readingTime: document.getElementById("readingTime"),
  averageWordLength: document.getElementById("averageWordLength"),
  averageSentenceLength: document.getElementById("averageSentenceLength"),
  longestSentence: document.getElementById("longestSentence"),
  readabilityScore: document.getElementById("readabilityScore")
};

let timer;
let toastTimer;

const stopWords = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "if",
  "then",
  "than",
  "so",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "from",
  "with",
  "by",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "this",
  "that",
  "these",
  "those",
  "it",
  "its",
  "as",
  "i",
  "you",
  "he",
  "she",
  "we",
  "they",
  "my",
  "your",
  "our",
  "their",
  "me",
  "him",
  "her",
  "us",
  "them",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "can",
  "could",
  "should",
  "may",
  "might",
  "not"
]);

function updateNumber(element, value) {
  element.animate(
    [
      {
        transform: "scale(.94)",
        opacity: 0.65
      },
      {
        transform: "scale(1)",
        opacity: 1
      }
    ],
    {
      duration: 180,
      easing: "ease-out"
    }
  );

  element.textContent = value;
}

function showToast(message, icon = "✅") {
  clearTimeout(toastTimer);

  toastText.textContent = message;
  toastIcon.textContent = icon;

  toast.classList.add("show");

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getWords(text) {
  return text
    .toLowerCase()
    .match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi) || [];
}

function getSentences(text) {
  return text
    .split(/[.!?]+/)
    .map(sentence => sentence.trim())
    .filter(Boolean);
}

function calculateReadability(text, words, sentences) {
  if (!words || !sentences) {
    return {
      score: null,
      label: "—"
    };
  }

  const wordList = getWords(text);

  let syllables = 0;

  wordList.forEach(word => {
    let cleanWord = word.toLowerCase().replace(/[^a-z]/g, "");

    if (!cleanWord) {
      return;
    }

    const groups = cleanWord.match(/[aeiouy]+/g);

    let count = groups ? groups.length : 1;

    if (
      cleanWord.length > 3 &&
      cleanWord.endsWith("e") &&
      !cleanWord.endsWith("le")
    ) {
      count--;
    }

    syllables += Math.max(1, count);
  });

  const score =
    206.835 -
    1.015 * (words / sentences) -
    84.6 * (syllables / words);

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));

  let label = "Very Difficult";

  if (finalScore >= 90) {
    label = "Very Easy";
  } else if (finalScore >= 80) {
    label = "Easy";
  } else if (finalScore >= 70) {
    label = "Fairly Easy";
  } else if (finalScore >= 60) {
    label = "Standard";
  } else if (finalScore >= 50) {
    label = "Fairly Difficult";
  } else if (finalScore >= 30) {
    label = "Difficult";
  }

  return {
    score: finalScore,
    label: `${finalScore}/100 • ${label}`
  };
}

function getMostUsedWords(text) {
  const words = getWords(text);
  const frequency = {};

  words.forEach(word => {
    if (word.length < 3 || stopWords.has(word)) {
      return;
    }

    frequency[word] = (frequency[word] || 0) + 1;
  });

  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
}

function renderMostUsedWords(text) {
  const results = getMostUsedWords(text);

  if (!results.length) {
    mostUsedWords.innerHTML = `
      <div class="empty-message">
        Start typing to see your most used words ✨
      </div>
    `;

    return;
  }

  mostUsedWords.innerHTML = results
    .map(([word, count]) => {
      return `
        <div class="word-chip">
          ${word}
          <span>${count}</span>
        </div>
      `;
    })
    .join("");
}

async function analyze() {
  const text = textInput.value;

  characterCount.textContent = text.length;

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text
      })
    });

    if (!response.ok) {
      throw new Error("Request failed");
    }

    const data = await response.json();

    updateNumber(fields.words, data.words);
    updateNumber(fields.characters, data.characters);
    updateNumber(fields.charactersNoSpaces, data.charactersNoSpaces);
    updateNumber(fields.sentences, data.sentences);
    updateNumber(fields.paragraphs, data.paragraphs);
    updateNumber(fields.readingTime, data.readingTime);

    const words = getWords(text);
    const sentences = getSentences(text);

    const totalWordCharacters = words.reduce(
      (total, word) => total + word.length,
      0
    );

    const averageWordLength = words.length
      ? (totalWordCharacters / words.length).toFixed(1)
      : "0";

    const sentenceLengths = sentences.map(sentence => {
      return getWords(sentence).length;
    });

    const averageSentenceLength = sentences.length
      ? (
          sentenceLengths.reduce((a, b) => a + b, 0) /
          sentences.length
        ).toFixed(1)
      : "0";

    const longestSentence = sentenceLengths.length
      ? Math.max(...sentenceLengths)
      : 0;

    const readability = calculateReadability(
      text,
      words.length,
      sentences.length
    );

    fields.averageWordLength.textContent = `${averageWordLength} chars`;

    fields.averageSentenceLength.textContent =
      `${averageSentenceLength} words`;

    fields.longestSentence.textContent =
      `${longestSentence} words`;

    fields.readabilityScore.textContent =
      readability.label;

    renderMostUsedWords(text);

    if (text.trim()) {
      status.textContent = "Analyzed successfully ✨";
    } else {
      status.textContent = "Ready to analyze ✨";
    }

  } catch (error) {
    status.textContent = "Something went wrong. Please try again.";
  }
}

function createResultsText() {
  const text = textInput.value;

  return `
WORDLY TEXT ANALYSIS
====================

Words: ${fields.words.textContent}
Characters: ${fields.characters.textContent}
Characters without spaces: ${fields.charactersNoSpaces.textContent}
Sentences: ${fields.sentences.textContent}
Paragraphs: ${fields.paragraphs.textContent}
Reading Time: ${fields.readingTime.textContent} min

ADVANCED STATISTICS
===================

Average Word Length: ${fields.averageWordLength.textContent}
Average Sentence Length: ${fields.averageSentenceLength.textContent}
Longest Sentence: ${fields.longestSentence.textContent}
Readability: ${fields.readabilityScore.textContent}

MOST USED WORDS
===============

${getMostUsedWords(text)
  .map(([word, count]) => `${word}: ${count}`)
  .join("\n")}

TEXT
====

${text}
`.trim();
}

async function copyResults() {
  const text = textInput.value.trim();

  if (!text) {
    showToast("Please enter some text first.", "⚠️");
    return;
  }

  try {
    await navigator.clipboard.writeText(createResultsText());

    showToast("Results copied successfully!", "📋");
  } catch {
    showToast("Copy failed. Please try again.", "❌");
  }
}

function downloadResults() {
  const text = textInput.value.trim();

  if (!text) {
    showToast("Please enter some text first.", "⚠️");
    return;
  }

  const content = createResultsText();

  const blob = new Blob(
    [content],
    {
      type: "text/plain;charset=utf-8"
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "wordly-analysis.txt";

  document.body.appendChild(link);

  link.click();

  link.remove();

  URL.revokeObjectURL(url);

  showToast("Analysis downloaded!", "📥");
}

textInput.addEventListener("input", () => {
  clearTimeout(timer);

  timer = setTimeout(() => {
    analyze();
  }, 150);
});

clearBtn.addEventListener("click", () => {
  textInput.value = "";

  analyze();

  textInput.focus();

  showToast("Text cleared!", "🗑️");
});

copyBtn.addEventListener("click", copyResults);

downloadBtn.addEventListener("click", downloadResults);

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  const darkMode = document.body.classList.contains("dark-mode");

  themeBtn.textContent = darkMode ? "☀️" : "🌙";

  localStorage.setItem("wordlyDarkMode", darkMode);

  showToast(
    darkMode ? "Dark mode enabled" : "Light mode enabled",
    darkMode ? "🌙" : "☀️"
  );
});

const savedTheme = localStorage.getItem("wordlyDarkMode");

if (savedTheme === "true") {
  document.body.classList.add("dark-mode");
  themeBtn.textContent = "☀️";
}

analyze();