# StudySync Viva Notes (Project Explanation + Q&A)

## 1) What your project does (one-liner)
**StudySync** helps a student upload a syllabus/document, extracts the text, uses AI to generate **study tasks** + a **quiz**, saves them in a database, and also provides a **Pomodoro focus timer**.

---

## 2) Project structure (high level)
- **`frontend/`**: static HTML/CSS/JS pages (no React). Runs in browser.
- **`server/`**: Node.js + Express REST API + MySQL database.
  - **Routes**: `server/routes/*.js`
  - **Controllers**: `server/controllers/*.js`
  - **DB connection**: `server/config/db.js`

---

## 3) Main features and their logic (end-to-end)

### A) Authentication (Register/Login)
**Where**
- Backend: `server/controllers/authController.js`
- Routes: `server/routes/authRoutes.js`

**Logic**
- **Register**
  - Validate request
  - Check if email exists in `users` table
  - Hash password using **bcrypt**
  - Store user in DB
- **Login**
  - Find user by email
  - Compare password with bcrypt hash
  - If correct: create a **JWT token** (signed using `JWT_SECRET`)
  - Return token + user details

**Frontend**
- Stores login result in `localStorage` under `session`.
- Pages (dashboard/tasks/quiz/upload) check `localStorage.session` and redirect to login if missing.

---

### B) Upload syllabus/document (PDF/DOCX/TXT) + text extraction (PDF parsing)
**Where**
- Frontend: `frontend/html/upload-syllabus.html`

**Important point**
Your backend `/api/uploads` **does not upload the file** itself. It only stores **metadata** (filename + userId) and returns an `uploadId`.
The *actual parsing happens in the browser*.

**Logic**
1. User selects a file (or drag-drop).
2. Browser detects extension:
   - **TXT**: `file.text()`
   - **DOCX**: uses `mammoth.browser.min.js` to extract raw text
   - **PDF**: uses **PDF.js** (`pdfjsLib`)
     - `pdfjsLib.getDocument({ data: arrayBuffer }).promise`
     - Loop pages 1..N:
       - `page.getTextContent()`
       - join `content.items.map(item => item.str)`
3. A preview is shown (first ~1000 chars).
4. User clicks “Generate Tasks & Quiz”.

**Why parse in the browser?**
- No server-side PDF library needed.
- Less backend load/cost.
- But it depends on user’s browser performance for large PDFs.

---

### C) Save “upload record” (metadata)
**Where**
- Frontend calls: `POST /api/uploads`
- Backend route: `server/routes/uploads.js`
- Controller: `server/controllers/uploadController.js`

**Logic**
- Frontend sends `FormData` with `userId` and `filename`
- Backend inserts into `uploads (user_id, filename)` and returns `uploadId`

---

### D) AI generation (Tasks + Quiz) and saving to DB
**Where**
- Frontend calls: `POST /api/gemini/generate` (name kept as “gemini”, but now it can use Ollama)
- Backend route: `server/routes/gemini.js`
- Controller: `server/controllers/geminiController.js`

**Backend logic**
1. Receive JSON: `{ text, userId, uploadId }`
2. Create an AI **prompt** (instructs model to output JSON with `tasks` and `quiz`)
3. Call AI provider:
   - **Ollama (local)** when `AI_PROVIDER=ollama`
   - **Gemini** when `AI_PROVIDER=gemini`
4. Parse model output into JSON.
5. Save into DB:
   - Create `task_categories` row (category for that upload)
   - Insert generated tasks into `tasks`
   - Insert quiz questions into `quizzes`
6. Respond with counts and IDs.

**Database tables involved (conceptually)**
- `uploads`: tracks each uploaded filename per user
- `task_categories`: one category per upload (e.g., “Study Tasks for Upload 12”)
- `tasks`: subtasks under a category (with status)
- `quizzes`: question bank for that upload

---

### E) Tasks UI (view/update/delete)
**Where**
- Frontend: `frontend/html/tasks.html`
- Backend routes: `server/routes/tasks.js`
- Backend logic: `server/controllers/tasksController.js`

**Logic**
- `GET /api/tasks/latest/:userId`
  - SQL joins categories + tasks and groups them in Node into:
    - category -> list of subtasks
- Update status:
  - `PUT /api/tasks/:id/status` with `{status}`
  - Status values: `pending | in_progress | completed`
- Delete subtask:
  - `DELETE /api/tasks/:id`
- Delete category:
  - `DELETE /api/tasks/task-categories/:id`
  - Deletes tasks then category

---

### F) Quiz UI (categories + timed quiz)
**Where**
- Frontend: `frontend/html/quiz.html`
- Backend routes: `server/routes/quiz.js`
- Backend logic: `server/controllers/quizController.js`

**Logic**
- Left sidebar lists “categories” (uploads that have quizzes).
  - `GET /api/quiz/categories/:userId`
- When selecting a category:
  - `GET /api/quiz/upload/:uploadId/:userId`
  - Frontend shows a quiz summary
- Timed quiz:
  - Total time = `questions.length * 60 seconds`
  - `setInterval` decrements time each second
  - When time reaches 0: force submit
- Submit:
  - Calculates score and shows correct/wrong answers

---

### G) Pomodoro Focus Timer
**Where**
- Frontend: `frontend/html/focustimer.html`

**Is it built-in or you made it?**
You made it in the project: it’s a custom class `PomodoroTimer` in your HTML page.

**Logic**
- Has session types:
  - `work` (default 25 min)
  - `shortBreak` (5 min)
  - `longBreak` (15 min)
  - `custom`
- Core loop uses `setInterval(..., 1000)` to decrement seconds.
- When session completes:
  - increments stats (completed sessions, streak, focus time)
  - plays a sound using Web Audio API
  - automatically switches next session (long break every 4th work session)
- Saves stats in **`localStorage`** (`pomodoroStats`).

---

## 4) What is npm? Why do we use it?
**npm** = Node Package Manager.

- It downloads libraries your backend needs (example: `express`, `axios`, `mysql2`).
- It runs scripts defined in `package.json`, like:
  - `npm start` → runs `node server.js`
  - `npm run dev` → runs `nodemon server.js` (auto-restart server during development)

Without npm, you would have to manually copy each library’s code into your project (not practical).

---

## 5) What is a REST API? (very simple)
**REST API** is a way for frontend and backend to communicate using HTTP methods:
- **GET**: read data
- **POST**: create / send data
- **PUT**: update data
- **DELETE**: delete data

Your frontend uses `fetch()` to call backend endpoints like:
- `POST /api/uploads`
- `POST /api/gemini/generate`
- `GET /api/tasks/latest/:userId`

Backend returns JSON, frontend displays it.

---

## 6) What is an API key? How does it work?
An **API key** is like a password for your app to call a third-party service.
- You keep it in `.env` (server-side), not inside frontend code.
- When backend calls Gemini, it includes the key so Google knows:
  - who is calling
  - which project/account to charge/limit

If the key has **quota 0**, requests fail with **429**.

---

## 7) How request/response works with Ollama (local AI)

### What is Ollama in your setup?
Ollama runs a local service on your machine (default on `127.0.0.1:11434`) that can load an LLM model and generate text.

### Request flow (your project)
1. Frontend sends: `POST http://localhost:5000/api/gemini/generate`
2. Backend receives `{ text, userId, uploadId }`
3. Backend calls Ollama:
   - `POST http://127.0.0.1:11434/api/generate`
   - JSON body includes: `{ model, prompt, stream:false, format:"json" }`
4. Ollama returns JSON like:
   - `{ response: "<model text>", done: true, ... }`
5. Backend parses `response` text as JSON, stores in MySQL, then replies to frontend.

### Why you saw `ECONNREFUSED 127.0.0.1:11434`
That means: **backend tried to call Ollama but Ollama service was not running/listening**.

**Fix**
- Start Ollama app/service first, then start backend.
- Quick health check in PowerShell:
  - `ollama list`
  - If it errors, start Ollama again or open the Ollama app.

---

## 8) Common errors and what they mean
- **429 (Gemini) RESOURCE_EXHAUSTED**: quota is 0 / rate limited / billing not enabled.
- **500 + `ECONNREFUSED 127.0.0.1:11434`**: Ollama not running.
- **“AI returned invalid JSON format”**: model didn’t output strict JSON; prompt must be tightened or output must be extracted more carefully.

---

## 9) Viva questions (technical) with short answers

### Architecture / Flow
1. **Q: Explain the full flow from upload to tasks/quiz.**  
   **A:** Browser extracts text from PDF/DOCX/TXT → backend saves upload metadata to DB → backend sends prompt + text to AI → AI returns JSON (tasks + quiz) → backend stores tasks/quizzes in MySQL → frontend fetches tasks/quiz pages using REST APIs.

2. **Q: Where is PDF parsing done?**  
   **A:** In the frontend (browser) using **PDF.js**. The backend doesn’t parse the PDF file; it only receives extracted text.

3. **Q: Why did you parse in frontend instead of backend?**  
   **A:** Simpler backend, no heavy PDF libraries/server CPU cost, faster iteration. Tradeoff: depends on client device performance.

4. **Q: What is REST and how do you use it?**  
   **A:** REST is API design using HTTP methods. We use `GET/POST/PUT/DELETE` endpoints for uploads, generation, tasks, and quiz retrieval/updates.

### Database
5. **Q: What tables do you use and why?**  
   **A:** `uploads` to group documents, `task_categories` to group tasks per upload, `tasks` for individual tasks with status, `quizzes` for questions and options.

6. **Q: How do you link quiz/tasks to a specific upload?**  
   **A:** Using `uploadId` foreign key field in DB rows.

### Security
7. **Q: Why store JWT secret in `.env`?**  
   **A:** It’s a sensitive secret used for signing tokens; it must not be exposed in frontend or committed publicly.

8. **Q: Why should API keys not be stored in frontend?**  
   **A:** Frontend code is visible to everyone; keys would leak and be abused.

### AI / Prompting
9. **Q: Why do you limit the text length before sending to the model?**  
   **A:** To reduce token usage, improve speed, and avoid model/context limits.

10. **Q: Why do you enforce strict JSON output?**  
   **A:** So backend can reliably parse and store tasks and quiz questions without manual cleanup.

### Pomodoro
11. **Q: What is Pomodoro technique?**  
   **A:** A productivity method: work in focused intervals (e.g., 25 min) then take short breaks.

12. **Q: How is the Pomodoro timer implemented?**  
   **A:** JavaScript `setInterval` decreases seconds; UI updates every second; session completion triggers switch to break/work and saves stats in localStorage.

---

## 10) Viva questions (non-technical / simple) with answers
1. **Q: What problem does StudySync solve?**  
   **A:** Students waste time planning; StudySync turns a syllabus into tasks + quizzes automatically and provides a focus timer.

2. **Q: Who are the users?**  
   **A:** Students preparing for exams, especially those who want structured tasks and self-testing.

3. **Q: What are the main modules/features?**  
   **A:** Login/Register, Upload Syllabus, AI-generated Tasks, AI-generated Quiz, Pomodoro Focus Timer.

4. **Q: What is your biggest challenge and how did you solve it?**  
   **A:** AI quota/rate limits; solved by using local Ollama as a free fallback provider.

5. **Q: What future improvements can you add?**  
   **A:** Better summarization per chapter, progress tracking, reminders, analytics dashboard, cloud deployment with scalable AI provider.

---

## 11) “Small terms” that examiners may ask (quick definitions)
- **Frontend**: the UI running in the browser.
- **Backend**: the server that handles requests and talks to DB/AI.
- **Database (MySQL)**: stores user data, uploads, tasks, quizzes.
- **API**: rules/URLs for frontend-abackend communication.
- **Endpoint**: one API URL (e.g., `/api/tasks/latest/1`).
- **JSON**: a standard data format used for API responses.
- **JWT**: token used for authentication (proves you are logged in).
- **CORS**: allows browser to call APIs on another origin (port/domain).
- **LocalStorage**: browser storage used to persist session/stats.

