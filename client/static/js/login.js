document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(loginForm);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                // On successful login, redirect to a page for logged-in users.
                // We will create main.html for this purpose.
                window.location.href = '/main.html';
            } else {
                errorMessage.textContent = result.message || '로그인에 실패했습니다.';
                errorMessage.style.display = 'block';
            }
        } catch (error) {
            errorMessage.textContent = '로그인 중 오류가 발생했습니다.';
            errorMessage.style.display = 'block';
        }
    });
});
