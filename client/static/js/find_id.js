const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

document.getElementById('find-id-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const userbirth = document.getElementById('userbirth').value;

    try {
        const response = await fetch(`${AUTH_API_URL}/find-id`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, userbirth }),
            credentials: 'include',
        });

        const data = await response.json();
        if (response.ok) {
            document.getElementById('result').innerText = `회원님의 아이디는: ${data.userid}`;
        } else {
            document.getElementById('result').innerText = `❌ ${data.message}`;
        }
    } catch (err) {
        console.error(err);
        document.getElementById('result').innerText = '서버 오류가 발생했습니다.';
    }
});
