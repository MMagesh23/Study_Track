const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  revisionStatus: { type: String, enum: ['not-revised', 'revised-once', 'revised-multiple'], default: 'not-revised' },
  weakTopic: { type: Boolean, default: false },
  completionDate: { type: Date },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Topic', topicSchema);
