# 📚 StudySync – AI-Powered Student Learning and Productivity Platform

StudySync is an AI-powered student learning and productivity platform designed to make studying easier, smarter, and more organized.
The application allows students to upload their syllabus or study documents and uses Artificial Intelligence to generate study tasks and quizzes automatically. It also provides an AI Chat Assistant, task management system, and Pomodoro focus timer to improve students' learning experience and productivity.


✨ Features

•	User Authentication: Secure student registration and login.
•	Document Upload: Upload syllabus and study materials.
•	AI Study Task Generator: Automatically generates study tasks from uploaded documents.
•	AI Quiz Generator: Creates multiple-choice questions (MCQs) based on study materials.
•	AI Chat Assistant: Allows students to ask questions and receive AI-generated responses.
•	Task Management: Organize, track, and manage study tasks.
•	Pomodoro Timer: Manage study sessions using focus and break intervals.
•	Database Management: Stores user and application data using MySQL.

🛠️ Technologies Used

Frontend
•	HTML
•	CSS
•	JavaScript

Backend
•	Node.js
•	Express.js
•	REST API

Database
•	MySQL

AI Integration
•	Ollama
•	Google Gemini API


📂 Project Structure

StudySync/
│
├── frontend/
│   ├── html/
│   ├── css/
│   ├── js/
│   └── assets/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── database/
│
├── README.md
└── .gitignore

Note: Adjust the folder structure above to match your actual project.


⚙️ Installation and Setup

1. Clone the Repository
git clone https://github.com/YOUR-USERNAME/studySync.git

2. Open the Project
cd studySync

3. Install Backend Dependencies
cd server
npm install

4. Configure Environment Variables
Create a .env file inside the server folder and configure your database credentials, JWT secret, and AI provider settings.
Never upload your actual .env file or API keys to GitHub.

5. Start the Backend Server
Run the start command configured in your server's package.json.
The backend API uses:
http://localhost:5000

6. Run the Frontend
Open the frontend HTML entry page using a local development server or Live Server in VS Code.

7. Database Setup
•	Start MySQL.
•	Create the required database.
•	Import the project's SQL database file, if provided.
•	Configure the database connection in the backend.

🎯 Project Objective
The main objective of StudySync is to help students save time, improve learning efficiency, organize academic tasks, and maintain consistent study habits through Artificial Intelligence.

🚀 Future Enhancements

•	AI-powered flashcard generation.
•	Advanced student performance analytics.
•	Personalized study schedules.
•	Improved quiz and learning recommendations.

u👩‍💻 Developer
Developed as an academic project in Computer Engineering.

📄 License
This project is intended for educational and academic purposes.
