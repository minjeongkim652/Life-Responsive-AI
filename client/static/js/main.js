document.addEventListener('DOMContentLoaded', async () => {
    const navContainer = document.createElement('div');
    const secondaryNavContainer = document.createElement('div');
    document.body.prepend(secondaryNavContainer);
    document.body.prepend(navContainer);

    // Fetch auth status to determine which nav links to show
    try {
        const response = await fetch('/api/auth/status');
        const authStatus = await response.json();
        renderMainNavigation(navContainer, authStatus);
        renderSecondaryNavigation(secondaryNavContainer);
    } catch (error) {
        console.error('Error fetching auth status:', error);
        // Render a logged-out state by default if API fails
        renderMainNavigation(navContainer, { loggedIn: false });
        renderSecondaryNavigation(secondaryNavContainer);
    }
});

function renderMainNavigation(container, authStatus) {
    let navLinks = '';
    if (authStatus.loggedIn) {
        navLinks = `
            <span class="nav-user">${authStatus.username}님</span>
            <a href="#" id="logout-button">
                <img src="/images/logout.png" alt="로그아웃 아이콘" class="nav-icon">로그아웃
            </a>
            <a href="#">
                <img src="/images/alert.png" alt="알림" class="nav-icon">알림
            </a>
        `;
    } else {
        navLinks = `
            <a href="/login.html">
                <img src="/images/login.png" alt="로그인 아이콘" class="nav-icon">로그인
            </a>
            <a href="/signup.html">
                <img src="/images/signup.png" alt="회원가입 아이콘" class="nav-icon">회원가입
            </a>
            <a href="#">
                <img src="/images/alert.png" alt="알림" class="nav-icon">알림
            </a>
        `;
    }

    container.innerHTML = `
        <nav class="main-nav">
            <div class="nav-wrapper">
                <a href="/" class="nav-logo">
                    <img src="/images/logo.png" alt="생활안심알리미 로고">생활안심알리미
                </a>
                <div class="nav-links">
                    ${navLinks}
                </div>
            </div>
        </nav>
    `;

    if (authStatus.loggedIn) {
        const logoutButton = document.getElementById('logout-button');
        if(logoutButton) {
            logoutButton.addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    await fetch('/api/auth/logout', { method: 'POST' });
                    window.location.href = '/login.html';
                } catch (error) {
                    console.error('Logout failed:', error);
                }
            });
        }
    }
}

function renderSecondaryNavigation(container) {
    container.innerHTML = `
        <nav class="secondary-nav">
            <div class="nav-wrapper">
                <ul>
                    <li><a href="/usage.html">사용량 조회</a></li>
                    <li><a href="/abnormal.html">이상 감지</a></li>
                    <li><a href="/notice.html">공지사항</a></li>
                    <li><a href="/contact-list.html">연락망</a></li>
                </ul>
            </div>
        </nav>
    `;
}
