// Daum Postcode API
function execDaumPostcode() {
    new daum.Postcode({
        oncomplete: function(data) {
            document.getElementById('postcode').value = data.zonecode;
            document.getElementById('address').value = data.address;
            document.getElementById('detailAddress').focus();
        }
    }).open();
}

document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signup-form');
    const errorMessage = document.getElementById('error-message');
    
    // --- Start: All validation logic from the original file ---
    const passwordInput = document.getElementById('password');
    const feedback = document.getElementById('password-feedback');

    passwordInput.addEventListener('focus', () => { feedback.style.display = 'block'; });
    passwordInput.addEventListener('input', () => {
        passwordInput.value = passwordInput.value.toLowerCase();
        const value = passwordInput.value;
        const isAllValid = /^(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,16}$/.test(value);
        if (isAllValid) {
            feedback.classList.replace('invalid', 'valid');
            feedback.textContent = '사용 가능한 비밀번호입니다.';
        } else {
            feedback.classList.replace('valid', 'invalid');
            feedback.textContent = '비밀번호: 8~16자의 영문 소문자, 숫자, 특수문자를 사용해 주세요.';
        }
    });

    const rePasswordInput = document.getElementById('re_password');
    const rePasswordFeedback = document.getElementById('re-password-feedback');

    function checkPasswordMatch() {
        if (rePasswordInput.value.length > 0 && passwordInput.value !== rePasswordInput.value) {
            rePasswordFeedback.style.display = 'block';
        } else {
            rePasswordFeedback.style.display = 'none';
        }
    }
    passwordInput.addEventListener('input', checkPasswordMatch);
    rePasswordInput.addEventListener('input', checkPasswordMatch);

    document.getElementById('userid').addEventListener('input', function() {
        const useridInput = document.getElementById('userid');
        const messageElement = document.getElementById('userid-check-message');
        const userid = useridInput.value;

        if (userid.length === 0) {
            messageElement.textContent = '';
            return;
        }

        if (userid.length < 4 || userid.length > 12 || !/^[a-zA-Z0-9]+$/.test(userid)) {
            messageElement.textContent = '아이디는 4~12자의 영문 또는 숫자만 사용 가능합니다.';
            messageElement.style.color = 'red';
            return;
        }

        fetch('/api/auth/check_userid', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userid: userid })
        })
        .then(response => response.json())
        .then(data => {
            if (data.available) {
                messageElement.textContent = '사용 가능한 아이디입니다.';
                messageElement.style.color = 'green';
            } else {
                messageElement.textContent = '사용할 수 없는 아이디입니다. 다른 아이디를 입력해 주세요.';
                messageElement.style.color = 'red';
            }
        });
    });

    const birthdateInput = document.getElementById('userbirth_8digit');
    const birthdateFeedback = document.getElementById('birthdate-feedback');

    birthdateInput.addEventListener('focus', () => { birthdateFeedback.style.display = 'block'; });
    birthdateInput.addEventListener('blur', () => { if (birthdateInput.value.length === 0) birthdateFeedback.style.display = 'none'; });
    birthdateInput.addEventListener('input', () => {
        const dateValue = birthdateInput.value;
        if (dateValue.length === 8 && /^\d{8}$/.test(dateValue)) {
            const month = parseInt(dateValue.substring(4, 6), 10);
            const day = parseInt(dateValue.substring(6, 8), 10);
            if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
                birthdateFeedback.classList.replace('invalid', 'valid');
                birthdateFeedback.textContent = '생년월일: 유효한 형식입니다.';
            } else {
                birthdateFeedback.classList.replace('valid', 'invalid');
                birthdateFeedback.textContent = '생년월일: 날짜가 유효하지 않습니다. (예: 19900101)';
            }
        } else {
            birthdateFeedback.classList.replace('valid', 'invalid');
            birthdateFeedback.textContent = '생년월일: 8자리 숫자로 입력해주세요.';
        }
    });
    // --- End: All validation logic from the original file ---


    // New form submission handler
    signupForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        errorMessage.style.display = 'none';

        // Pre-submission validation and data processing from original file
        if (passwordInput.value !== rePasswordInput.value) {
            rePasswordFeedback.style.display = 'block';
            return;
        }

        const postcode = document.getElementById('postcode').value;
        const address = document.getElementById('address').value;
        const detailAddress = document.getElementById('detailAddress').value;
        if (address) {
            document.getElementById('useraddress').value = `(${postcode}) ${address} ${detailAddress}`.trim();
        }

        const userbirthHidden = document.getElementById('userbirth');
        const birthdateValue = birthdateInput.value;
        const dateRegex = /^(\d{4})(\d{2})(\d{2})$/;
        if (dateRegex.test(birthdateValue)) {
            const match = birthdateValue.match(dateRegex);
            userbirthHidden.value = `${match[1]}-${match[2]}-${match[3]}`;
        }

        const formData = new FormData(signupForm);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();

            if (response.ok) {
                alert('회원가입이 완료되었습니다. 로그인 페이지로 이동합니다.');
                window.location.href = '/login.html';
            } else {
                errorMessage.textContent = result.message || '회원가입에 실패했습니다.';
                errorMessage.style.display = 'block';
            }
        } catch (error) {
            errorMessage.textContent = '회원가입 중 오류가 발생했습니다.';
            errorMessage.style.display = 'block';
        }
    });
});
