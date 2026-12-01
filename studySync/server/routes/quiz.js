// routes/quiz.js (Full file with necessary changes)
const express = require("express");
const router = express.Router();
const quizController = require("../controllers/quizController");

router.post("/create", quizController.createQuiz);
router.get("/latest/:userId", quizController.getLatestQuiz);
// UPDATED ROUTE: Now requires both uploadId and userId
router.get("/upload/:uploadId/:userId", quizController.getQuizByUploadIdAndUserId); 
router.get("/categories/:userId", quizController.getQuizCategoriesByUserId);

module.exports = router;