const connection = require("../config/db");

// Create category + subtasks
exports.createCategoryWithTasks = async (req, res) => {
  try {
    const { userId, uploadId, categoryName, subtasks } = req.body;

    if (!userId || !uploadId || !categoryName || !subtasks || !subtasks.length) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Step 1: Insert category
    const categorySql = `INSERT INTO task_categories (user_id, upload_id, category_name)
                         VALUES (?, ?, ?)`;
    connection.query(categorySql, [userId, uploadId, categoryName], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      const categoryId = result.insertId;

      // Step 2: Insert subtasks
      const placeholders = subtasks.map(() => "(?, ?)").join(",");
      const values = [];
      subtasks.forEach(t => values.push(categoryId, t));

      const tasksSql = `INSERT INTO tasks (category_id, task_text) VALUES ${placeholders}`;
      connection.query(tasksSql, values, (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });

        res.json({ message: "Category and subtasks saved successfully" });
      });
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getLatestCategoriesWithTasks = async (req, res) => {
  try {
    const userId = req.params.userId;

    const sql = `
      SELECT c.id AS category_id, c.category_name,
             t.id AS task_id, t.task_text, t.status
      FROM task_categories c
      LEFT JOIN tasks t ON t.category_id = c.id
      WHERE c.user_id = ?
      ORDER BY c.created_at DESC, t.created_at ASC
    `;

    connection.query(sql, [userId], (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      // Group tasks under categories
      const categories = {};
      results.forEach(row => {
        if (!categories[row.category_id]) {
          categories[row.category_id] = {
            category_id: row.category_id,
            category_name: row.category_name,
            subtasks: []
          };
        }
        if (row.task_id) categories[row.category_id].subtasks.push({
          id: row.task_id,
          task_text: row.task_text,
          status: row.status || 'pending' // default if null
        });
      });

      res.json(Object.values(categories));
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// PUT /api/tasks/:id/status
// Update status of a single task/subtask
exports.updateTaskStatus = (req, res) => {
  const taskId = req.params.id;
  const { status } = req.body;

  if (!['pending','in_progress','completed'].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const sql = `UPDATE tasks SET status=? WHERE id=?`;
  connection.query(sql, [status, taskId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Task status updated successfully" });
  });
};


// DELETE /api/tasks/:id
exports.deleteTask = (req, res) => {
  const { id } = req.params;
  const sql = `DELETE FROM tasks WHERE id=?`;
  connection.query(sql, [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Subtask deleted successfully" });
  });
};

// DELETE /api/task-categories/:id
exports.deleteCategory = (req, res) => {
  const { id } = req.params;
  const sql = `
    DELETE FROM tasks WHERE category_id=?;
    DELETE FROM task_categories WHERE id=?;
  `;
  connection.query(sql, [id, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Category and all subtasks deleted successfully" });
  });
};
