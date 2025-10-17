const Usage = require('../models/Usage');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// AI 예측 결과 CSV 파일 경로
const RESULT_PATH = path.join(__dirname, '../../ai/data/results/today_summary.csv');

// 일일 데이터 시뮬레이션 함수 (기존 로직 유지)
exports.simulateDailyData = async (req, res) => {
    try {
        const households = await Usage.aggregate([
            { $group: { _id: { dong: "$동", ho: "$호", building: "$주택명" } } },
        ]);
        const today = new Date();
        const newRecords = [];
        for (const household of households) {
            const { dong, ho, building } = household._id;
            const generateRandomUsage = () => {
                const chance = Math.random();
                if (chance < 0.05) return Math.floor(Math.random() * 40) + 1;
                if (chance > 0.95) return Math.floor(Math.random() * 250) + 251;
                return Math.floor(Math.random() * 71) + 80;
            };
            newRecords.push({ 동: dong, 호: ho, 주택명: building, 구분: '전기', 사용량: generateRandomUsage(), 검침연월: today });
            newRecords.push({ 동: dong, 호: ho, 주택명: building, 구분: '수도', 사용량: generateRandomUsage(), 검침연월: today });
        }
        await Usage.insertMany(newRecords);
        res.status(200).send(`${households.length}세대에 대한 ${newRecords.length}개의 시뮬레이션 데이터가 오늘 날짜로 생성되었습니다.`);
    } catch (error) {
        res.status(500).json({ message: '시뮬레이션 데이터 생성 중 오류 발생', error: error.message });
    }
};

// 대시보드 통계 및 알림 데이터를 CSV에서 직접 생성하는 함수
exports.getDashboardStats = async (req, res) => {
    try {
        if (!fs.existsSync(RESULT_PATH)) {
            console.log('⚠️ 예측 결과 파일이 없습니다. 빈 데이터를 반환합니다.');
            const stats = { totalHouseholds: 0, warningCount: 0, dangerCount: 0 };
            return res.json({ stats, alerts: [] });
        }

        const results = [];
        fs.createReadStream(RESULT_PATH)
            .pipe(csv({ mapHeaders: ({ header }) => header.trim() }))
            .on('data', (data) => results.push(data))
            .on('end', () => {
                let warningCount = 0;
                let dangerCount = 0;
                const households = new Set();
                const alerts = [];

                results.forEach(row => {
                    if (!row['세대']) return;

                    const parts = row['세대'].split('_');
                    const dong = parts[0];
                    const ho = parts[1];
                    
                    const householdKey = `${dong}-${ho}`;
                    households.add(householdKey);

                    const status = row['상태'];
                    if (status && (status.includes('위험') || status.includes('경고'))) {
                        if (status.includes('위험')) dangerCount++;
                        if (status.includes('경고')) warningCount++;
                        
                        alerts.push({
                            tag: status.includes('위험') ? '위험' : '경고',
                            date: row['날짜'] || new Date().toLocaleDateString(),
                            building: '행복 아파트', // CSV에 주택명 정보가 없으므로 임시값 사용
                            dong: dong,
                            ho: ho,
                            info: `예측: ${row['예측값']}, 실제: ${row['실제값']}`
                        });
                    }
                });

                const stats = {
                    totalHouseholds: households.size,
                    warningCount,
                    dangerCount,
                };
                
                // 알림을 위험, 경고 순으로 정렬
                alerts.sort((a, b) => {
                    if (a.tag === '위험' && b.tag !== '위험') return -1;
                    if (a.tag !== '위험' && b.tag === '위험') return 1;
                    return 0;
                });

                res.json({ stats, alerts });
            });

    } catch (error) {
        console.error('❌ 대시보드 데이터 생성 중 오류:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
