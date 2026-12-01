const connection = require("../config/db");

exports.uploadFiles = (req, res) => {
  try {
    const { userId, filename } = req.body;

    if (!filename) return res.status(400).json({ error: "No file name provided" });

    const sql = "INSERT INTO uploads (user_id, filename) VALUES (?, ?)";

    connection.query(sql, [userId, filename], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      return res.json({
        message: "File name saved successfully",
        uploadId: result.insertId
      });
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
