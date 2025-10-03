document.addEventListener('DOMContentLoaded', () => {
    // 로그인 여부 확인
    fetch('/api/auth/status')
        .then((res) => res.json())
        .then((data) => {
            if (!data.loggedIn) {
                alert('로그인이 필요한 서비스입니다.');
                window.location.href = '/login.html';
            }
        });

    const form = document.getElementById('usage-filter-form');
    const yearSelect = document.getElementById('year-select');
    const monthSelect = document.getElementById('month-select');
    const dongSelect = document.getElementById('dong-select');
    const hoSelect = document.getElementById('ho-select');
    const resultsContainer = document.getElementById('usage-results-container');

    // 연도/월 옵션 채우기
    const currentYear = new Date().getFullYear();
    for (let i = currentYear; i >= currentYear - 5; i--) {
        yearSelect.add(new Option(i, i));
    }
    for (let i = 1; i <= 12; i++) {
        monthSelect.add(new Option(String(i).padStart(2, '0'), i));
    }

    // ✅ 기본값: 오늘 날짜 기준
    const today = new Date();
    yearSelect.value = today.getFullYear();
    monthSelect.value = today.getMonth() + 1;

    // ✅ 구분 기본값: 전기
    document.getElementById('type-electric').checked = true;

    // 동/호 옵션 (예시: 101동, 101~115호)
    function populateDongAndHo() {
        dongSelect.innerHTML = '';
        hoSelect.innerHTML = '';

        dongSelect.add(new Option('101', '101'));

        hoSelect.add(new Option('전체', '')); // 전체 선택시 조건 없음
        for (let i = 1; i <= 15; i++) {
            for (let j = 1; j <= 2; j++) {
                const hoValue = i * 100 + j;
                hoSelect.add(new Option(hoValue, hoValue));
            }
        }
    }
    populateDongAndHo();

    // 폼 제출 시 조회
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        resultsContainer.innerHTML = '<p>데이터를 조회하는 중...</p>';

        const formData = new FormData(form);
        const params = new URLSearchParams(formData);

        try {
            const response = await fetch(`/api/usage?${params.toString()}`);
            if (!response.ok) {
                const errorResult = await response.json();
                throw new Error(errorResult.message || 'Failed to fetch usage data');
            }
            const result = await response.json();
            renderUsageData(result.data);
        } catch (error) {
            console.error('Error fetching usage data:', error);
            resultsContainer.innerHTML = `<p style="color: red;">오류: ${error.message}</p>`;
        }
    });

    // 데이터 테이블 렌더링
    const renderUsageData = (data) => {
        if (!data || data.length === 0) {
            resultsContainer.innerHTML = '<p>선택한 조건에 해당하는 데이터가 없습니다.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'usage-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>검침일</th>
                    <th>주택명</th>
                    <th>동</th>
                    <th>호</th>
                    <th>사용량</th>
                </tr>
            </thead>
        `;

        const tbody = document.createElement('tbody');
        data.forEach((item) => {
            const row = document.createElement('tr');
            row.dataset.dong = item.동;
            row.dataset.ho = item.호;
            row.innerHTML = `
                <td>${new Date(item.검침연월).toISOString().split('T')[0]}</td>
                <td>${item.주택명}</td>
                <td>${item.동}</td>
                <td>${item.호}</td>
                <td>${item.사용량}</td>
            `;
            tbody.appendChild(row);
        });
        table.appendChild(tbody);

        resultsContainer.innerHTML = '';
        resultsContainer.appendChild(table);
    };

    // 초기 데이터 로드 (자동 조회)
    form.requestSubmit();
});
