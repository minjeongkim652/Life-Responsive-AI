document.addEventListener('DOMContentLoaded', async () => {
    // ✅ 로그인 여부 확인 (API 절대경로 + 예외 처리 포함)
    try {
        const res = await fetch('http://127.0.0.1:5002/api/auth/status', {
            credentials: 'include'
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data.loggedIn) {
            alert('로그인이 필요한 서비스입니다.');
            window.location.href = '/login.html';
            return;
        }
    } catch (err) {
        console.warn('⚠️ 로그인 상태 확인 실패:', err);
        // 로그인 확인 실패시에도 사용량 조회는 가능하도록 함
    }

    const form = document.getElementById('usage-filter-form');
    const yearSelect = document.getElementById('year-select');
    const monthSelect = document.getElementById('month-select');
    const dongSelect = document.getElementById('dong-select');
    const hoSelect = document.getElementById('ho-select');
    const resultsContainer = document.getElementById('usage-results-container');
    const modal = document.getElementById('chart-modal');
    let usageChart = null;
    let currentData = [];

    // ✅ 연도 / 월 옵션 채우기
    const currentYear = new Date().getFullYear();
    for (let i = currentYear; i >= currentYear - 5; i--) yearSelect.add(new Option(i, i));
    for (let i = 1; i <= 12; i++) monthSelect.add(new Option(String(i).padStart(2, '0'), i));
    const today = new Date();
    yearSelect.value = today.getFullYear();
    monthSelect.value = today.getMonth() + 1;

    // ✅ 기본값: 전기
    document.getElementById('type-electric').checked = true;

    // ✅ 동/호 옵션 설정
    function populateDongAndHo() {
        dongSelect.innerHTML = '';
        hoSelect.innerHTML = '';
        dongSelect.add(new Option('101', '101'));
        hoSelect.add(new Option('전체', ''));
        for (let i = 1; i <= 15; i++) {
            for (let j = 1; j <= 2; j++) {
                const hoValue = i * 100 + j;
                hoSelect.add(new Option(hoValue, hoValue));
            }
        }
    }
    populateDongAndHo();

    // ✅ 테마 변경 (전기 / 수도 색상용)
    const usageContainer = document.querySelector('.usage-container');
    const typeRadios = document.querySelectorAll('input[name="type"]');
    function applyTheme(type) {
        if (type === '전기') usageContainer.classList.add('electric-theme');
        else usageContainer.classList.remove('electric-theme');
    }
    typeRadios.forEach(radio => {
        radio.addEventListener('change', e => applyTheme(e.target.value));
    });
    applyTheme(document.querySelector('input[name="type"]:checked').value);

    // ✅ 폼 제출 (데이터 조회)
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        resultsContainer.innerHTML = '<p>데이터를 조회하는 중...</p>';

        const formData = new FormData(form);
        const params = new URLSearchParams(formData);
        const selectedType = document.querySelector('input[name="type"]:checked').value;
        params.set('type', selectedType);

        try {
            const response = await fetch(`http://127.0.0.1:5002/api/usage?${params.toString()}`, {
                credentials: 'include'
            });
            if (!response.ok) {
                const errorResult = await response.json().catch(() => ({}));
                throw new Error(errorResult.message || `HTTP ${response.status}`);
            }
            const result = await response.json();
            renderUsageData(result.data);
        } catch (error) {
            console.error('❌ Error fetching usage data:', error);
            resultsContainer.innerHTML = `<p style="color: red;">데이터 조회 실패: ${error.message}</p>`;
        }
    });

    // ✅ 테이블 렌더링
    const renderUsageData = (data) => {
        currentData = data;
        if (!data || data.length === 0) {
            resultsContainer.innerHTML = '<p>선택한 조건에 해당하는 데이터가 없습니다.</p>';
            return;
        }

        const year = parseInt(yearSelect.value, 10);
        const month = parseInt(monthSelect.value, 10);
        const daysInMonth = new Date(year, month, 0).getDate();

        const table = document.createElement('table');
        table.className = 'usage-table';
        let headerHtml = '<thead><tr><th>검침일자</th><th>주택명</th><th>동</th><th>호</th>';
        for (let day = 1; day <= daysInMonth; day++) headerHtml += `<th>${day}일</th>`;
        headerHtml += '</tr></thead>';
        table.innerHTML = headerHtml;

        const tbody = document.createElement('tbody');
        data.forEach((item, index) => {
            const formattedDate = `${year}.${String(month).padStart(2, '0')}`;
            let rowHtml = `<td>${formattedDate}</td><td>${item.주택명}</td><td>${item.동}</td><td>${item.호}</td>`;
            for (let day = 1; day <= daysInMonth; day++) {
                const usage = item.dailyUsage?.[day] ?? '-';
                rowHtml += `<td>${usage}</td>`;
            }
            const row = document.createElement('tr');
            row.innerHTML = rowHtml;
            row.dataset.index = index;
            tbody.appendChild(row);
        });
        table.appendChild(tbody);

        resultsContainer.innerHTML = '';
        const tableContainer = document.createElement('div');
        tableContainer.className = 'table-scroll-container';
        tableContainer.appendChild(table);
        resultsContainer.appendChild(tableContainer);
    };

    // ✅ 자동 첫 조회 실행
    form.requestSubmit();

    // ✅ 모달 및 차트 로직
    function drawChartInModal(item, info) {
        if (usageChart) {
            usageChart.destroy();
        }

        const chartTitle = document.getElementById('chart-title');
        const chartCanvas = document.getElementById('usage-chart');

        chartTitle.textContent = `${info.year}년 ${info.month}월 ${item.동}동 ${item.호}호 ${info.type} 일별 사용량`;

        const daysInMonth = new Date(info.year, info.month, 0).getDate();
        const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}일`);
        
        const chartData = new Array(daysInMonth).fill(null);
        if (item.dailyUsage) {
            for (const day in item.dailyUsage) {
                chartData[day - 1] = item.dailyUsage[day];
            }
        }

        usageChart = new Chart(chartCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: '일별 사용량',
                    data: chartData,
                    borderColor: info.type === '전기' ? '#ffc107' : '#7190c9',
                    backgroundColor: info.type === '전기' ? 'rgba(255, 193, 7, 0.1)' : 'rgba(113, 144, 201, 0.1)',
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

    resultsContainer.addEventListener('dblclick', (e) => {
        const row = e.target.closest('tr');
        if (!row || row.dataset.index === undefined) return;

        const index = parseInt(row.dataset.index, 10);
        const itemData = currentData[index];
        
        const year = yearSelect.value;
        const month = monthSelect.value;
        const type = document.querySelector('input[name="type"]:checked').value;

        drawChartInModal(itemData, { year, month, type });
        modal.style.display = 'block';
    });

    const closeButton = modal.querySelector('.close-button');
    closeButton.onclick = () => {
        modal.style.display = 'none';
    };
    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };
});
