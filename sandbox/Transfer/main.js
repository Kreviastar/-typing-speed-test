// Grab DOM elements
const textDisplay = document.getElementById("text-display");
const inputBox = document.getElementById("input-box");
const wpmDisplay = document.getElementById("wpm-display");

let startTime;
let passageSpans;

// Load passages from JSON and render a random easy passage
async function loadPassage() {
  const response = await fetch("data.json");
  const data = await response.json();

  const passages = data.easy;
  const randomIndex = Math.floor(Math.random() * passages.length);
  const passage = passages[randomIndex].text;

  renderText(passage);
  inputBox.value = "";
  startTime = null;
  wpmDisplay.textContent = "WPM: 0";
}

// Render text by wrapping each character in a span
function renderText(passage) {
  textDisplay.innerHTML = "";
  passageSpans = [];

  passage.split("").forEach(char => {
    const span = document.createElement("span");
    span.textContent = char;
    textDisplay.appendChild(span);
    passageSpans.push(span);
  });
}

// Handle user typing
inputBox.addEventListener("input", () => {
  if (!startTime) startTime = new Date();

  const typed = inputBox.value.split("");

  let correctCount = 0;

  passageSpans.forEach((span, index) => {
    const char = typed[index];
    if (char == null) {
      span.classList.remove("correct", "incorrect");
    } else if (char === span.textContent) {
      span.classList.add("correct");
      span.classList.remove("incorrect");
      correctCount++;
    } else {
      span.classList.add("incorrect");
      span.classList.remove("correct");
    }
  });

  const timeElapsed = (new Date() - startTime) / 1000 / 60; // minutes
  const wpm = timeElapsed > 0 ? Math.round((correctCount / 5) / timeElapsed) : 0;
  wpmDisplay.textContent = `WPM: ${wpm}`;
});

// Load the first passage on page load
loadPassage();