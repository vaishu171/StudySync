const express = require("express");
const router = express.Router();
const tasksController = require("../controllers/tasksController");

// ✅ Create a new category with tasks
router.post("/create-category", tasksController.createCategoryWithTasks);

// ✅ Get the latest categories + subtasks for a specific user
router.get("/latest/:userId", tasksController.getLatestCategoriesWithTasks);

// ✅ Update status of a single subtask
router.put("/:id/status", tasksController.updateTaskStatus);

// ✅ Delete a single subtask
router.delete("/:id", tasksController.deleteTask);

// ✅ Delete an entire category and all its subtasks
router.delete("/task-categories/:id", tasksController.deleteCategory);

module.exports = router;
