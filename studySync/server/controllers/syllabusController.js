const fs = require("fs");
const path = require("path");
const axios = require("axios");
const db = require("../config/db");

exports.uploadSyllabus = async (req, res) => {
  if (!req.files || !req.files.file) return res.status(400).send("No file uploaded");
  const file = req.files.file;
  const uploadPath = path.join(__dirname, "..", "uploads", file.name);
  await file.mv(uploadPath);

  const userId = req.body.userId; // frontend sends logged-in user id

  // Save upload record
  const [uploadResult] = await db.execute(
    "INSERT INTO uploads (user_id, filename) VALUES (?, ?)", 
    [userId, file.name]
  );
  const uploadId = uploadResult.insertId;

  // Call Gemini
  const formData = new FormData();
  formData.append("file", fs.createReadStream(uploadPath));
  
  const geminiRes = await axios.post(process.env.GEMINI_API_URL, formData, {
    headers: {
      ...formData.getHeaders(),
      "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`
    }
  });

  const { overview, tasks, questions } = geminiRes.data;

  // Store tasks
  for (const t of tasks) {
    await db.execute(
      "INSERT INTO tasks (user_id, upload_id, task_text) VALUES (?, ?, ?)",
      [userId, uploadId, t]
    );
  }

  // Store quiz
  for (const q of questions) {
    await db.execute(
      "INSERT INTO quizzes (user_id, upload_id, question_text, options, answer) VALUES (?, ?, ?, ?, ?)",
      [userId, uploadId, q.question, JSON.stringify(q.options), q.answer]
    );
  }

  res.json({ success: true, message: "Tasks and Quiz generated!", overview });
};
