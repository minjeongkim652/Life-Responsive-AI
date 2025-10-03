// server/controllers/dashboardController.js

// In a real application, you would fetch this data from the database.
// For example, counting contacts with status '위험' or '경고'.

exports.getDashboardStats = async (req, res) => {
    try {
        // Mock data that matches the old template
        const stats = {
            totalHouseholds: 221,
            warningCount: 6,
            dangerCount: 2
        };

        const alerts = [
            {
                tag: '위험',
                date: '2025. 09. 11',
                building: '오소리아파트',
                dong: '101동',
                ho: '101호',
                info: '수도 반응 없음'
            },
            {
                tag: '경고',
                date: '2025. 09. 11',
                building: '오소리아파트',
                dong: '102동',
                ho: '203호',
                info: '가스 누출 의심'
            },
            {
                tag: '주의',
                date: '2025. 09. 10',
                building: '오소리아파트',
                dong: '103동',
                ho: '505호',
                info: '장기 외출'
            }
        ];

        res.json({
            stats,
            alerts
        });

    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
