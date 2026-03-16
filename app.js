// Grab DOM elements
const main = document.getElementById("main");
const start = document.getElementById("start-contain");
const start_button = document.getElementById("button_start");

//to make the users to be able to start by clicking on the button
start_button.addEventListener("click", () => {
  main.classList.toggle("clear");
  start.style.display = "none";
});


// ----------------------
// GLOBAL VARIABLES
// ----------------------
let globalData = null;       // Loaded JSON
let spans = [];               // NodeList of character spans
let currentIndex = 0;         // Active character index
let correctChars = 0;         // Correctly typed chars
let totalTypedChars = 0;      // Total typed chars
let startTime = null;         // Timestamp typing started
let timer = null;             // Interval for updating stats
let isTyping = false;         // Has typing started
let timeLimit = 60;           // Default timer in seconds
let showWpmDelay = 2;         // Seconds to wait before showing WPM

// DOM Elements
const textDisplay = document.getElementById("text-display");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const timeDisplay = document.getElementById("time");
const difficultySelect = document.querySelector(".difficulty_lists");
const timerSelect = document.querySelector(".timerout");
const restartBtn = document.getElementById("restart-btn");

// ----------------------
// LOAD JSON DATA
// ----------------------
async function loadJsonData() {
  try {
    const response = await fetch("./data.json");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error loading JSON:", error);
    return null;
  }
}

// ----------------------
// GET PASSAGES BY DIFFICULTY
// ----------------------
function getPassagesByDifficulty(data, difficulty) {
  if (difficulty === "random") {
    return [...data.easy, ...data.medium, ...data.hard];
  }
  return data[difficulty] || [];
}

// ----------------------
// PICK RANDOM PASSAGE
// ----------------------
function pickRandomPassage(passages) {
  if (!passages || passages.length === 0) return null;
  const index = Math.floor(Math.random() * passages.length);
  return passages[index];
}

// ----------------------
// RENDER PASSAGE AS SPANS
// ----------------------
function renderPassageAsSpans(text) {
  textDisplay.innerHTML = "";
  text.split("").forEach(char => {
    const span = document.createElement("span");
    span.textContent = char;
    textDisplay.appendChild(span);
  });
}

// ----------------------
// INITIALIZE TYPING
// ----------------------
function initializeTyping() {
  spans = document.querySelectorAll("#text-display span");
  currentIndex = 0;
  correctChars = 0;
  totalTypedChars = 0;
  startTime = null;
  isTyping = false;
  clearInterval(timer);

  spans.forEach(span => span.classList.remove("correct", "incorrect", "active"));
  if (spans.length > 0) spans[0].classList.add("active");

  wpmDisplay.textContent = 0;
  accuracyDisplay.textContent = "100%";
  timeDisplay.textContent = "0.00";
}

// ----------------------
// START TIMER
// ----------------------
function startTimer() {
  startTime = Date.now();
  timer = setInterval(() => {
    const elapsed = elapsedTime();
    if (elapsed >= timeLimit) finishTyping(true);
    updateStats(elapsed);
  }, 100);
}

// ----------------------
// ELAPSED TIME
// ----------------------
function elapsedTime() {
  return startTime ? (Date.now() - startTime) / 1000 : 0;
}

// ----------------------
// UPDATE STATS
// ----------------------
function updateStats(elapsed = elapsedTime()) {
  const minutes = elapsed / 60;
  const wpm = minutes > 0 && elapsed >= showWpmDelay ? Math.round((correctChars / 5) / minutes) : 0;
  const accuracy = totalTypedChars > 0 ? Math.round((correctChars / totalTypedChars) * 100) : 100;

  wpmDisplay.textContent = wpm;
  accuracyDisplay.textContent = accuracy + "%";
  timeDisplay.textContent = elapsed.toFixed(2);
}

// ----------------------
// HANDLE KEY PRESS
// ----------------------
function handleKeyPress(event) {
  if (!spans || spans.length === 0) return;

  if (!isTyping) {
    startTimer();
    isTyping = true;
  }

  const typedChar = event.key;
  if (typedChar.length > 1 && typedChar !== "Backspace") return;

  if (typedChar === "Backspace") {
    if (currentIndex === 0) return;
    currentIndex--;
    const span = spans[currentIndex];
    if (span.classList.contains("correct")) correctChars--;
    if (span.classList.contains("correct") || span.classList.contains("incorrect")) totalTypedChars--;
    span.classList.remove("correct", "incorrect");
    spans.forEach(s => s.classList.remove("active"));
    spans[currentIndex].classList.add("active");
    return;
  }

  const currentSpan = spans[currentIndex];
  totalTypedChars++;
  if (typedChar === currentSpan.textContent) {
    currentSpan.classList.add("correct");
    correctChars++;
  } else {
    currentSpan.classList.add("incorrect");
  }

  currentSpan.classList.remove("active");
  currentIndex++;

  if (currentIndex < spans.length) {
    spans[currentIndex].classList.add("active");
  } else {
    finishTyping();
  }

  updateStats();
}

// ----------------------
// FINISH TYPING
// ----------------------
function finishTyping(autoStopped = false) {
  clearInterval(timer);
  console.log(autoStopped ? "Time's up!" : "Typing complete!");
  // Automatically load next random passage
  const selectedDifficulty = difficultySelect.value;
  setTimeout(() => {
    loadNewPassage(globalData, selectedDifficulty);
  }, 1000);
}

// ----------------------
// LOAD NEW PASSAGE
// ----------------------
function loadNewPassage(data, difficulty) {
  clearInterval(timer);
  const timerValue = parseInt(timerSelect.value) || 60;
  timeLimit = timerValue;

  const passages = getPassagesByDifficulty(data, difficulty);
  const randomPassage = pickRandomPassage(passages);
  if (!randomPassage?.text) return;

  renderPassageAsSpans(randomPassage.text);
  initializeTyping();
}

// ----------------------
// RESTART BUTTON
// ----------------------
restartBtn.addEventListener("click", () => {
  const difficulty = difficultySelect.value;
  loadNewPassage(globalData, difficulty);
});

// ----------------------
// DIFFICULTY & TIMER SELECT
// ----------------------
difficultySelect.addEventListener("change", () => {
  const difficulty = difficultySelect.value;
  loadNewPassage(globalData, difficulty);
});

timerSelect.addEventListener("change", () => {
  const difficulty = difficultySelect.value;
  loadNewPassage(globalData, difficulty);
});

// ----------------------
// INITIALIZE APP
// ----------------------
window.addEventListener("DOMContentLoaded", async () => {
  globalData = await loadJsonData();
  if (!globalData) return;

  difficultySelect.value = "easy";
  timerSelect.value = 60;
  loadNewPassage(globalData, "easy");

  window.addEventListener("keydown", handleKeyPress);
});