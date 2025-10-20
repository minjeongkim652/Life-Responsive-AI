const Usage = require("../models/Usage");

// ✅ 컨트롤러 함수 (DB에서 데이터 조회)
const getUsageData = async (req, res) => {
  try {
    const { type, year, month, dong, ho } = req.query;
    if (!type || !year || !month) {
      return res.status(400).json({ message: "필수 파라미터(type, year, month)가 누락되었습니다." });
    }

    const startDate = new Date(`${year}-${String(month).padStart(2, "0")}-01T00:00:00Z`);
    const nextMonth = Number(month) === 12 ? 1 : Number(month) + 1;
    const nextYear = Number(month) === 12 ? Number(year) + 1 : Number(year);
    const endDate = new Date(`${nextYear}-${String(nextMonth).padStart(2, "0")}-01T00:00:00Z`);

    const query = {
      구분: type,
      검침연월: { $gte: startDate, $lt: endDate },
    };
    if (dong) query["동"] = Number(dong);
    if (ho) query["호"] = Number(ho);

    console.log("👉 실행 쿼리:", query);

    const usageData = await Usage.find(query).sort({ "동": 1, "호": 1 });

    if (usageData.length === 0) {
      return res.json({ message: "조회된 데이터가 없습니다.", data: [] });
    }

    // ✅ 일별 데이터 구조화
    const processedData = usageData.reduce((acc, item) => {
      const key = `${item.동}-${item.호}`;
      if (!acc[key]) {
        acc[key] = {
          주택명: item.주택명,
          동: item.동,
          호: item.호,
          dailyUsage: {},
        };
      }
      const day = item.일자 || new Date(item.검침연월).getDate();

      acc[key].dailyUsage[day] = item.사용량 || 0;
      return acc;
    }, {});

    res.json({ data: Object.values(processedData) });
  } catch (error) {
    console.error("❌ 사용량 조회 중 오류:", error);
    res.status(500).json({ message: "서버 오류 발생" });
  }
};

module.exports = { getUsageData };
