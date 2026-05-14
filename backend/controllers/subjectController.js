const Subject = require('../models/Subject');
const Topic = require('../models/Topic');

exports.getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ userId: req.user.id }).sort('-createdAt');
    res.json({ success: true, subjects });
  } catch (err) { next(err); }
};

exports.createSubject = async (req, res, next) => {
  try {
    const subject = await Subject.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ success: true, subject });
  } catch (err) { next(err); }
};

exports.updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body, { new: true, runValidators: true }
    );
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json({ success: true, subject });
  } catch (err) { next(err); }
};

exports.deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    await Topic.deleteMany({ subjectId: req.params.id });
    res.json({ success: true, message: 'Subject deleted' });
  } catch (err) { next(err); }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const totalTopics = await Topic.countDocuments({ subjectId: req.params.id });
    const completedTopics = await Topic.countDocuments({ subjectId: req.params.id, status: 'completed' });
    const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    const subject = await Subject.findByIdAndUpdate(req.params.id, { progress }, { new: true });
    res.json({ success: true, subject });
  } catch (err) { next(err); }
};
