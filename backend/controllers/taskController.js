const Task = require("../models/Task");

exports.list = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.completed === "true") filter.isCompleted = true;
    if (req.query.completed === "false") filter.isCompleted = false;
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { title, description = "", dueDate = null } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ success: false, message: "Task title is required." });
    const task = await Task.create({ user: req.user._id, title: title.trim(), description, dueDate: dueDate || null });
    res.status(201).json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const allowed = {};
    ["title", "description", "dueDate", "isCompleted"].forEach(key => {
      if (req.body[key] !== undefined) allowed[key] = req.body[key];
    });
    if (allowed.title !== undefined && !String(allowed.title).trim()) return res.status(400).json({ success: false, message: "Task title cannot be empty." });
    if (allowed.title !== undefined) allowed.title = String(allowed.title).trim();
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, allowed, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, message: "Task deleted successfully." });
  } catch (error) { next(error); }
};
