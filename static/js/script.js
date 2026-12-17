/**
 * QuizCraft AI - Frontend Interaction Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  if (page === "home") {
    initHomePage();
  } else if (page === "quiz") {
    initQuizPage();
  }
});

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function initHomePage() {
  const form = document.getElementById("quizForm");
  const dropZone = document.getElementById("dropZone");
  const pdfInput = document.getElementById("pdfInput");
  const filePreview = document.getElementById("filePreview");
  const fileNameEl = document.getElementById("fileName");
  const fileSizeEl = document.getElementById("fileSize");
  const removeFileBtn = document.getElementById("removeFileBtn");
  const errorAlert = document.getElementById("errorAlert");
  const generateBtn = document.getElementById("generateBtn");
  const generateBtnText = document.getElementById("generateBtnText");
  const generateSpinner = document.getElementById("generateSpinner");

  let selectedFile = null;
  const maxBytes = 10 * 1024 * 1024;

  function showError(message) {
    errorAlert.textContent = message;
    errorAlert.classList.remove("hidden");
  }

  function clearError() {
    errorAlert.textContent = "";
    errorAlert.classList.add("hidden");
  }

  function setSelectedFile(file) {
    clearError();
    if (!file) {
      selectedFile = null;
      filePreview.classList.add("hidden");
      return;
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      selectedFile = null;
      pdfInput.value = "";
      filePreview.classList.add("hidden");
      showError("Invalid file type. Please upload a PDF (.pdf) file.");
      return;
    }

    if (file.size > maxBytes) {
      selectedFile = null;
      pdfInput.value = "";
      filePreview.classList.add("hidden");
      showError("File is too large. Maximum allowed size is 10 MB.");
      return;
    }

    selectedFile = file;
    fileNameEl.textContent = file.name;
    fileSizeEl.textContent = formatFileSize(file.size);
    filePreview.classList.remove("hidden");
  }

  function setLoading(isLoading) {
    generateBtn.disabled = isLoading;
    if (isLoading) {
      generateBtnText.textContent = "Generating Quiz... Please wait";
      generateSpinner.classList.remove("hidden");
    } else {
      generateBtnText.textContent = "Generate Quiz";
      generateSpinner.classList.add("hidden");
    }
  }

  dropZone.addEventListener("click", () => pdfInput.click());
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pdfInput.click();
    }
  });

  pdfInput.addEventListener("change", () => {
    if (pdfInput.files && pdfInput.files[0]) {
      setSelectedFile(pdfInput.files[0]);
    }
  });

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });

  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");
    const files = event.dataTransfer.files;
    if (files && files[0]) {
      setSelectedFile(files[0]);
    }
  });

  removeFileBtn.addEventListener("click", () => {
    pdfInput.value = "";
    setSelectedFile(null);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    if (!selectedFile) {
      showError("Please upload a PDF file before generating a quiz.");
      return;
    }

    const difficulty = form.querySelector('input[name="difficulty"]:checked')?.value || "Medium";
    const numQuestions = form.querySelector('input[name="num_questions"]:checked')?.value || "5";

    const formData = new FormData();
    formData.append("pdf_file", selectedFile);
    formData.append("difficulty", difficulty);
    formData.append("num_questions", numQuestions);

    setLoading(true);
    try {
      const response = await fetch("/generate-quiz", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        showError(data.error || "Failed to generate quiz. Please try again.");
        setLoading(false);
        return;
      }

      window.location.href = data.redirect_url;
    } catch (_err) {
      showError("Network error while connecting to the server. Please try again.");
      setLoading(false);
    }
  });
}

function initQuizPage() {
  const dataElement = document.getElementById("quizData");
  if (!dataElement) return;

  const questions = JSON.parse(dataElement.textContent);
  if (!Array.isArray(questions) || questions.length === 0) return;

  const questionCounter = document.getElementById("questionCounter");
  const answeredCounter = document.getElementById("answeredCounter");
  const progressFill = document.getElementById("progressFill");
  const questionText = document.getElementById("questionText");
  const optionsContainer = document.getElementById("optionsContainer");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const submitQuizBtn = document.getElementById("submitQuizBtn");
  const submitBtnText = document.getElementById("submitBtnText");
  const submitSpinner = document.getElementById("submitSpinner");
  const quizErrorAlert = document.getElementById("quizErrorAlert");

  let currentIndex = 0;
  const userAnswers = {};
  const optionLetters = ["A", "B", "C", "D"];

  function updateCounters() {
    const total = questions.length;
    const answeredCount = Object.keys(userAnswers).length;
    questionCounter.textContent = `Question ${currentIndex + 1} of ${total}`;
    answeredCounter.textContent = `${answeredCount} of ${total} answered`;

    const progressPercent = ((currentIndex + 1) / total) * 100;
    progressFill.style.width = `${progressPercent}%`;
  }

  function renderQuestion() {
    const current = questions[currentIndex];
    questionText.textContent = current.question;
    optionsContainer.innerHTML = "";

    current.options.forEach((optionText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      if (userAnswers[current.id] === optionText) {
        btn.classList.add("selected");
      }

      const letterSpan = document.createElement("span");
      letterSpan.className = "option-letter";
      letterSpan.textContent = optionLetters[idx] || String(idx + 1);

      const textSpan = document.createElement("span");
      textSpan.textContent = optionText;

      btn.appendChild(letterSpan);
      btn.appendChild(textSpan);

      btn.addEventListener("click", () => {
        userAnswers[current.id] = optionText;
        renderQuestion();
      });

      optionsContainer.appendChild(btn);
    });

    prevBtn.disabled = currentIndex === 0;

    const isLast = currentIndex === questions.length - 1;
    nextBtn.classList.toggle("hidden", isLast);
    submitQuizBtn.classList.toggle("hidden", !isLast);

    updateCounters();
  }

  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex -= 1;
      renderQuestion();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    }
  });

  submitQuizBtn.addEventListener("click", async () => {
    quizErrorAlert.classList.add("hidden");
    submitQuizBtn.disabled = true;
    submitBtnText.textContent = "Submitting...";
    submitSpinner.classList.remove("hidden");

    try {
      const response = await fetch("/submit-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: userAnswers }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        quizErrorAlert.textContent = data.error || "Failed to submit quiz.";
        quizErrorAlert.classList.remove("hidden");
        submitQuizBtn.disabled = false;
        submitBtnText.textContent = "Submit Quiz";
        submitSpinner.classList.add("hidden");
        return;
      }

      window.location.href = data.redirect_url;
    } catch (_err) {
      quizErrorAlert.textContent = "Network error while submitting your quiz. Please try again.";
      quizErrorAlert.classList.remove("hidden");
      submitQuizBtn.disabled = false;
      submitBtnText.textContent = "Submit Quiz";
      submitSpinner.classList.add("hidden");
    }
  });

  renderQuestion();
}
