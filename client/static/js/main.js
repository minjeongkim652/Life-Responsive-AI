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
