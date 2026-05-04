/* 
   ==================================================
   ADMIN DASHBOARD - BOOKING MANAGEMENT (SYNCED)
   ==================================================
*/

const BookingManager = {
    storageKey: 'admin_bookings_db',
    
    // Sample Data matching Booking.js model
    initialData: [
        {
            id: '65de0a19201',
            guestName: 'Abhishek Reddy',
            email: 'abhishek@ssgrand.com',
            roomTitle: 'Luxury Suite (Lake View)',
            roomId: 'ac-suite-luxury',
            checkIn: '2026-02-25',
            checkOut: '2026-02-28',
            guests: 2,
            nights: 3,
            amount: 18500,
            status: 'Paid',
            razorpayOrderId: 'order_Ny82101'
        },
        {
            id: '65de0a19202',
            guestName: 'Priya Sharma',
            email: 'priya@gmail.com',
            roomTitle: 'Deluxe AC Room',
            roomId: 'ac-deluxe',
            checkIn: '2026-02-26',
            checkOut: '2026-02-28',
            guests: 1,
            nights: 2,
            amount: 9200,
            status: 'Pending',
            razorpayOrderId: 'order_Ny82105'
        }
    ],

    init: function() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify(this.initialData));
        }
    },

    getAll: function() { return JSON.parse(localStorage.getItem(this.storageKey)); },
    updateStatus: function(id, status) {
        const data = this.getAll().map(b => b.id === id ? { ...b, status } : b);
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }
};

BookingManager.init();

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('bookings.html')) {
        renderBookings();
    }
});

function renderBookings() {
    const tableBody = document.getElementById('bookingsTableBody');
    if (!tableBody) return;

    const data = BookingManager.getAll();

    tableBody.innerHTML = data.map((b, i) => `
        <tr class="animate-fade" style="animation-delay: ${0.05 * i}s">
            <td>
                <span style="font-weight:700; color:var(--primary); font-family:monospace;">#${b.id.slice(-6)}</span>
            </td>
            <td>
                <div style="font-weight:700;">${b.guestName}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${b.email}</div>
            </td>
            <td><strong>${b.roomTitle}</strong></td>
            <td>${b.checkIn}</td>
            <td>${b.checkOut}</td>
            <td>${b.nights}</td>
            <td>
                <span class="badge ${getStatusBadge(b.status)}">${b.status}</span>
            </td>
            <td style="font-weight:700; color:var(--primary);">₹${b.amount.toLocaleString()}</td>
            <td>
                <div style="display:flex; gap:0.5rem;">
                    <button class="action-btn text-success" onclick="updateStatus('${b.id}', 'Paid')" title="Mark as Paid"><i class="fas fa-check-circle"></i></button>
                    <button class="action-btn text-danger" onclick="updateStatus('${b.id}', 'Cancelled')" title="Cancel"><i class="fas fa-times-circle"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getStatusBadge(status) {
    switch(status) {
        case 'Paid': return 'badge-success';
        case 'Pending': return 'badge-warning';
        case 'Cancelled': return 'badge-danger';
        case 'Expired': return 'badge-info';
        default: return '';
    }
}

window.updateStatus = (id, status) => {
    if (confirm(`Update booking status to ${status}?`)) {
        BookingManager.updateStatus(id, status);
        renderBookings();
    }
};
