const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

document.getElementById('find-password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const userid = document.getElementById('userid').value;
    const email = document.getElementById('email').value;

    try {
        const response = await fetch(`${AUTH_API_URL}/find-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userid, email }),
            credentials: 'include',
        });

        const data = await response.json();
        if (response.ok) {
            document.getElementById('result').innerText = `✅ ${data.message}`;
        } else {
            document.getElementById('result').innerText = `❌ ${data.message}`;
        }
    } catch (err) {
        console.error(err);
        document.getElementById('result').innerText = '서버 오류가 발생했습니다.';
    }
});
