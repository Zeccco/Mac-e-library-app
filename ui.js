const UI = {
  toast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast show ' + type;
    setTimeout(() => t.className = 'toast', 3000);
  },

  showModal(title, bodyHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-overlay').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
  },

  badge(text, type) {
    return `<span class="badge badge-${type}">${text}</span>`;
  },

  loanStatus(loan) {
    if (loan.status === 'returned') return UI.badge('Returned', 'gray');
    const today = new Date().toISOString().split('T')[0];
    if (loan.due_date < today) return UI.badge(`Overdue +${loan.overdue_days}d`, 'red');
    const daysLeft = Math.floor((new Date(loan.due_date) - new Date()) / 86400000);
    if (daysLeft <= 2) return UI.badge('Due soon', 'amber');
    return UI.badge('On time', 'green');
  },

  memberStatus(m) {
    if (m.unpaid_fines > 0) return UI.badge('Has fine', 'amber');
    if (m.active_loans > 0) return UI.badge('Active', 'green');
    return UI.badge('Active', 'green');
  },

  formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  formatCurrency(n) {
    return 'MK ' + Number(n || 0).toLocaleString();
  },

  empty(msg = 'No records found') {
    return `<div class="empty-state"><i class="ti ti-inbox"></i><p>${msg}</p></div>`;
  }
};

document.getElementById('modal-close').addEventListener('click', UI.closeModal);
document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) UI.closeModal();
});
