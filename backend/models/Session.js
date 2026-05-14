const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  duration: { type: Number, required: true }, // in minutes
  sessionDate: { type: Date, required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'completed', 'missed'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
