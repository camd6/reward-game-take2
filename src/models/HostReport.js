const mongoose = require('mongoose');

const { Schema } = mongoose;

const HostReportSchema = new Schema({
  reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reportedUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  evidenceUrl: { type: String, required: false },
  notes: { type: String, required: false, maxlength: 2000 },
  status: { type: String, enum: ['open', 'under_review', 'closed'], default: 'open' },
  createdAt: { type: Date, default: Date.now },
  resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  resolutionNotes: { type: String }
});

module.exports = mongoose.model('HostReport', HostReportSchema);
