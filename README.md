# BitBuddy

BitBuddy is an interactive learning companion for ECE 220: Computer
Systems and Programming at the University of Illinois Urbana-Champaign.

This project was developed as part of an ECE 397 independent study
under the supervision of Professor Yuting Chen in Fall 2026.

## Motivation

ECE 220 introduces students to the transition from low-level assembly
programming to C, C++, and data structures. BitBuddy aims to support
students through this transition by combining interactive visualization,
personalized review, and collaborative learning in one platform.

## Features

- **LC-3 Help:** Assembly execution, register and memory visualization,
  instruction encoding, instruction references, and FSM visualization.
- **Find Your Buddy:** Study partner matching based on availability,
  concept familiarity, study locations, and learning preferences.
- **Learning Hub:** Lecture-specific flashcards, quizzes, personal
  flashcards, programming practice, and assignment guidance.
- **Feedback:** Topic-level performance analysis, exam score extraction,
  confidence comparisons, and personalized study recommendations.
- **BuddyTalk:** A local AI-assisted tutor using Mistral through Ollama.
- **Student Dashboard:** Account management, course progress, and
  personalized learning information.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Database | SQLite |
| Local language model | Ollama, Mistral |
| Optical character recognition | Tesseract |
| PDF extraction | Poppler |
| Testing | Pytest |
| Code formatting | Prettier, Ruff |

## Project Structure

    BitBuddy/
    ├── backend/
    │   ├── app/
    │   │   ├── lc3/
    │   │   │   ├── assembler.py
    │   │   │   └── cpu.py
    │   │   ├── main.py
    │   │   ├── platform.py
    │   │   └── exam_ai.py
    │   ├── tests/
    │   └── requirements.txt
    ├── frontend/
    │   ├── src/
    │   ├── public/
    │   └── package.json
    └── README.md

## Installation

### Backend

    cd backend
    python3 -m venv .venv
    source .venv/bin/activate
    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python -m uvicorn app.main:app --reload

The backend runs at http://localhost:8000.

### Frontend

In a separate terminal:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173.

### Student Enrollment

Create a local enrollment file using the example roster:

    cp backend/permitted_students.example.csv backend/permitted_students.csv

Run this command from the project root.

The enrollment file contains permitted UINs. Students must use a
permitted UIN when registering an account. The example roster contains
fictional identifiers for local testing.

### Optional Dependencies

On macOS, install the PDF and OCR tools using Homebrew:

    brew install poppler tesseract

To enable BuddyTalk, install Ollama and download Mistral:

    brew install ollama
    ollama pull mistral

Run Ollama in a separate terminal if it is not already running:

    ollama serve

## Testing

From the backend directory:

    BITBUDDY_DB="$(mktemp -d)/test.sqlite3" python -m pytest -q

The current implementation passes all eight backend tests.

From the frontend directory:

    npm run build

## Privacy and Limitations

BitBuddy is an independent-study prototype, not an official
University of Illinois service.

Enrollment verification uses a local roster rather than university
authentication. The i-Card scanning feature extracts card information
but does not verify the identity of the cardholder.

The application uses a weighted matching algorithm that does not
require students to disclose their grades.

Private databases, enrollment information, and original course PDFs
are excluded from the public repository. Lecture PDFs must be supplied
separately with appropriate permission.

The LC-3 simulator is intended for educational instruction rather
than cycle-accurate hardware simulation.

AI-generated responses and exam topic recommendations may contain
errors and should be reviewed by students.

## Future Work

- University authentication and enrollment integration
- Expanded instructor dashboard
- Canvas integration
- Additional interactive lab and MP exercises
- Improved exam analysis and AI response accuracy
- Deployment and scalability improvements
- Student usability testing

## Author

Jahnavi Thejo Prakash

ECE 397 Independent Study, Fall 2026
University of Illinois Urbana-Champaign

Faculty Supervisor: Professor Yuting Chen
