// client/static/js/login.js

const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

document.addEventListener('DOMContentLoaded', () => {
    const rememberIdCheckbox = document.getElementById('remember-id');
    const userIdInput = document.getElementById('userid');
    const savedUserId = localStorage.getItem('savedUserId');

    if (savedUserId) {
        userIdInput.value = savedUserId;
        rememberIdCheckbox.checked = true;
    }

    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (rememberIdCheckbox.checked) {
            localStorage.setItem('savedUserId', userIdInput.value);
        } else {
            localStorage.removeItem('savedUserId');
        }

        const userid = userIdInput.value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${AUTH_API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userid, password }),
                credentials: 'include',
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                window.location.href = 'http://127.0.0.1:5500/client/html/main.html'; // 로그인 성공 후 이동
            } else {
                alert('로그인 실패: ' + result.message);
            }
        } catch (error) {
            console.error('Login request failed:', error);
            alert('로그인 중 오류가 발생했습니다.');
        }
    });
});
