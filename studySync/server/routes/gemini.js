// routes/gemini.js
const express = require("express");
const router = express.Router();
const geminiController = require("../controllers/geminiController");

router.post("/generate", geminiController.generateTasksAndQuiz);

module.exports = router;
