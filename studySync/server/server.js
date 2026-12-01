require("dotenv").config();
const express = require("express");
const fileUpload = require("express-fileupload");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());
app.use(fileUpload());
app.use('/uploads', express.static('uploads'));

// Routes
const uploadsRoutes = require("./routes/uploads");
const geminiRoutes = require("./routes/gemini");
const chatRoutes = require("./routes/chat");

app.use("/api/uploads", uploadsRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/syllabus", require("./routes/syllabus"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/quiz", require("./routes/quiz"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
