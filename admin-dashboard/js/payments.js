/* 
   ==================================================
   ADMIN DASHBOARD - FINANCIAL MANAGEMENT (SYNCED)
   ==================================================
*/

const PaymentManager = {
    storageKey: 'admin_payments_db',
    
    initialData: [
        { id: 'pay_Ny82101_txn', name: 'Abhishek Reddy', amount: 18500, mode: 'Razorpay UPI', date: '2026-02-25 10:30 AM', status: 'Success' },
        { id: 'pay_Ny82105_txn', name: 'Priya Sharma', amount: 9200, mode: 'Credit Card', date: '2026-02-26 02:15 PM', status: 'Success' },
        { id: 'pay_Ny82110_txn', name: 'Vikram Singh', amount: 1250, mode: 'Net Banking', date: '2026-02-27 11:45 AM', status: 'Success' },
        { id: 'pay_Ny82115_txn', name: 'Sarah Wilson', amount: 9200, mode: 'Debit Card', date: '2026-02-18 09:00 PM', status: 'Refunded' }
    ],

    init: function() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify(this.initialData));
        }
    },

    getAll: function() { return JSON.parse(localStorage.getItem(this.storageKey)); },
    
    getStats: function() {
        const data = this.getAll();
        const success = data.filter(p => p.status === 'Success');
        const total = success.reduce((sum, p) => sum + p.amount, 0);
        const refunds = data.filter(p => p.status === 'Refunded').reduce((sum, p) => sum + p.amount, 0);
        return { total, count: success.length, refunds };
    }
};

PaymentManager.init();

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('payments.html')) {
        renderFinances();
        updateStats();
        document.getElementById('exportCsvBtn')?.addEventListener('click', exportToCSV);
    }
});

function renderFinances() {
    const tableBody = document.getElementById('paymentsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = PaymentManager.getAll().map((p, i) => `
        <tr class="animate-fade" style="animation-delay: ${0.05 * i}s">
            <td><code style="font-size:0.75rem; color:var(--primary); font-weight:700;">${p.id}</code></td>
            <td><strong>${p.name}</strong></td>
            <td style="font-weight:700;">₹${p.amount.toLocaleString()}</td>
            <td><span style="font-size:0.8rem;">${p.mode}</span></td>
            <td>${p.date}</td>
            <td><span class="badge ${getStatusBadge(p.status)}">${p.status}</span></td>
        </tr>
    `).join('');
}

function updateStats() {
    const stats = PaymentManager.getStats();
    document.getElementById('totalRevenueEl').textContent = '₹' + stats.total.toLocaleString();
    document.getElementById('totalTxEl').textContent = stats.count;
    document.getElementById('totalRefundsEl').textContent = '₹' + stats.refunds.toLocaleString();
}

function getStatusBadge(status) {
    switch(status) {
        case 'Success': return 'badge-success';
        case 'Failed': return 'badge-danger';
        case 'Refunded': return 'badge-info';
        default: return 'badge-warning';
    }
}

function exportToCSV() {
    const data = PaymentManager.getAll();
    const rows = [
        ['Transaction ID', 'Guest Name', 'Amount', 'Mode', 'Date', 'Status'],
        ...data.map(p => [p.id, p.name, p.amount, p.mode, p.date, p.status])
    ];

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SS_Grand_Finances_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
