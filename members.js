async function loadMembers() {
  document.getElementById('app-content').innerHTML = `
    <div class="section-header">
      <span class="section-title">Members</span>
      <button class="btn btn-primary" onclick="openAddMember()"><i class="ti ti-user-plus"></i> Register member</button>
    </div>
    <div class="filter-bar">
      <input type="text" id="member-search" placeholder="Search by name, ID, or phone…" oninput="searchMembers()" />
    </div>
    <div id="members-table"><div class="loading">Loading…</div></div>`;
  await searchMembers();
}

async function searchMembers() {
  const search = document.getElementById('member-search')?.value || '';
  const members = await API.get(`/members?search=${encodeURIComponent(search)}`);
  const el = document.getElementById('members-table');
  if (!members.length) { el.innerHTML = UI.empty('No members found'); return; }
  el.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Member ID</th><th>Phone</th><th>Joined</th><th>Active loans</th><th>Status</th><th></th></tr></thead>
        <tbody>${members.map(m => `
          <tr>
            <td><strong>${m.name}</strong></td>
            <td style="font-size:12px">${m.member_id}</td>
            <td>${m.phone || '—'}</td>
            <td>${UI.formatDate(m.joined_date)}</td>
            <td>${m.active_loans}</td>
            <td>${UI.memberStatus(m)}</td>
            <td>
              <div class="btn-group">
                <button class="btn btn-sm" onclick="viewMember(${m.id})"><i class="ti ti-eye"></i></button>
                <button class="btn btn-sm" onclick="openEditMember(${m.id})"><i class="ti ti-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteMember(${m.id}, '${m.name.replace(/'/g, "\\'")}')"><i class="ti ti-trash"></i></button>
              </div>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function memberForm(m = {}) {
  return `
    <div class="form-grid">
      <div class="form-row full"><label>Full name *</label><input id="f-name" value="${m.name || ''}" placeholder="Full name" /></div>
      <div class="form-row"><label>Phone</label><input id="f-phone" value="${m.phone || ''}" placeholder="+265 …" /></div>
      <div class="form-row"><label>Email</label><input id="f-email" value="${m.email || ''}" placeholder="email@example.com" /></div>
      <div class="form-row full"><label>Address</label><input id="f-address" value="${m.address || ''}" placeholder="Physical address" /></div>
    </div>
    <div class="form-actions">
      <button class="btn" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="${m.id ? `submitEditMember(${m.id})` : 'submitAddMember()'}">
        ${m.id ? 'Save changes' : 'Register member'}
      </button>
    </div>`;
}

function openAddMember() { UI.showModal('Register new member', memberForm()); }

async function openEditMember(id) {
  const m = await API.get('/members/' + id);
  UI.showModal('Edit member', memberForm(m));
}

async function viewMember(id) {
  const m = await API.get('/members/' + id);
  UI.showModal(m.name, `
    <p style="font-size:12px;color:var(--text2);margin-bottom:1rem">ID: ${m.member_id} · Joined: ${UI.formatDate(m.joined_date)}</p>
    <p style="margin-bottom:4px"><strong>Phone:</strong> ${m.phone || '—'}</p>
    <p style="margin-bottom:1rem"><strong>Email:</strong> ${m.email || '—'}</p>
    <div class="card-title" style="margin-bottom:8px">Loan history (${m.loans.length})</div>
    ${m.loans.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Book</th><th>Issued</th><th>Due</th><th>Returned</th></tr></thead>
      <tbody>${m.loans.map(l => `<tr>
        <td>${l.title}</td>
        <td>${UI.formatDate(l.issue_date)}</td>
        <td>${UI.formatDate(l.due_date)}</td>
        <td>${UI.formatDate(l.return_date)}</td>
      </tr>`).join('')}</tbody>
    </table></div>` : '<p style="color:var(--text2);font-size:13px">No loans yet</p>'}
    <div class="card-title" style="margin:1rem 0 8px">Fines</div>
    ${m.fines.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Amount</th><th>Reason</th><th>Status</th><th>Date</th></tr></thead>
      <tbody>${m.fines.map(f => `<tr>
        <td>${UI.formatCurrency(f.amount)}</td>
        <td>${f.reason || '—'}</td>
        <td>${f.paid ? UI.badge('Paid', 'green') : UI.badge('Unpaid', 'red')}</td>
        <td>${UI.formatDate(f.created_date)}</td>
      </tr>`).join('')}</tbody>
    </table></div>` : '<p style="color:var(--text2);font-size:13px">No fines</p>'}`);
}

async function submitAddMember() {
  const data = { name: document.getElementById('f-name').value, phone: document.getElementById('f-phone').value, email: document.getElementById('f-email').value, address: document.getElementById('f-address').value };
  try { const r = await API.post('/members', data); UI.toast(`Member registered — ID: ${r.member_id}`); UI.closeModal(); await searchMembers(); }
  catch (e) { UI.toast(e.message, 'error'); }
}

async function submitEditMember(id) {
  const data = { name: document.getElementById('f-name').value, phone: document.getElementById('f-phone').value, email: document.getElementById('f-email').value, address: document.getElementById('f-address').value };
  try { await API.put('/members/' + id, data); UI.toast('Member updated!'); UI.closeModal(); await searchMembers(); }
  catch (e) { UI.toast(e.message, 'error'); }
}

async function deleteMember(id, name) {
  if (!confirm(`Delete member "${name}"?`)) return;
  try { await API.delete('/members/' + id); UI.toast('Member deleted'); await searchMembers(); }
  catch (e) { UI.toast(e.message, 'error'); }
}
