const AlertReview = require('../models/AlertReview');
const ALLOWED_STATUSES = ['미확인', '연락 시도', '정상 확인', '오탐'];

exports.getReviews = async (req, res) => {
  try {
    const { date } = req.query;
    const query = date ? { predictionDate: date } : {};
    const reviews = await AlertReview.find(query).sort({ updatedAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: '알림 처리 이력을 불러오지 못했습니다.' });
  }
};

exports.saveReview = async (req, res) => {
  const { houseId, predictionDate, status, note = '' } = req.body;
  if (!houseId || !predictionDate || !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ message: '가구, 날짜, 처리 상태를 확인해주세요.' });
  }
  try {
    const review = await AlertReview.findOneAndUpdate(
      { houseId, predictionDate },
      { status, note, reviewedBy: req.user._id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    res.json({ message: '알림 처리 상태를 저장했습니다.', review });
  } catch (error) {
    res.status(500).json({ message: '알림 처리 상태를 저장하지 못했습니다.' });
  }
};
