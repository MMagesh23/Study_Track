const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectName: { type: String, required: true, trim: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  color: { type: String, default: '#6366f1' },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  estimatedHours: { type: Number, default: 0 },
  completedHours: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
