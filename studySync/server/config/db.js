const mysql = require("mysql2");
require("dotenv").config();

// Step 1: Connect without database
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true // ✅ allow multiple CREATE TABLE statements
});

connection.connect((err) => {
  if (err) throw err;
  console.log("✅ MySQL Connected (no DB)...");

  // Step 2: Create database if not exists
  connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``, (err) => {
    if (err) throw err;
    console.log(`✅ Database '${process.env.DB_NAME}' ready`);

    // Step 3: Switch to DB
    connection.changeUser({ database: process.env.DB_NAME }, (err) => {
      if (err) throw err;

      // Step 4: Create tables
      const createTables = `
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS uploads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    filename VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS task_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    upload_id INT,
    category_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(upload_id) REFERENCES uploads(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT,
    upload_id INT,
    task_text TEXT,
    due_date DATE,
    status ENUM('pending','in_progress', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES task_categories(id) ON DELETE CASCADE,
    FOREIGN KEY (upload_id) REFERENCES uploads(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    upload_id INT,
    question_text TEXT,
    options JSON,
    answer VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(upload_id) REFERENCES uploads(id)
  );
  CREATE TABLE IF NOT EXISTS user_profile (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  name VARCHAR(100),
  profile_pic TEXT,
  daily_streak INT DEFAULT 0,
  achievements JSON,
  pending_work JSON,
  statistics JSON,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


`;


      connection.query(createTables, (err) => {
        if (err) throw err;
        console.log("✅ Tables ready (created if not exists)");
      });
    });
  });
});

module.exports = connection;
