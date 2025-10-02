const { getDB } = require('../db/database');

const getUsageData = async (req, res) => {
    const { type, year, month, dong, ho } = req.query;

    if (!type || !year || !month) {
        return res.status(400).json({ message: 'Type, year, and month are required parameters.' });
    }

    // 월 범위 계산 (예: 2025-06-01 ~ 2025-07-01)
    const startDate = new Date(`${year}-${String(month).padStart(2, '0')}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    // 기본 쿼리
    const query = {
        구분: type, // 전기 or 수도
        검침연월: { $gte: startDate, $lt: endDate }
    };

    // 동/호 조건
    if (dong && dong.trim() !== "") {
        query['동'] = Number(dong);  // DB에 숫자 → Number 변환 유지
    }
    if (ho && ho.trim() !== "") {
        query['호'] = Number(ho);
    }

    console.log("👉 실행 쿼리:", query);

    try {
        const db = getDB();
        const usageData = await db.collection('usage_data')
            .find(query)
            .sort({ 주택명: 1, 동: 1, 호: 1, 검침연월: 1 })
            .toArray();

        if (usageData.length === 0) {
            return res.json({ message: 'No data found for the selected criteria.', data: [] });
        }

        res.json({ data: usageData });

    } catch (error) {
        console.error("Error fetching usage data:", error);
        res.status(500).json({ message: "Error fetching usage data" });
    }
};

module.exports = { getUsageData };
