/* 
   ==================================================
   ADMIN DASHBOARD - SHARED UI LOGIC
   ==================================================
*/

document.addEventListener('DOMContentLoaded', () => {
    // 1. Check Authentication (redundant but safe)
    if (typeof AdminAuth !== 'undefined') {
        AdminAuth.checkGuard();
    }

    // 2. Initialize UI Components
    initSidebar();
    initTheme();
    loadAdminProfile();
    highlightActiveTab();
});

// Sidebar Toggle Logic
function initSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            localStorage.setItem('sidebar_collapsed', sidebar.classList.contains('collapsed'));
        });

        // Restore state
        if (localStorage.getItem('sidebar_collapsed') === 'true') {
            sidebar.classList.add('collapsed');
        }
    }
}

// Theme (Dark/Light) Toggle Logic
function initTheme() {
    const themeBtn = document.getElementById('themeToggle'); // This is now a checkbox
    const currentTheme = localStorage.getItem('admin_theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (themeBtn) {
        themeBtn.checked = (currentTheme === 'light'); // Checked = Light in your index.html
    }

    if (themeBtn) {
        themeBtn.addEventListener('change', () => {
            const theme = themeBtn.checked ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('admin_theme', theme);
            updateChartsIfAny();
        });
    }
}

function updateChartsIfAny() {
    // If charts exist, reload or update them for new theme colors
    if (typeof initCharts === 'function') {
        initCharts();
    }
}

// Load Admin Data into UI
function loadAdminProfile() {
    if (typeof AdminAuth !== 'undefined' && AdminAuth.isLoggedIn()) {
        const admin = AdminAuth.getAdmin();
        const profileNames = document.querySelectorAll('.admin-name');
        const profileRoles = document.querySelectorAll('.admin-role');
        
        profileNames.forEach(el => el.textContent = admin.name);
        profileRoles.forEach(el => el.textContent = admin.role);
    }
}

// Highlight active menu item
function highlightActiveTab() {
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href && currentPath.includes(href)) {
            item.classList.add('active');
        } else if (currentPath.endsWith('/') || currentPath.endsWith('index.html')) {
             if (href === 'index.html') item.classList.add('active');
        }
    });
}

// Logout Handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        if (typeof AdminAuth !== 'undefined') {
            AdminAuth.logout();
        }
    });
}
