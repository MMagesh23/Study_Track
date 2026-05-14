const Session = require('../models/Session');
const Subject = require('../models/Subject');
const Goal = require('../models/Goal');

exports.getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - 6); startOfWeek.setHours(0,0,0,0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Weekly daily breakdown
    const weekSessions = await Session.find({
      userId, status: 'completed',
      sessionDate: { $gte: startOfWeek }
    });

    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(now.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyMap[key] = 0;
    }
    weekSessions.forEach(s => {
      const key = new Date(s.sessionDate).toISOString().split('T')[0];
      if (dailyMap[key] !== undefined) dailyMap[key] += s.duration / 60;
    });
    const weeklyData = Object.entries(dailyMap).map(([date, hours]) => ({
      date, hours: parseFloat(hours.toFixed(2))
    }));

    // Monthly breakdown
    const monthSessions = await Session.find({
      userId, status: 'completed', sessionDate: { $gte: startOfMonth }
    });
    const monthMap = {};
    monthSessions.forEach(s => {
      const day = new Date(s.sessionDate).getDate();
      monthMap[day] = (monthMap[day] || 0) + s.duration / 60;
    });
    const monthlyData = Object.entries(monthMap).map(([day, hours]) => ({
      day: parseInt(day), hours: parseFloat(hours.toFixed(2))
    }));

    // Subject breakdown
    const subjects = await Subject.find({ userId });
    const subjectData = subjects.map(s => ({
      name: s.subjectName, progress: s.progress,
      completedHours: s.completedHours, color: s.color
    }));

    // Summary stats
    const totalCompleted = await Session.countDocuments({ userId, status: 'completed' });
    const totalMissed = await Session.countDocuments({ userId, status: 'missed' });
    const activeGoals = await Goal.countDocuments({ userId, completed: false });

    res.json({
      success: true,
      weeklyData, monthlyData, subjectData,
      stats: { totalCompleted, totalMissed, activeGoals }
    });
  } catch (err) { next(err); }
};
