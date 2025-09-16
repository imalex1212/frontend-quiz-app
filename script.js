// ===============================
// Quiz App State Variables
// ===============================
let quizData = []; // Loaded quiz data from data.json
let quiz = null; // Currently selected quiz object
let currentIndex = 0; // Index of the current question
let score = 0; // Number of correct answers for current quiz

// ===============================
// Dark Mode UI Elements
// ===============================
const toggleBtn = document.querySelectorAll("#theme-toggle");
const sunIcon = document.querySelectorAll("#sun-icon");
const moonIcon = document.querySelectorAll("#moon-icon");
const subjectBtn = document.querySelectorAll(".instruction-text button");

// ===============================
// Main UI Elements
// ===============================
const question = document.getElementById("question"); // Question section
const startMenu = document.getElementById("start-menu"); // Start menu section
const subjectContainer = document.querySelector(".subject-container"); // Subject header container
const subjectTitle = subjectContainer.querySelector("span"); // Subject title in header
const subjectIcon = subjectContainer.querySelector("img"); // Subject icon in header
const subjectBg = subjectContainer.querySelector(".subjectBg"); // Subject background in header

const currentQuestion = document.getElementById("current-question"); // Current question number
const questionText = document.getElementById("question-text"); // Question text
const answerText = document.querySelectorAll(".answer-text"); // All answer text elements
const totalQuestion = document.getElementById("total-question"); // Total number of questions

// ===============================
// Answer Button Elements
// ===============================
const answerBtn = document.querySelectorAll(".answer-btn"); // All answer button elements

// ===============================
// Dark Mode Helper Functions
// ===============================
// Replace image src paths for sun/moon icons based on theme
function replacePath(imgEle, oldPath, newPath) {
  imgEle.forEach((icon) => {
    const src = icon.getAttribute("src");
    if (src) {
      icon.setAttribute("src", src.replace(oldPath, newPath));
    }
  });
}

function enableDark() {
  document.body.classList.add("dark");
  toggleBtn.forEach((btn) => btn.classList.add("active"));
  localStorage.setItem("dark", "active");
  replacePath(sunIcon, "dark", "light");
  replacePath(moonIcon, "dark", "light");
}

function disableDark() {
  document.body.classList.remove("dark");
  toggleBtn.forEach((btn) => btn.classList.remove("active"));
  localStorage.removeItem("dark");
  replacePath(sunIcon, "light", "dark");
  replacePath(moonIcon, "light", "dark");
}

// ===============================
// Theme Initialization
// ===============================
// Apply saved theme on page load
if (localStorage.getItem("dark") === "active") {
  enableDark();
}

// Toggle dark/light mode on click
toggleBtn.forEach((btn) => {
  btn.addEventListener("click", () => {
    const dark = localStorage.getItem("dark");
    dark !== "active" ? enableDark() : disableDark();
  });
});

// ===============================
// Load Quiz Data from JSON
// ===============================
// Disable subject buttons until data is loaded
subjectBtn.forEach((btn) => (btn.disabled = true));

// Fetch quiz data from data.json
fetch("./data.json")
  .then((res) => res.json())
  .then((data) => {
    quizData = data.quizzes;
    console.log("Quiz data loaded successfully");

    // Enable subject buttons after data is loaded
    subjectBtn.forEach((btn) => (btn.disabled = false));
  })
  .catch((err) => console.error("Fail to load quizzes", err));

// ===============================
// Update Subject Selection
// ===============================
// Called when user picks a subject to start quiz
function updateSubject(subjectName) {
  quiz = quizData.find((q) => q.title === subjectName);

  if (!quiz) return;

  // Update header with subject info
  subjectTitle.textContent = quiz.title;
  subjectIcon.setAttribute("src", quiz.icon);
  subjectBg.style.background = "";
  subjectBg.style.backgroundColor = `var(--color-${subjectName.toLowerCase()})`;

  // Reset quiz state
  currentIndex = 0;
  score = 0;
  totalQuestion.textContent = quiz.questions.length;

  // Show first question and setup event listeners
  showQuestion();
  setupAnswerEventListeners(); // Setup answer button listeners
  setupSubmitButton(); // Setup submit button listener
}

// ===============================
// Show Current Question
// ===============================
// Updates question text, options, and progress bar
function showQuestion() {
  if (!quiz) return;
  const q = quiz.questions[currentIndex];
  const progress = ((currentIndex + 1) / quiz.questions.length) * 100;

  // Update question number and text
  currentQuestion.textContent = currentIndex + 1;
  questionText.textContent = q.question;
  document.getElementById("progress-bar").style.width = progress + "%";

  // Update answer options
  const answerText = document.querySelectorAll(".answer-text");
  answerText.forEach((answer, i) => {
    answer.textContent = q.options[i];
  });

  // Reset submit button for new question
  const submitBtn = document.querySelector(".submit-btn");
  if (submitBtn) {
    submitBtn.innerHTML = '<p class="text-preset-4">Submit Answer</p>';
  }
}

// ===============================
// Start Quiz Event Listener
// ===============================
// Handles subject selection and starts quiz
document.querySelectorAll(".instruction-text button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const subjectNameEle = btn.querySelector("span").textContent;
    startMenu.style.display = "none";
    question.style.display = "block";
    updateSubject(subjectNameEle);
  });
});

// ===============================
// Setup Answer Button Event Listeners
// ===============================
// Handles answer selection, feedback, and disables buttons after selection
function setupAnswerEventListeners() {
  let answerSelected = false; // Track if answer selected for current question

  // Remove old event listeners by cloning answer buttons
  document.querySelectorAll(".answer-btn").forEach((btn) => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
  });

  // Add click event listener to each answer button
  document.querySelectorAll(".answer-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      // Prevent multiple selections
      if (answerSelected) {
        console.log("Answer already selected for this question");
        return;
      }

      // Hide error message
      document.querySelector(".error-message-container").style.display = "none";

      // Reset all answer buttons
      document.querySelectorAll(".answer-btn").forEach((b) => {
        b.classList.remove("selected");
        b.querySelector(".answer-option").style.background = "#F4F6FA";
        b.style.border = "";
        const mark = b.querySelector(".check-mark");
        if (mark) {
          mark.style.display = "none";
          mark.classList.remove("correct", "error");
        }
      });

      // Get current question and answer info
      if (!quiz || !quiz.questions[currentIndex]) {
        console.error("Quiz data not available");
        return;
      }
      const q = quiz.questions[currentIndex];
      const answerOption = btn.querySelector(".answer-option");
      const checkMark = btn.querySelector(".check-mark");
      const selectedAnswerText = btn
        .querySelector(".answer-text")
        ?.textContent?.trim();

      // Error if required elements missing
      if (!selectedAnswerText || !checkMark || !answerOption) {
        console.error("Required elements not found");
        return;
      }

      // Check answer and update UI
      if (selectedAnswerText === q.answer) {
        btn.style.border = "2px solid #2FD887";
        answerOption.style.background = "#2FD887";
        checkMark.classList.add("correct");
        score++;
        console.log("Correct answer! Score:", score);
      } else {
        btn.style.border = "2px solid #EE5454";
        answerOption.style.background = "#EE5454";
        checkMark.classList.add("error");
        console.log("Wrong answer. Correct answer:", q.answer);

        // Show correct answer
        const correctBtn = Array.from(
          document.querySelectorAll(".answer-btn")
        ).find(
          (b) =>
            b.querySelector(".answer-text")?.textContent?.trim() === q.answer
        );
        if (correctBtn) {
          const correctCheck = correctBtn.querySelector(".check-mark");
          if (correctCheck) {
            correctCheck.classList.add("correct");
            correctCheck.style.display = "inline-block";
          }
        }
      }

      checkMark.style.display = "inline-block";
      answerSelected = true; // Mark answer as selected

      // Disable all answer buttons
      document.querySelectorAll(".answer-btn").forEach((b) => {
        b.style.pointerEvents = "none";
        b.style.cursor = "not-allowed";
      });

      // Update submit button for next question
      const submitBtn = document.querySelector(".submit-btn");
      if (submitBtn) {
        submitBtn.innerHTML = '<p class="text-preset-4">Next Question</p>';
        submitBtn.style.pointerEvents = "auto";
        submitBtn.style.cursor = "pointer";
      }
    });
  });
}

// ===============================
// Reset Answer Buttons for New Question
// ===============================
// Clears selection and feedback styles for all answer buttons
function resetAnswerButtons() {
  document.querySelectorAll(".answer-btn").forEach((btn) => {
    btn.classList.remove("selected");
    btn.querySelector(".answer-option").style.background = "#F4F6FA";
    btn.style.border = "";
    btn.style.pointerEvents = "auto"; // Re-enable clicking
    btn.style.cursor = "pointer"; // Reset cursor

    const mark = btn.querySelector(".check-mark");
    if (mark) {
      mark.style.display = "none";
      mark.classList.remove("correct", "error");
    }
  });
}

// ===============================
// Setup Submit Button Event Listener
// ===============================
// Handles submit button logic for moving to next question or showing score page
function setupSubmitButton() {
  const submitBtn = document.querySelector(".submit-btn");
  if (!submitBtn) return;

  // Remove existing event listeners by cloning
  const newSubmitBtn = submitBtn.cloneNode(true);
  submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

  // Add new event listener
  document.querySelector(".submit-btn").addEventListener("click", () => {
    const currentSubmitBtn = document.querySelector(".submit-btn");
    const buttonText = currentSubmitBtn.textContent.trim();

    if (buttonText === "Next Question") {
      // Move to next question
      currentIndex++;

      if (currentIndex < quiz.questions.length) {
        console.log("Moving to question:", currentIndex + 1);

        // Reset answer buttons for new question
        resetAnswerButtons();

        // Show next question
        showQuestion();

        // Setup fresh event listeners for new question
        setupAnswerEventListeners();
      } else {
        // Quiz completed

        // Update subject text and icon header for score page
        document.querySelectorAll(".score-subject-title").forEach((el) => {
          el.textContent = quiz.title;
        });
        document.querySelectorAll(".score-subject-icon").forEach((el) => {
          el.setAttribute("src", quiz.icon);
        });

        // Update score
        console.log("Quiz completed! Final score:", score);
        startMenu.style.display = "none";
        document.getElementById("score-page").style.display = "block";
        document.querySelector(".score-number").textContent = score;
        question.style.display = "none";
        // Reset quiz state
        currentIndex = 0;
        score = 0;
        quiz = null;
      }
    } else if (buttonText === "Submit Answer") {
      // User hasn't selected an answer yet
      document.querySelector(".error-message-container").style.display = "flex";
    }
  });
}

document.querySelector(".play-again").addEventListener("click", () => {
  document.getElementById("score-page").style.display = "none";
  startMenu.style.display = "block";
  resetAnswerButtons();
});
