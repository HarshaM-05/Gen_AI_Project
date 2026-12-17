# QuizCraft AI – PDF-Based Quiz Generator

**QuizCraft AI** is a simple, beginner-friendly Generative AI web application built with **Python Flask**, **PyPDF**, and the **Google Gemini API**. Students can upload PDF study materials, configure difficulty and question count, and take an interactive multiple-choice quiz generated strictly from the uploaded PDF content.

---

## Features

- **PDF Upload**: Drag-and-drop or browse to upload `.pdf` study notes (up to 10 MB).
- **Quiz Configuration**: Choose difficulty (**Easy**, **Medium**, **Hard**) and number of questions (**5**, **10**, or **15**).
- **Strict Grounding**: Extracts text in memory with PyPDF (no permanent file storage) and uses the Google Gemini API (`gemini-4-hydrogen`) to generate MCQs strictly from the uploaded PDF.
- **Interactive Quiz UI**: One question at a time, progress bar, Previous/Next navigation, ability to change answers before submitting, and backend score calculation.
- **Detailed Results**: Shows total questions, correct/incorrect counts, final score, percentage, correct answers, and short explanations for each question.

---

## Project Structure

```text
QuizCraft-AI/
│
├── app.py
├── requirements.txt
├── .env
├── .gitignore
├── README.md
│
├── templates/
│   ├── index.html
│   ├── quiz.html
│   └── result.html
│
└── static/
    ├── css/
    │   └── style.css
    │
    └── js/
        └── script.js
```

---

## Prerequisites

- Python 3.10 or higher
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

---

## Installation & Setup

1. **Navigate to the project folder**:
   ```bash
   cd QuizCraft-AI
   ```

2. **Create and activate a virtual environment** (recommended):
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure your Gemini API key**:
   Open the `.env` file in the project root and replace `your_gemini_api_key_here` with your actual Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   FLASK_SECRET_KEY=any-random-secret-string
   ```

---

## Running the Application

Start the Flask development server:

```bash
python app.py
```

Then open your browser and visit:

```text
http://127.0.0.1:5000
```
