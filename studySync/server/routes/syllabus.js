const express = require("express");
const router = express.Router();
const { uploadSyllabus } = require("../controllers/syllabusController");

router.post("/upload", uploadSyllabus);

module.exports = router;
