// client/static/js/nav.js

document.addEventListener('DOMContentLoaded', async () => {
    const navContainer = document.querySelector('nav.main-nav');
    // 페이지에 <nav> 태그가 없으면 종료
    if (!navContainer) {
        return;
    }

    const AUTH_API_URL = 'http://127.0.0.1:5002/api/auth';

    // 네비게이션 바의 전체 HTML 구조
    const navHTML = `
        <div class="nav-wrapper">
            <div class="nav-top">
                <a href="index.html" class="nav-logo">
                    <img src="../static/images/logo.png" alt="생활안심알리미 로고">
                    <span>생활안심알리미</span>
                </a>
                <div class="nav-links">
                    <!-- 로딩 중... -->
                </div>
            </div>
            <div class="nav-bottom">
                <ul class="nav-menu">
                    <li><a href="usage.html">전기/수도 사용량 조회</a></li>
                    <li><a href="anomaly_detection.html">이상 감지</a></li>
                    <li><a href="contact-list.html">보호자 연락망</a></li>
                    <li><a href="notice.html">공지사항</a></li>
                </ul>
            </div>
        </div>
    `;
    // HTML 뼈대 삽입
    navContainer.innerHTML = navHTML;

    // 방금 생성한 .nav-links 영역을 선택
    const navLinksContainer = document.querySelector('.nav-links');

    try {
        // 백엔드에 현재 사용자 정보를 요청
        const response = await fetch(`${AUTH_API_URL}/user`, {
            method: 'GET',
            credentials: 'include', // 세션 쿠키 포함
        });

        if (response.ok) {
            const { user } = await response.json();
            if (user && user.username) {
                // 로그인 상태일 때 로고 링크를 main.html로 변경
                document.querySelector('.nav-logo').href = 'main.html';

                // 로그인 상태 HTML
                navLinksContainer.innerHTML = `
                    <div class="nav-user-info-container">
                        <div class="nav-user nav-user-greeting">${user.username}님</div>
                        <div class="nav-user-actions">
                            <a href="#" id="logout-btn">
                                <img src="../static/images/logout.png" alt="로그아웃 아이콘" class="nav-icon">로그아웃
                            </a>
                            <a href="mypage.html">
                                <img src="../static/images/mypage.png" alt="마이페이지 아이콘" class="nav-icon">마이페이지
                            </a>
                            <a href="#">
                                <img src="../static/images/alert.png" alt="알림" class="nav-icon">알림
                            </a>
                        </div>
                    </div>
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