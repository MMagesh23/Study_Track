const Topic = require('../models/Topic');
const Subject = require('../models/Subject');

const recalcProgress = async (subjectId) => {
  const total = await Topic.countDocuments({ subjectId });
  const done = await Topic.countDocuments({ subjectId, status: 'completed' });
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  await Subject.findByIdAndUpdate(subjectId, { progress });
};

exports.getTopics = async (req, res, next) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;
    const topics = await Topic.find(filter).populate('subjectId', 'subjectName color');
    res.json({ success: true, topics });
  } catch (err) { next(err); }
};

exports.createTopic = async (req, res, next) => {
  try {
    const topic = await Topic.create({ ...req.body, userId: req.user.id });
    await recalcProgress(topic.subjectId);
    res.status(201).json({ success: true, topic });
  } catch (err) { next(err); }
};

exports.updateTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { ...req.body, ...(req.body.status === 'completed' ? { completionDate: new Date() } : {}) },
      { new: true }
    );
    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    await recalcProgress(topic.subjectId);
    res.json({ success: true, topic });
  } catch (err) { next(err); }
};

exports.deleteTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    await recalcProgress(topic.subjectId);
    res.json({ success: true, message: 'Topic deleted' });
  } catch (err) { next(err); }
};
