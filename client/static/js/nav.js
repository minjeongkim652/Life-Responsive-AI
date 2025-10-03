// client/static/js/nav.js

document.addEventListener('DOMContentLoaded', async () => {
    // 네비게이션 바와 인증 API URL 설정
    const navContainer = document.querySelector('nav.main-nav');
    // 예: nav.js 상단
    const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

    // 네비게이션 바의 기본 HTML 구조
    const navHTML = `
        <div class="nav-wrapper">
            <div class="nav-top">
                <a href="index.html" class="nav-logo">
                    <img src="../static/images/logo-text.png" alt="생활안심알리미 로고">
                </a>
                <div class="nav-links">
                    <!-- 로딩 중... -->
                </div>
            </div>
            <div class="nav-bottom">
                <ul class="nav-menu">
                    <li><a href="main.html">대시보드</a></li>
                    <li><a href="usage.html">전기/수도 사용량 조회</a></li>
                    <li><a href="anomaly_detection.html">이상 감지</a></li>
                    <li><a href="contact-list.html">보호자 연락망</a></li>
                    <li><a href="notice.html">공지사항</a></li>
                </ul>
            </div>
        </div>
    `;
    navContainer.innerHTML = navHTML;

    const navLinksContainer = document.querySelector('.nav-links');

    try {
        // 백엔드에 현재 사용자 정보를 요청
        const response = await fetch(`${AUTH_API_URL}/user`, {
            method: 'GET',
            credentials: 'include', // 세션 쿠키 포함
        });

        if (response.ok) {
            const { user } = await response.json();
            if (user) {
                // 로그인 상태 HTML
                navLinksContainer.innerHTML = `
                    <span class="nav-user">${user.username}님</span>
                    <a href="#" id="logout-btn">
                        <img src="../static/images/logout.png" alt="로그아웃 아이콘" class="nav-icon">로그아웃
                    </a>
                    <a href="#">
                        <img src="../static/images/alert.png" alt="알림" class="nav-icon">알림
                    </a>
                `;

                // 로그아웃 버튼 이벤트 리스너
                document.getElementById('logout-btn').addEventListener('click', async (e) => {
                    e.preventDefault();
                    await fetch(`${AUTH_API_URL}/logout`, { credentials: 'include' });
                    alert('로그아웃되었습니다.');
                    window.location.href = 'index.html';
                });
                return;
            }
        }
        // 로그인되지 않은 상태
        throw new Error('User not logged in');
    } catch (error) {
        // 예외 발생 시 (로그인 안된 경우 등) 로그인/회원가입 링크 표시
        navLinksContainer.innerHTML = `
            <a href="login.html">
                <img src="../static/images/login.png" alt="로그인 아이콘" class="nav-icon">로그인
            </a>
            <a href="signup.html">
                <img src="../static/images/signup.png" alt="회원가입 아이콘" class="nav-icon">회원가입
            </a>
            <a href="#">
                <img src="../static/images/alert.png" alt="알림" class="nav-icon">알림
            </a>
        `;
    }
});
