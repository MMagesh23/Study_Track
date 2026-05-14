const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  deadline: { type: Date, required: true },
  targetHours: { type: Number, required: true },
  completedHours: { type: Number, default: 0 },
  progress: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  category: { type: String, default: 'general' }
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);
