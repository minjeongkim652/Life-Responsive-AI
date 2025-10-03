const mongoose = require('mongoose');

const usageSchema = new mongoose.Schema({
    구분: String,
    주택명: String,
    동: Number,
    호: Number,
    검침연월: Date,
    사용량: Number,
    // Add other fields from your CSV/collection here
}, { collection: 'usage_data' });

module.exports = mongoose.model('Usage', usageSchema);