// client/static/js/notice.js

const NOTICE_API_URL = 'http://127.0.0.1:5002/api/notices';

document.addEventListener('DOMContentLoaded', () => {
    loadNotices();

    const searchForm = document.getElementById('search-form');
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(searchForm);
        const params = new URLSearchParams(formData);
        // 페이지를 새로고침하며 쿼리 파라미터를 변경
        window.location.search = params.toString();
    });
});

async function loadNotices() {
    const params = new URLSearchParams(window.location.search);
    // The credentials header is needed to send session cookies
    const response = await fetch(`${NOTICE_API_URL}?${params.toString()}`, { credentials: 'include' });
    const data = await response.json();

    if (response.ok) {
        renderNotices(data.notices, data.total, data.current_page);
        renderPagination(data.current_page, data.total_pages, params);
        updateControls(data.total, params);
    } else {
        // Handle error, e.g., if not authorized
        alert(data.message || '공지사항을 불러오는 데 실패했습니다.');
        if(response.status === 401) {
            window.location.href = 'login.html';
        }
    }
}

function renderNotices(notices, total, currentPage) {
    const tbody = document.querySelector('.notice-table tbody');
    tbody.innerHTML = ''; // 기존 내용 삭제
    if (notices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">공지사항이 없습니다.</td></tr>';
        return;
    }
    const itemsPerPage = 10; // From controller
    notices.forEach((notice, index) => {
        const tr = document.createElement('tr');
        tr.dataset.id = notice.id; // 행에 데이터 ID 추가
        tr.classList.add('clickable-row'); // 클릭 가능한 행 스타일을 위한 클래스 추가

        const noticeNumber = total - ((currentPage - 1) * itemsPerPage + index);

        // Format date to YYYY-MM-DD
        const formattedDate = new Date(notice.date).toISOString().split('T')[0];
        tr.innerHTML = `
            <td>${noticeNumber}</td>
            <td class="notice-title">${notice.title}</td>
            <td>${notice.author}</td>
            <td>${formattedDate}</td>
        `;
        tbody.appendChild(tr);
    });

    // 테이블 바디에 이벤트 리스너 추가 (이벤트 위임)
    tbody.addEventListener('click', (event) => {
        const row = event.target.closest('tr');
        if (row && row.dataset.id) {
            window.location.href = `notice_detail.html?id=${row.dataset.id}`;
        }
    });
}

function renderPagination(currentPage, totalPages, params) {
    const paginationContainer = document.querySelector('.pagination');
    paginationContainer.innerHTML = '';
    if (totalPages <= 0) return;

    const block_size = 10;
    const start_page = Math.floor((currentPage - 1) / block_size) * block_size + 1;
    let end_page = start_page + block_size - 1;
    if (end_page > totalPages) end_page = totalPages;

    // First & Prev
    if (currentPage > 1) {
        paginationContainer.innerHTML += `<a href="?${updateQuery(params, 'page', 1)}" class="page-link page-ff">&laquo;</a>`;
    }
    if (start_page > 1) {
        paginationContainer.innerHTML += `<a href="?${updateQuery(params, 'page', start_page - 1)}" class="page-link page-ff">&lt;</a>`;
    }

    // Page numbers
    for (let i = start_page; i <= end_page; i++) {
        if (i === currentPage) {
            paginationContainer.innerHTML += `<a href="#" class="page-link active">${i}</a>`;
        } else {
            paginationContainer.innerHTML += `<a href="?${updateQuery(params, 'page', i)}" class="page-link">${i}</a>`;
        }
    }

    // Next & Last
    if (end_page < totalPages) {
        paginationContainer.innerHTML += `<a href="?${updateQuery(params, 'page', end_page + 1)}" class="page-link page-ff">&gt;</a>`;
    }
    if (currentPage < totalPages) {
        paginationContainer.innerHTML += `<a href="?${updateQuery(params, 'page', totalPages)}" class="page-link page-ff">&raquo;</a>`;
    }
}

function updateQuery(params, key, value) {
    const newParams = new URLSearchParams(params);
    newParams.set(key, value);
    return newParams.toString();
}

function updateControls(total, params) {
    document.querySelector('.notice-count').textContent = `전체 ${total}건`;
    document.querySelector('select[name="search_type"]').value = params.get('search_type') || 'all';
    document.querySelector('input[name="search_query"]').value = params.get('search_query') || '';
}
