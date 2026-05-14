const Session = require('../models/Session');
const User = require('../models/User');
const Subject = require('../models/Subject');

exports.getSessions = async (req, res, next) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) {
      const d = new Date(req.query.date);
      filter.sessionDate = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) };
    }
    const sessions = await Session.find(filter)
      .populate('subjectId', 'subjectName color')
      .populate('topicId', 'title')
      .sort('sessionDate');
    res.json({ success: true, sessions });
  } catch (err) { next(err); }
};

exports.createSession = async (req, res, next) => {
  try {
    const session = await Session.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ success: true, session });
  } catch (err) { next(err); }
};

exports.updateSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body, { new: true }
    );
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Update user total hours and subject completed hours if completed
    if (req.body.status === 'completed') {
      const hrs = session.duration / 60;
      await User.findByIdAndUpdate(req.user.id, { $inc: { totalStudyHours: hrs } });
      await Subject.findByIdAndUpdate(session.subjectId, { $inc: { completedHours: hrs } });
    }
    res.json({ success: true, session });
  } catch (err) { next(err); }
};

exports.deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ success: true, message: 'Session deleted' });
  } catch (err) { next(err); }
};
