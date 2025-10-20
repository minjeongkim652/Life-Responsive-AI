const mongoose = require("mongoose");

const usageSchema = new mongoose.Schema({
  검침연월: { type: Date, required: true },
  임대구분: { type: String },
  주택명: { type: String },
  동: { type: Number },
  호: { type: Number },
  구분: { type: String },
  일자: { type: Number },
  사용량: { type: Number },
});

// 세 번째 인자 'usage_data'는 실제 컬렉션 이름
module.exports = mongoose.model("usage_data", usageSchema, "usage_data");
