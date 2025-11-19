document.addEventListener('DOMContentLoaded', function() {
    // ===== Fade-in =====
    setTimeout(() => {
        document.body.classList.add('fade-in');
    }, 10); // small delay to trigger transition

    // ===== Sidebar toggle =====
    const menuIcon = document.querySelector('.menu-icon');
    const sidebar = document.getElementById('sidebar');

    const overlay = document.createElement('div');
    overlay.classList.add('overlay');
    document.body.appendChild(overlay);

    menuIcon.addEventListener('click', function() {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', function() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    });

    // ===== Logout button with fade-out =====
    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();

        document.body.classList.remove('fade-in');
        document.body.classList.add('fade-out');

        setTimeout(() => {
            localStorage.removeItem('loggedInUser');
            window.location.href = 'loginpage.html';
        }, 500); // match CSS transition
    });

    // ===== Redirect if not logged in =====
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (!loggedInUser) {
        window.location.href = 'loginpage.html';
    }
});
