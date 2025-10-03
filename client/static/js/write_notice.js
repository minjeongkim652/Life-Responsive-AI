// client/static/js/write_notice.js

const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';
const NOTICE_API_URL = 'http://127.0.0.1:5002/api/notices';

document.addEventListener('DOMContentLoaded', async () => {
    // 페이지 접근 제어: 로그인하지 않은 경우 리디렉션
    try {
        const response = await fetch(`${AUTH_API_URL}/user`, { method: 'GET', credentials: 'include' });
        const data = await response.json();
        if (!response.ok || !data.user) {
            throw new Error('Not logged in');
        }
    } catch (e) {
        alert('로그인이 필요한 서비스입니다.');
        window.location.href = 'login.html';
        return;
    }

    // 폼 제출 이벤트 리스너
    const form = document.getElementById('write-notice-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const content = document.getElementById('content').value;

        try {
            const response = await fetch(NOTICE_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content }),
                credentials: 'include' // 세션 인증을 위해 필수
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                window.location.href = 'notice.html';
            } else {
                alert(`오류: ${result.message}`);
            }
        } catch (error) {
            console.error('Error creating notice:', error);
            alert('게시글 등록 중 오류가 발생했습니다.');
        }
    });
});
