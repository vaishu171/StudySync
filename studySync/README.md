# StudySync

StudySync is an AI-powered study planner that helps students organize coursework from uploaded syllabi and documents. Upload study materials, get auto-generated tasks and quizzes, track progress on a dashboard, chat with an AI assistant, and use built-in tools like a Pomodoro focus timer and exam reminders.

## Features

- **User authentication** — Register and log in with JWT-based sessions and hashed passwords
- **Syllabus & file uploads** — Upload documents; the backend stores files and links them to your account
- **AI-generated study plans** — Extract study tasks and multiple-choice quiz questions from document text (via Ollama or Google Gemini)
- **Task management** — Categories, subtasks, status updates (`pending`, `in_progress`, `completed`), and deletion
- **Quizzes** — View and take quizzes tied to uploads; track quiz categories per user
- **AI chat assistant** — Conversational help powered by the same AI provider (Ollama or Gemini)
- **Dashboard & profile** — Planner view, profile stats, streaks, and achievements
- **Focus timer** — Pomodoro-style timer for focused study sessions
- **Upcoming exams** — Plan and view upcoming exam dates

## Project structure

```
studySync/
├── frontend/                 # Static web UI (HTML, CSS, JavaScript)
│   ├── index.html            # Landing page
│   ├── html/                 # App pages (login, dashboard, tasks, quiz, chat, etc.)
│   ├── css/                  # Global and page styles
│   ├── js/                   # Client-side scripts
│   ├── configs/config.js     # API base URL (default: http://localhost:5000)
│   └── images/               # UI assets
├── server/                   # Node.js REST API
│   ├── server.js             # Express entry point
│   ├── config/db.js          # MySQL connection & auto table creation
│   ├── controllers/          # Route handlers (auth, tasks, quiz, AI, uploads, etc.)
│   ├── routes/               # API route definitions
│   ├── services/             # AI text generation (Ollama / Gemini)
│   └── uploads/              # Uploaded files (created at runtime)
└── package.json
```

## Technologies & software used

### Languages & markup

| Technology | Role |
|------------|------|
| **JavaScript (Node.js)** | Backend API and business logic |
| **HTML5** | Frontend pages and structure |
| **CSS3** | Styling, layouts, animations |
| **SQL** | MySQL schema and queries |

### Backend (Node.js / Express)

| Package / tool | Purpose |
|----------------|---------|
| **Node.js** | JavaScript runtime for the server |
| **Express 5** | HTTP server and REST API routing |
| **MySQL2** | MySQL database driver |
| **dotenv** | Environment variable configuration |
| **bcryptjs** | Password hashing |
| **jsonwebtoken** | JWT authentication tokens |
| **express-validator** | Request validation (register/login) |
| **cors** | Cross-origin requests from the frontend |
| **express-fileupload** / **multer** | File upload handling |
| **axios** | HTTP client (AI APIs, external services) |
| **node-fetch** | Fetch API for Node |
| **nodemon** | Auto-restart during development (`npm run dev`) |

### Database

| Software | Purpose |
|----------|---------|
| **MySQL** | Relational database for users, uploads, tasks, quizzes, and profiles |

Tables are created automatically on server start (`users`, `uploads`, `task_categories`, `tasks`, `quizzes`, `user_profile`).

### Artificial intelligence

| Provider | Usage |
|----------|--------|
| **Ollama** (default) | Local LLM for task/quiz generation and chat (`AI_PROVIDER=ollama`) |
| **Google Gemini** | Cloud AI alternative (`AI_PROVIDER=gemini`, requires `GEMINI_API_KEY`) |

Configurable models include Ollama models (e.g. `llama3.1`, `qwen2.5`) and **Gemini 2.0 Flash** for text generation.

### Frontend

| Technology | Purpose |
|------------|---------|
| **Vanilla JavaScript** | API calls, UI logic, local storage for auth |
| **CSS custom properties** | Theming on dashboard and app pages |
| **Google Fonts (Inter)** | Typography on planner views |
| **Tailwind CSS (CDN)** | Utility styling on the focus timer page |

### Development tools & runtime

| Software | Purpose |
|----------|---------|
| **npm** | Package management (`server/package.json`) |
| **Git** (optional) | Version control |
| **VS Code / Cursor** | Recommended editor |
| **Live Server** or any static file server | Serve `frontend/` during development (avoids CORS issues with `file://`) |
| **MySQL Server** | Local or remote database instance |
| **Ollama** | Required when using local AI (`AI_PROVIDER=ollama`) |

### Operating system

Developed and tested on **Windows**; the stack also runs on **macOS** and **Linux** with the same Node.js and MySQL setup.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [MySQL](https://dev.mysql.com/downloads/) Server
- [Ollama](https://ollama.com/) installed and running (if using local AI), **or** a [Google AI Studio](https://aistudio.google.com/) API key for Gemini

## Installation & setup

### 1. Clone or download the project

```bash
cd studySync
```

### 2. Install server dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `server/.env` file (do not commit real secrets to version control):

```env
PORT=5000

# MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=studysync_db

# Auth
JWT_SECRET=your_long_random_secret

# AI provider: ollama | gemini
AI_PROVIDER=ollama

# Ollama (when AI_PROVIDER=ollama)
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.1

# Gemini (when AI_PROVIDER=gemini)
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Start the backend

```bash
cd server
npm run dev
```

The API runs at `http://localhost:5000`. On first launch, the app creates the database and tables if they do not exist.

### 5. Run the frontend

Open the `frontend` folder with a static server (recommended):

- **VS Code / Cursor:** install the “Live Server” extension and open `frontend/index.html` with “Open with Live Server”
- **Or** use any local HTTP server pointing at `frontend/`

Update `frontend/configs/config.js` if your API is not on port `5000`:

```js
const API_BASE_URL = "http://localhost:5000";
```

### 6. (Optional) Pull an Ollama model

```bash
ollama pull llama3.1
```

Match the model name in `OLLAMA_MODEL` in your `.env` file.

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in (returns JWT) |
| POST | `/api/uploads` | Upload files |
| POST | `/api/syllabus` | Upload syllabus and generate tasks/quiz |
| POST | `/api/gemini/generate` | Generate tasks & quiz from text |
| GET/POST/PUT/DELETE | `/api/tasks/*` | Manage categories and tasks |
| GET/POST | `/api/quiz/*` | Create and fetch quizzes |
| POST | `/api/chat/message` | AI chat reply |

Static uploads are served at `/uploads`.

## Frontend pages

| Page | Path |
|------|------|
| Landing | `frontend/index.html` |
| Login / Register | `frontend/html/login.html`, `register.html` |
| Dashboard | `frontend/html/dashboard.html` |
| Upload syllabus | `frontend/html/upload-syllabus.html` |
| Tasks | `frontend/html/tasks.html` |
| Quiz | `frontend/html/quiz.html` |
| AI chat | `frontend/html/chat.html` |
| Profile | `frontend/html/profile.html` |
| Focus timer | `frontend/html/focustimer.html` |
| Upcoming exams | `frontend/html/upcoming-exam.html` |

## Scripts

From the `server` directory:

| Command | Description |
|---------|-------------|
| `npm start` | Run API with Node |
| `npm run dev` | Run API with nodemon (auto-reload) |

## Security notes

- Keep `server/.env` private; never commit passwords or API keys
- Change `JWT_SECRET` to a strong random value in production
- Use HTTPS and secure MySQL credentials in deployed environments

## License

ISC (see `package.json`).
