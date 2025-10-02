document.addEventListener('DOMContentLoaded', () => {
    const noticeTableBody = document.getElementById('notice-table-body');
    const paginationContainer = document.getElementById('pagination-container');
    const noticeCount = document.querySelector('.notice-count');
    const searchForm = document.getElementById('search-form');

    const renderTable = (notices) => {
        noticeTableBody.innerHTML = '';
        if (!notices || notices.length === 0) {
            noticeTableBody.innerHTML = '<tr><td colspan="4">공지사항이 없습니다.</td></tr>';
            return;
        }
        notices.forEach(notice => {
            const row = `
                <tr>
                  <td>${notice.id}</td>
                  <td class="notice-title"><a href="/notice_detail.html?id=${notice.id}">${notice.title}</a></td>
                  <td>${notice.author}</td>
                  <td>${notice.date}</td>
                </tr>
            `;
            noticeTableBody.innerHTML += row;
        });
    };

    const renderPagination = (totalPages, currentPage, searchParams) => {
        paginationContainer.innerHTML = '';
        if (totalPages <= 1) return;

        const block_size = 10;
        const start_page = Math.floor((currentPage - 1) / block_size) * block_size + 1;
        let end_page = start_page + block_size - 1;
        if (end_page > totalPages) { end_page = totalPages; }

        let paginationHTML = '';

        if (currentPage > 1) {
            paginationHTML += `<a href="/notice.html?page=1&${searchParams}" class="page-link page-ff">&laquo;</a>`;
        } else {
            paginationHTML += `<span class="page-link disabled page-ff">&laquo;</span>`;
        }

        if (start_page > 1) {
            paginationHTML += `<a href="/notice.html?page=${start_page - 1}&${searchParams}" class="page-link page-ff">&lt;</a>`;
        } else {
            paginationHTML += `<span class="page-link disabled page-ff">&lt;</span>`;
        }

        for (let p = start_page; p <= end_page; p++) {
            if (p === currentPage) {
                paginationHTML += `<a href="#" class="page-link active">${p}</a>`;
            } else {
                paginationHTML += `<a href="/notice.html?page=${p}&${searchParams}" class="page-link">${p}</a>`;
            }
        }

        if (end_page < totalPages) {
            paginationHTML += `<a href="/notice.html?page=${end_page + 1}&${searchParams}" class="page-link page-ff">&gt;</a>`;
        } else {
            paginationHTML += `<span class="page-link disabled page-ff">&gt;</span>`;
        }

        if (currentPage < totalPages) {
            paginationHTML += `<a href="/notice.html?page=${totalPages}&${searchParams}" class="page-link page-ff">&raquo;</a>`;
        } else {
            paginationHTML += `<span class="page-link disabled page-ff">&raquo;</span>`;
        }
        
        paginationContainer.innerHTML = paginationHTML;
    };

    const loadNotices = async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const page = parseInt(urlParams.get('page') || '1', 10);
        const search_type = urlParams.get('search_type') || 'all';
        const search_query = urlParams.get('search_query') || '';

        searchForm.search_type.value = search_type;
        searchForm.search_query.value = search_query;

        try {
            const response = await fetch(`/api/notices?page=${page}&search_type=${search_type}&search_query=${search_query}`);
            if (!response.ok) throw new Error('Failed to fetch notices');
            
            const data = await response.json();
            
            noticeCount.textContent = `전체 ${data.total_items}건`;
            renderTable(data.notices);
            
            const searchParams = new URLSearchParams({ search_type, search_query }).toString();
            renderPagination(data.total_pages, data.current_page, searchParams);

        } catch (error) {
            console.error('Error loading notices:', error);
            noticeTableBody.innerHTML = '<tr><td colspan="4">공지사항을 불러오는 중 오류가 발생했습니다.</td></tr>';
        }
    };

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(searchForm);
        const params = new URLSearchParams(formData);
        window.location.href = `/notice.html?${params.toString()}`;
    });

    loadNotices();
});
