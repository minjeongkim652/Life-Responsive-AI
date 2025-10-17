const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

// Daum 주소 검색 API 함수
function execDaumPostcode() {
    new daum.Postcode({
        oncomplete: function(data) {
            // 팝업에서 검색결과 항목을 클릭했을때 실행할 코드를 작성하는 부분입니다.
            var roadAddr = data.roadAddress; // 도로명 주소 변수

            // 우편번호와 주소 정보를 해당 필드에 넣는다.
            document.getElementById('postcode').value = data.zonecode;
            document.getElementById("address").value = roadAddr;
            
            // 커서를 상세주소 필드로 이동시킨다.
            document.getElementById("detailAddress").focus();
        }
    }).open();
}

document.addEventListener('DOMContentLoaded', () => {
    // ID 중복 체크 버튼 이벤트 리스너
    const checkIdBtn = document.getElementById('check-id-btn');
    if(checkIdBtn) {
        checkIdBtn.addEventListener('click', async () => {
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
                const checkResult = document.getElementById('check-result');
                if (data.available) {
                    checkResult.innerText = '✅ 사용 가능한 아이디입니다.';
                    checkResult.style.color = 'green';
                } else {
                    checkResult.innerText = '❌ 이미 사용 중인 아이디입니다.';
                    checkResult.style.color = 'red';
                }
            } catch (err) {
                console.error(err);
                document.getElementById('check-result').innerText = '서버 오류';
            }
        });
    }

    // 회원가입 폼 제출 이벤트 리스너
    const signupForm = document.getElementById('signup-form');
    if(signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // 주소 조합
            const baseAddress = document.getElementById('address').value;
            const detailAddress = document.getElementById('detailAddress').value;
            if (baseAddress) { // 주소 검색을 했을 경우에만 조합
                document.getElementById('useraddress').value = `${baseAddress} ${detailAddress}`;
            }

            const username = document.getElementById('username').value;
            const userid = document.getElementById('userid').value;
            const password = document.getElementById('password').value;
            const password_2 = document.getElementById('re_password').value;
            const userbirth = document.getElementById('userbirth').value;
            const useraddress = document.getElementById('useraddress').value;
            const email = document.getElementById('email').value;

            if (password !== password_2) {
                alert('비밀번호가 일치하지 않습니다.');
                return;
            }

            try {
                const response = await fetch(`${AUTH_API_URL}/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, userid, password, password_2, userbirth, useraddress, email }),
                    credentials: 'include',
                });

                const data = await response.json();
                const resultEl = document.getElementById('result');

                if (response.ok) {
                    alert(data.message);
                    window.location.href = 'login.html';
                } else {
                    if(resultEl) resultEl.innerText = `❌ ${data.message}`;
                    else alert(`회원가입 실패: ${data.message}`);
                }
            } catch (err) {
                console.error(err);
                const resultEl = document.getElementById('result');
                if(resultEl) resultEl.innerText = '서버 오류 발생';
                else alert('서버 오류 발생');
            }
        });
    }

    // 비밀번호 실시간 유효성 검사
    const passwordInput = document.getElementById('password');
    const passwordFeedback = document.getElementById('password-feedback');
    const rePasswordInput = document.getElementById('re_password');
    const rePasswordFeedback = document.getElementById('re-password-feedback');

    if (passwordInput && passwordFeedback) {
        const passwordPattern = new RegExp(passwordInput.pattern);

        const validatePassword = () => {
            passwordFeedback.style.display = 'block'; // 메시지를 항상 보이도록 설정

            if (passwordInput.value === '') {
                passwordFeedback.textContent = '비밀번호: 8~16자의 영문 소문자, 숫자, 특수문자를 사용해 주세요.';
                passwordFeedback.style.color = 'initial';
            } else if (passwordPattern.test(passwordInput.value)) {
                passwordFeedback.textContent = '✅ 올바른 비밀번호 입니다.';
                passwordFeedback.style.color = 'green';
            } else {
                passwordFeedback.textContent = '❌ 비밀번호는 8~16자의 영문 소문자, 숫자, 특수문자를 포함해야 합니다.';
                passwordFeedback.style.color = 'red';
            }
        };

        passwordInput.addEventListener('input', validatePassword);
        passwordInput.addEventListener('blur', validatePassword);
    }

    // 비밀번호 확인 실시간 검사
    if (rePasswordInput && rePasswordFeedback && passwordInput) {
        const validateRePassword = () => {
            if (rePasswordInput.value !== '' && passwordInput.value !== rePasswordInput.value) {
                rePasswordFeedback.style.display = 'block';
            } else {
                rePasswordFeedback.style.display = 'none';
            }
        };

        rePasswordInput.addEventListener('input', validateRePassword);
        rePasswordInput.addEventListener('blur', validateRePassword);
        passwordInput.addEventListener('input', validateRePassword);
    }

    // 이메일 실시간 유효성 검사
    const emailInput = document.getElementById('email');
    const emailFeedback = document.getElementById('email-feedback');

    if (emailInput && emailFeedback) {
        const validateEmail = () => {
            if (emailInput.value !== '') {
                if (emailInput.checkValidity()) {
                    emailFeedback.textContent = '✅ 올바른 이메일 형식입니다.';
                    emailFeedback.style.color = 'green';
                    emailFeedback.style.display = 'block';
                } else {
                    emailFeedback.textContent = '❌ 올바르지 않은 이메일 형식입니다.';
                    emailFeedback.style.color = 'red';
                    emailFeedback.style.display = 'block';
                }
            } else {
                emailFeedback.style.display = 'none';
            }
        };

        emailInput.addEventListener('input', validateEmail);
        emailInput.addEventListener('blur', validateEmail);
    }

    // 생년월일 실시간 유효성 검사
    const birthdateInput = document.getElementById('userbirth_8digit');
    const birthdateFeedback = document.getElementById('birthdate-feedback');
    const hiddenBirthdateInput = document.getElementById('userbirth');

    if (birthdateInput && birthdateFeedback && hiddenBirthdateInput) {
        const birthdatePattern = new RegExp(birthdateInput.pattern);

        const validateBirthdate = () => {
            const value = birthdateInput.value;

            if (value === '') {
                birthdateFeedback.style.display = 'none';
                hiddenBirthdateInput.value = ''; // 값 비우기
                return;
            }

            // 1. 8자리 숫자 형식 검사
            if (!birthdatePattern.test(value)) {
                birthdateFeedback.textContent = '생년월일 8자리 숫자로 입력해주세요.';
                birthdateFeedback.style.color = 'red';
                birthdateFeedback.style.display = 'block';
                hiddenBirthdateInput.value = ''; // 값 비우기
                return;
            }

            // 2. 실제 날짜 유효성 검사
            const year = parseInt(value.substring(0, 4), 10);
            const month = parseInt(value.substring(4, 6), 10);
            const day = parseInt(value.substring(6, 8), 10);

            const date = new Date(year, month - 1, day);

            if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
                birthdateFeedback.textContent = '올바르지 않은 날짜입니다. (예: 19900101)';
                birthdateFeedback.style.color = 'red';
                birthdateFeedback.style.display = 'block';
                hiddenBirthdateInput.value = ''; // 값 비우기
                return;
            }

            // 모든 검사를 통과하면 메시지 숨김 및 숨겨진 필드에 값 할당
            birthdateFeedback.style.display = 'none';
            hiddenBirthdateInput.value = value;
        };

        birthdateInput.addEventListener('input', validateBirthdate);
        birthdateInput.addEventListener('blur', validateBirthdate);
    }
});