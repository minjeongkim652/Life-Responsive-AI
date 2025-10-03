const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

document.getElementById('check-id-btn').addEventListener('click', async () => {
    const userid = document.getElementById('userid').value;
    if (!userid) {
        alert('아이디를 입력하세요.');
        return;
    }

    try {
        const response = await fetch(`${AUTH_API_URL}/check-userid`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userid }),
            credentials: 'include',
        });

        const data = await response.json();
        if (data.available) {
            document.getElementById('check-result').innerText = '✅ 사용 가능한 아이디입니다.';
        } else {
            document.getElementById('check-result').innerText = '❌ 이미 사용 중인 아이디입니다.';
        }
    } catch (err) {
        console.error(err);
        document.getElementById('check-result').innerText = '서버 오류';
    }
});

document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const userid = document.getElementById('userid').value;
    const password = document.getElementById('password').value;
    const password_2 = document.getElementById('password_2').value;
    const userbirth = document.getElementById('userbirth').value;
    const useraddress = document.getElementById('useraddress').value;
    const email = document.getElementById('email').value;

    try {
        const response = await fetch(`${AUTH_API_URL}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, userid, password, password_2, userbirth, useraddress, email }),
            credentials: 'include',
        });

        const data = await response.json();
        if (response.ok) {
            alert(data.message);
            window.location.href = 'login.html';
        } else {
            document.getElementById('result').innerText = `❌ ${data.message}`;
        }
    } catch (err) {
        console.error(err);
        document.getElementById('result').innerText = '서버 오류 발생';
    }
});
