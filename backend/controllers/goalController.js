const Goal = require('../models/Goal');

exports.getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user.id }).sort('-createdAt');
    res.json({ success: true, goals });
  } catch (err) { next(err); }
};

exports.createGoal = async (req, res, next) => {
  try {
    const goal = await Goal.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ success: true, goal });
  } catch (err) { next(err); }
};

exports.updateGoal = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.completedHours !== undefined && updates.targetHours !== undefined) {
      updates.progress = Math.min(100, Math.round((updates.completedHours / updates.targetHours) * 100));
      updates.completed = updates.progress >= 100;
    }
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id }, updates, { new: true }
    );
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ success: true, goal });
  } catch (err) { next(err); }
};

exports.deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ success: true, message: 'Goal deleted' });
  } catch (err) { next(err); }
};
