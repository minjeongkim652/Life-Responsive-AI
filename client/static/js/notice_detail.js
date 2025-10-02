document.addEventListener('DOMContentLoaded', async () => {
    const noticeTitle = document.getElementById('notice-title');
    const noticeAuthor = document.getElementById('notice-author');
    const noticeDate = document.getElementById('notice-date');
    const noticeContent = document.getElementById('notice-content');

    const urlParams = new URLSearchParams(window.location.search);
    const noticeId = urlParams.get('id');

    if (!noticeId) {
        noticeContent.innerHTML = '<p>공지사항 ID가 지정되지 않았습니다.</p>';
        return;
    }

    try {
        const response = await fetch(`/api/notices/${noticeId}`);
        if (!response.ok) {
            throw new Error('공지사항을 불러오는 데 실패했습니다.');
        }
        const notice = await response.json();

        document.title = `${notice.title} - 생활안심알리미`;
        noticeTitle.textContent = notice.title;
        noticeAuthor.textContent = `작성자: ${notice.author}`;
        noticeDate.textContent = `작성일: ${notice.date}`;
        noticeContent.innerHTML = notice.content.replace(/\n/g, '<br>');

    } catch (error) {
        console.error('Error fetching notice:', error);
        noticeContent.innerHTML = `<p>${error.message}</p>`;
    }
});
