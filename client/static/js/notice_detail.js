// client/static/js/notice_detail.js

const NOTICE_API_URL = 'http://127.0.0.1:5002/api/notices';

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const noticeId = params.get('id');

    if (!noticeId) {
        document.querySelector('.notice-detail-container').innerHTML = '<h1>잘못된 접근입니다.</h1><p>게시글 ID가 필요합니다.</p>';
        return;
    }

    try {
        const response = await fetch(`${NOTICE_API_URL}/${noticeId}`, { credentials: 'include' });
        if (!response.ok) {
            if(response.status === 401) {
                alert('로그인이 필요한 서비스입니다.');
                window.location.href = 'login.html';
                return;
            }
            throw new Error('게시글을 찾을 수 없습니다.');
        }
        const notice = await response.json();

        document.getElementById('notice-title').textContent = notice.title;
        document.getElementById('notice-author').textContent = `작성자: ${notice.author}`;
        document.getElementById('notice-date').textContent = `작성일: ${new Date(notice.date).toISOString().split('T')[0]}`;
        
        // Flask의 nl2br 필터와 동일한 효과를 위해 \n을 <br>로 변경
        const contentWithBreaks = notice.content.replace(/\n/g, '<br>');
        document.getElementById('notice-content').innerHTML = contentWithBreaks;

    } catch (error) {
        document.querySelector('.notice-detail-container').innerHTML = `<h1>오류</h1><p>${error.message}</p>`;
    }
});
