document.addEventListener('DOMContentLoaded', () => {
    // Redirect if not logged in
    fetch('/api/auth/status').then(res => res.json()).then(data => {
        if (!data.loggedIn) {
            alert('로그인이 필요한 서비스입니다.');
            window.location.href = '/login.html';
        }
    });

    const form = document.getElementById('write-notice-form');
    const errorMessage = document.getElementById('error-message');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/api/notices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                window.location.href = '/notice.html';
            } else {
                const result = await response.json();
                errorMessage.textContent = result.message || '등록에 실패했습니다.';
                errorMessage.style.display = 'block';
            }
        } catch (error) {
            errorMessage.textContent = '등록 중 오류가 발생했습니다.';
            errorMessage.style.display = 'block';
        }
    });
});
