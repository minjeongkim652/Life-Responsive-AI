const { getDB } = require('../db/database');

const detectAnomaly = async (req, res) => {
    console.log("📌 /api/abnormal 진입:", req.query);
    res.json({ test: true, query: req.query }); // 임시 응답
    try {
        const db = getDB();
        const { dong, type } = req.query;

        // ✅ 실제 데이터 (CSV 기반: 임시 제외)
        const realData = await db.collection('usage_data').find({
            동: Number(dong),
            구분: type,
            임대구분: { $ne: "임시" }
        }).toArray();

        // ✅ 임시 데이터 (실시간)
        const mockData = await db.collection('usage_data').find({
            동: Number(dong),
            구분: type,
            임대구분: "임시"
        }).toArray();

        if (realData.length === 0 || mockData.length === 0) {
            return res.json({ message: "데이터 부족", data: [] });
        }

        // ✅ 호수별 실제데이터 평균 계산
        const grouped = {};
        realData.forEach(d => {
            if (!grouped[d.호]) grouped[d.호] = [];
            grouped[d.호].push(d.사용량);
        });

        const avgMap = {};
        Object.keys(grouped).forEach(ho => {
            avgMap[ho] = grouped[ho].reduce((a, b) => a + b, 0) / grouped[ho].length;
        });

        // ✅ 임시데이터 vs 평균 비교
        const results = mockData.map(m => {
            const avg = avgMap[m.호] || 0;
            let status = "✅ 정상";
            if (m.사용량 > avg * 1.3) status = "🚨 위험";
            else if (m.사용량 < avg * 0.7) status = "⚠ 경고";

            return {
                동: m.동,
                호: m.호,
                평균: avg.toFixed(2),
                현재값: m.사용량,
                상태: status
            };
        });

        res.json({ data: results });

    } catch (error) {
        console.error("Error detecting anomaly:", error);
        res.status(500).json({ message: "Error detecting anomaly" });
    }
};

module.exports = { detectAnomaly };
