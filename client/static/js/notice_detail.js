const NOTICE_API_URL = 'http://127.0.0.1:5002/api/notices';

document.addEventListener('DOMContentLoaded', () => {
    const noticeId = new URLSearchParams(window.location.search).get('id');
    if (!noticeId) {
        alert('게시글 ID가 없습니다.');
        window.location.href = 'notice.html';
        return;
    }

    loadNoticeDetail(noticeId);
    setupDeleteButton(noticeId);
});

async function loadNoticeDetail(id) {
    try {
        const response = await fetch(`${NOTICE_API_URL}/${id}`, { credentials: 'include' });
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.message || '게시글을 찾을 수 없습니다.');
        }
        const notice = await response.json();
        
        document.getElementById('notice-title').textContent = notice.title;
        document.getElementById('notice-author').textContent = notice.author;
        document.getElementById('notice-date').textContent = new Date(notice.date).toLocaleDateString();
        document.getElementById('notice-content').innerHTML = notice.content.replace(/\n/g, '<br>');

    } catch (error) {
        document.getElementById('notice-title').textContent = '오류';
        document.getElementById('notice-content').textContent = error.message;
    }
}

function setupDeleteButton(id) {
    const deleteButton = document.getElementById('delete-button');
    if (deleteButton) {
        deleteButton.addEventListener('click', async () => {
            if (confirm('정말로 이 게시글을 삭제하시겠습니까?')) {
                try {
                    const response = await fetch(`${NOTICE_API_URL}/${id}/delete`, {
                        method: 'POST',
                        credentials: 'include'
                    });
                    const result = await response.json();
                    if (response.ok) {
                        alert('게시글이 삭제되었습니다.');
                        window.location.href = 'notice.html';
                    } else {
                        alert('삭제 실패: ' + result.message);
                    }
                } catch (err) {
                    console.error('Delete failed:', err);
                    alert('삭제 중 오류가 발생했습니다: ' + err.message);
                }
            }
        });
    }
}