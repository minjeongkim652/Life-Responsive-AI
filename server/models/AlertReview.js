const mongoose = require('mongoose');

const AlertReviewSchema = new mongoose.Schema({
  houseId: { type: String, required: true },
  predictionDate: { type: String, required: true },
  status: { type: String, enum: ['미확인', '연락 시도', '정상 확인', '오탐'], default: '미확인' },
  note: { type: String, trim: true, maxlength: 300, default: '' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

AlertReviewSchema.index({ houseId: 1, predictionDate: 1 }, { unique: true });
module.exports = mongoose.model('AlertReview', AlertReviewSchema);
