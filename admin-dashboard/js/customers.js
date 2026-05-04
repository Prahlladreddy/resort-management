/* 
   ==================================================
   ADMIN DASHBOARD - USER MANAGEMENT (SYNCED)
   ==================================================
*/

const CustomerManager = {
    storageKey: 'admin_users_db',
    
    // Sample Data matching User.js model
    initialData: [
        { id: '65de0192bc1', name: 'Abhishek Reddy', email: 'abhishek@ssgrand.com', phone: '9848022338', createdAt: '2026-01-20' },
        { id: '65de0192bc2', name: 'Suresh Raina', email: 'suresh.r@ipl.com', phone: '9000012345', createdAt: '2026-02-15' },
        { id: '65de0192bc3', name: 'Deepika P.', email: 'deepika@films.in', phone: '9988776655', createdAt: '2026-02-22' },
        { id: '65de0192bc4', name: 'Virat Kohli', email: 'king.kohli@bcci.tv', phone: '8888888888', createdAt: '2026-02-26' }
    ],

    init: function() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify(this.initialData));
        }
    },

    getAll: function() { return JSON.parse(localStorage.getItem(this.storageKey)); },
    getById: function(id) { return this.getAll().find(c => c.id === id); },
    save: function(data) { localStorage.setItem(this.storageKey, JSON.stringify(data)); },
    
    delete: function(id) {
        this.save(this.getAll().filter(c => c.id !== id));
    },

    update: function(updated) {
        this.save(this.getAll().map(c => c.id === updated.id ? updated : c));
    }
};

CustomerManager.init();

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('customers.html')) {
        renderUsers();
        document.getElementById('searchInput')?.addEventListener('input', renderUsers);
    }
});

function renderUsers() {
    const tableBody = document.getElementById('customerTableBody');
    if (!tableBody) return;

    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    let users = CustomerManager.getAll();

    if (searchTerm) {
        users = users.filter(u => 
            u.name.toLowerCase().includes(searchTerm) || 
            u.email.toLowerCase().includes(searchTerm) ||
            u.phone.includes(searchTerm)
        );
    }

    tableBody.innerHTML = users.map((u, i) => `
        <tr class="animate-fade" style="animation-delay: ${0.1 * i}s">
            <td>
                <div style="display:flex; align-items:center; gap:1rem;">
                    <img src="https://ui-avatars.com/api/?name=${u.name}&background=FF6700&color=000" style="width:40px; height:40px; border-radius:50%; border: 2px solid var(--border);">
                    <div>
                        <span style="display:block; font-weight:700;">${u.name}</span>
                        <code style="font-size: 0.7rem; color: var(--text-muted);">${u.id}</code>
                    </div>
                </div>
            </td>
            <td><strong>${u.email}</strong></td>
            <td>${u.phone || 'N/A'}</td>
            <td>${u.createdAt}</td>
            <td>
                <div style="display:flex; gap:0.8rem;">
                    <button class="action-btn text-info" onclick="editUser('${u.id}')"><i class="fas fa-edit"></i></button>
                    <button class="action-btn text-danger" onclick="deleteUser('${u.id}')"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

window.deleteUser = (id) => {
    if (confirm('Permanently remove this user record?')) {
        CustomerManager.delete(id);
        renderUsers();
    }
};

window.editUser = (id) => {
    const u = CustomerManager.getById(id);
    const newPhone = prompt('Update phone number for ' + u.name, u.phone);
    if (newPhone) {
        u.phone = newPhone;
        CustomerManager.update(u);
        renderUsers();
    }
};
