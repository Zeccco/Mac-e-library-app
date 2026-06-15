async function loadDashboard() {
  document.getElementById('app-content').innerHTML = '<div class="loading">Loading dashboard…</div>';
  const d = await API.get('/reports/dashboard');
  document.getElementById('app-content').innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Total books</div><div class="stat-value">${d.books.toLocaleString()}</div></div>
      <div class="stat-card"><div class="stat-label">Members</div><div class="stat-value">${d.members.toLocaleString()}</div></div>
      <div class="stat-card"><div class="stat-label">Active loans</div><div class="stat-value">${d.active_loans}<span style="font-size:13px;color:#A32D2D;margin-left:6px">${d.overdue} overdue</span></div></div>
      <div class="stat-card"><div class="stat-label">Fines outstanding</div><div class="stat-value" style="font-size:18px">${UI.formatCurrency(d.fines_due)}</div></div>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Recent activity</div>
        <div class="activity-list">
          ${d.recent_activity.length ? d.recent_activity.map(l => `
            <div class="activity-item">
              <div class="activity-icon icon-borrow"><i class="ti ti-book-upload"></i></div>
              <div class="activity-text">
                <p><strong>${l.member_name}</strong> borrowed <em>${l.book_title}</em></p>
                <span>${UI.formatDate(l.issue_date)}</span>
              </div>
            </div>`).join('') : '<p style="color:var(--text2);font-size:13px">No recent activity</p>'}
        </div>
      </div>
      <div class="card">
        <div class="card-title">Overdue loans</div>
        ${d.overdue_loans.length ? `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Member</th><th>Book</th><th>Overdue</th></tr></thead>
            <tbody>${d.overdue_loans.map(l => `
              <tr>
                <td>${l.member_name}</td>
                <td>${l.book_title}</td>
                <td>${UI.badge('+' + l.days_overdue + 'd', 'red')}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : UI.empty('No overdue loans')}
      </div>
    </div>`;
}
