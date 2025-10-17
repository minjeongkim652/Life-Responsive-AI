// client/static/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Set today's date
    const today = new Date();
    const formattedDate = `${today.getFullYear()}년 ${String(today.getMonth() + 1).padStart(2, '0')}월 ${String(
        today.getDate()
    ).padStart(2, '0')}일`;
    document.getElementById('today-date').textContent = formattedDate;

    // 2. Fetch dashboard data from the backend
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        // ✅ 절대 경로로 변경
const response = await fetch('http://127.0.0.1:5002/api/dashboard/stats', { credentials: 'include' });

        if (!response.ok) {
            if (response.status === 401) {
                alert('로그인이 필요합니다.');
                window.location.href = 'login.html';
                return;
            }
            throw new Error('Failed to load dashboard data.');
        }

        const data = await response.json();

        // 3. Populate the dashboard with the fetched data
        populateStats(data.stats);
        populateAlertsTable(data.alerts);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function populateStats(stats) {
    document.getElementById('total-households').textContent = stats.totalHouseholds;
    document.getElementById('warning-count').textContent = stats.warningCount;
    document.getElementById('danger-count').textContent = stats.dangerCount;
}

function populateAlertsTable(alerts) {
    const tbody = document.getElementById('alerts-table-body');
    tbody.innerHTML = '';

    if (!alerts || alerts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">최근 알림이 없습니다.</td></tr>';
        return;
    }

    alerts.forEach((alert) => {
        const tr = document.createElement('tr');
        let tagClass = 'notice';
        if (alert.tag === '위험') tagClass = 'danger';
        if (alert.tag === '경고') tagClass = 'warning';

        // 데이터 속성 추가
        const dateParts = alert.date.split('.').map(s => s.trim());
        tr.dataset.year = dateParts[0];
        tr.dataset.month = dateParts[1];
        tr.dataset.dong = alert.dong;
        tr.dataset.ho = alert.ho;
        tr.dataset.building = alert.building;
        tr.style.cursor = 'pointer';

        tr.innerHTML = `
            <td><span class="tag ${tagClass}">${alert.tag}</span></td>
            <td>${alert.date}</td>
            <td>${alert.building}</td>
            <td>${alert.dong}</td>
            <td>${alert.ho}</td>
            <td>${alert.info}</td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Modal and Chart Logic ---
let usageChart = null;
const modal = document.getElementById('chart-modal');
const chartTitle = document.getElementById('chart-title');
const chartCanvas = document.getElementById('usage-chart');

// 테이블 행 클릭 시 모달/차트 표시
document.getElementById('alerts-table-body').addEventListener('click', async (e) => {
    const row = e.target.closest('tr');
    if (!row || !row.dataset.year) return;

    const { year, month, dong, ho, building } = row.dataset;
    const type = '전기'; // 기본값 '전기'

    try {
        const params = new URLSearchParams({ type, year, month, dong, ho });
        const response = await fetch(`/api/usage?${params.toString()}`, { credentials: 'include' });
        if (!response.ok) {
            throw new Error('Failed to fetch daily usage data.');
        }
        const result = await response.json();
        drawChartInModal(result.data, { year, month, dong, ho, building, type });
        modal.style.display = 'block';
    } catch (error) {
        console.error('Error fetching or drawing chart:', error);
        alert('차트 데이터를 불러오는 중 오류가 발생했습니다.');
    }
});

// 모달 닫기
modal.querySelector('.close-button').onclick = () => {
    modal.style.display = 'none';
};
window.onclick = (event) => {
    if (event.target == modal) {
        modal.style.display = 'none';
    }
};

// 모달 안에 차트 그리기
function drawChartInModal(data, info) {
    if (usageChart) {
        usageChart.destroy();
    }

    chartTitle.textContent = `${info.year}년 ${info.month}월 ${info.dong}동 ${info.ho}호 ${info.type} 일별 사용량`;

    const daysInMonth = new Date(info.year, info.month, 0).getDate();
    const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}일`);
    const chartData = new Array(daysInMonth).fill(null);

    if (data) {
        data.forEach(item => {
            const itemDate = new Date(item.검침연월).getDate();
            chartData[itemDate - 1] = item.사용량;
        });
    }

    usageChart = new Chart(chartCanvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: '일별 사용량',
                data: chartData,
                borderColor: '#5cb85c',
                backgroundColor: 'rgba(92, 184, 92, 0.1)',
                fill: true,
                tension: 0.1,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } }
        }
    });
}