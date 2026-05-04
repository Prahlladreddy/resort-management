/* 
   ==================================================
   ADMIN DASHBOARD - AUTHENTICATION SERVICE (SYNCED)
   ==================================================
*/

const AdminAuth = {
    // Synced with Project Manager Credentials
    credentials: {
        email: 'admin@ssgrand.com',
        password: 'admin'
    },

    login: function(email, password) {
        if (email === this.credentials.email && password === this.credentials.password) {
            const adminData = {
                name: 'Super Admin',
                email: email,
                role: 'MANAGER',
                lastLogin: new Date().toISOString()
            };
            localStorage.setItem('admin_session', JSON.stringify(adminData));
            return true;
        }
        return false;
    },

    logout: function() {
        localStorage.removeItem('admin_session');
        window.location.href = 'login.html';
    },

    isLoggedIn: function() {
        return localStorage.getItem('admin_session') !== null;
    },

    getAdminData: function() {
        return JSON.parse(localStorage.getItem('admin_session'));
    }
};

// Route Protection
if (!window.location.pathname.includes('login.html')) {
    if (!AdminAuth.isLoggedIn()) {
        window.location.href = 'login.html';
    }
}

// Form Handling
document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('loginError');

    if (AdminAuth.login(email, password)) {
        window.location.href = 'index.html';
    } else {
        if (errorEl) {
            errorEl.style.display = 'block';
            errorEl.classList.add('animate-fade');
        }
    }
});

// Sidebar Profile Logic
document.addEventListener('DOMContentLoaded', () => {
    const admin = AdminAuth.getAdminData();
    if (admin) {
        const nameEls = document.querySelectorAll('.admin-name');
        const roleEls = document.querySelectorAll('.admin-role');
        
        nameEls.forEach(el => el.textContent = admin.name);
        roleEls.forEach(el => el.textContent = admin.role);
    }
});
