// Admin-side API base
const ADMIN_API = 'http://localhost:3001/api';

// ── Admin Auth (localStorage) ─────────────────────────
const ADMIN_CREDS = { email: 'admin@wonhitwonder.com', password: 'admin123' };

function adminLogin() {
  const email    = document.getElementById('admin-email')?.value.trim();
  const password = document.getElementById('admin-password')?.value;
  const remember = document.getElementById('admin-remember')?.checked;
  const btn      = document.getElementById('admin-login-btn');
  const errEl    = document.getElementById('admin-login-err');

  if (email !== ADMIN_CREDS.email || password !== ADMIN_CREDS.password) {
    errEl.textContent = 'Invalid email or password.';
    errEl.style.display = 'block';
    return;
  }

  errEl.style.display = 'none';
  btn.textContent = 'Signing in…';

  if (remember) {
    localStorage.setItem('whw_admin_auth', '1');
    localStorage.setItem('whw_admin_email', email);
  }

  setTimeout(() => {
    const gate = document.getElementById('admin-login-gate');
    if (gate) {
      gate.style.transition = 'opacity .4s';
      gate.style.opacity    = '0';
      setTimeout(() => { gate.style.display = 'none'; }, 400);
    }
    const nameEl = document.getElementById('sidebar-admin-name');
    if (nameEl) nameEl.textContent = 'System Admin';
  }, 600);
}

function adminLogout() {
  localStorage.removeItem('whw_admin_auth');
  localStorage.removeItem('whw_admin_email');
  const gate = document.getElementById('admin-login-gate');
  if (gate) {
    gate.style.opacity = '0';
    gate.style.display = 'flex';
    requestAnimationFrame(() => {
      gate.style.transition = 'opacity .3s';
      gate.style.opacity    = '1';
    });
    const btn = document.getElementById('admin-login-btn');
    if (btn) btn.textContent = 'Sign In to Dashboard';
    const emailEl = document.getElementById('admin-email');
    if (emailEl) emailEl.value = '';
    const passEl = document.getElementById('admin-password');
    if (passEl) passEl.value = '';
  }
}

// ── User Search/Filter ─────────────────────────────────
function filterUsers(query) {
  const role  = document.getElementById('user-filter')?.value || 'all';
  const rows  = document.querySelectorAll('#users-table-body tr');
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    const matchQ = !query || text.includes(query.toLowerCase());
    const matchR = role === 'all' || text.includes(role.toLowerCase());
    row.style.display = (matchQ && matchR) ? '' : 'none';
  });
}

// ── Archive User ───────────────────────────────────────
function archiveUser(rowId) {
  const row = document.getElementById(rowId);
  if (!row) return;
  row.style.transition = 'all .3s ease';
  row.style.opacity    = '0';
  row.style.transform  = 'translateX(20px)';
  setTimeout(() => {
    row.remove();
    showToast('User account archived.');
  }, 300);
}

// ── Winners Search ─────────────────────────────────────
function filterWinners(query) {
  const rows = document.querySelectorAll('#winners-table-body tr');
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = !query || text.includes(query.toLowerCase()) ? '' : 'none';
  });
}

// Local state (will be populated from API)
let activeContests  = [];
let pendingReports  = [];

// Wait for DOM to load, then fetch real data
document.addEventListener('DOMContentLoaded', async () => {
  // Auto-login if "Remember Me" was set
  if (localStorage.getItem('whw_admin_auth') === '1') {
    const gate = document.getElementById('admin-login-gate');
    if (gate) gate.style.display = 'none';
  }

  await Promise.all([loadContests(), loadReports()]);
  setupInteractions();
});


async function loadContests() {
  try {
    const res  = await fetch(`${ADMIN_API}/contests`);
    const data = await res.json();
    activeContests = data.contests || [];
  } catch (e) {
    console.warn('Could not load contests from API, using empty state.');
  }
  renderContests();
  // Sync metric card
  const counter = document.querySelector('.metric-card:nth-child(3) .metric-value');
  if (counter) counter.textContent = activeContests.filter(c => c.status === 'Active').length;
}

async function loadReports() {
  try {
    const res  = await fetch(`${ADMIN_API}/reports`);
    const data = await res.json();
    pendingReports = data.reports || [];
  } catch (e) {
    console.warn('Could not load reports from API, using empty state.');
  }
  renderReports();
  // Sync badge + metric
  const badge   = document.querySelector('.badge');
  const counter = document.querySelector('.metric-card:nth-child(4) .metric-value');
  if (badge)   badge.textContent   = pendingReports.length;
  if (counter) counter.textContent = pendingReports.length;
}

function renderContests() {
  const tableBody = document.getElementById('contests-table-body');

  if (!tableBody) return;

  let html = '';

  activeContests.forEach(contest => {
    const statusClass = contest.status === 'Active' ? 'status-active' : 'status-pending';
    const thumb = contest.thumbnail || `https://ui-avatars.com/api/?name=${encodeURIComponent(contest.title)}&background=4361EE&color=fff&size=40`;

    html += `
      <tr>
        <td>
          <div class="contest-info">
            <img src="${thumb}" alt="${contest.title}" class="contest-thumb" />
            <div class="contest-details">
              <h4>${contest.title}</h4>
              <span>${contest.category}</span>
            </div>
          </div>
        </td>
        <td><strong>${contest.submissions}</strong> entries</td>
        <td><span class="status ${statusClass}">${contest.status}</span></td>
        <td>${contest.timeLeft || '—'}</td>
      </tr>
    `;
  });

  tableBody.innerHTML = html;
  renderContestsFull(); // Also sync the Contests Manager view
}

function renderContestsFull() {
  const tableBody = document.getElementById('contests-full-table-body');
  if (!tableBody) return;

  if (activeContests.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-muted);">No contests yet. Create the first one!</td></tr>';
    return;
  }

  tableBody.innerHTML = activeContests.map(contest => {
    const statusClass = contest.status === 'Active' ? 'status-active' : 'status-pending';
    const thumb = contest.thumbnail || `https://ui-avatars.com/api/?name=${encodeURIComponent(contest.title)}&background=4361EE&color=fff&size=40`;
    return `
      <tr>
        <td>
          <div class="contest-info">
            <img src="${thumb}" alt="${contest.title}" class="contest-thumb"/>
            <div class="contest-details"><h4>${contest.title}</h4></div>
          </div>
        </td>
        <td>${contest.category}</td>
        <td><strong>${contest.submissions || 0}</strong> entries</td>
        <td><span class="status ${statusClass}">${contest.status}</span></td>
        <td>${contest.timeLeft || '—'}</td>
      </tr>
    `;
  }).join('');
}

function renderReports() {
  const reportsTableBody = document.getElementById('reports-table-body');

  if (!reportsTableBody) return;

  let html = '';

  if (pendingReports.length === 0) {
    reportsTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No pending reports! 🎉</td></tr>';
    return;
  }

  pendingReports.forEach(report => {
    html += `
      <tr id="report-row-${report.id}">
        <td>
          <div class="contest-details">
            <h4>${report.submissionTitle}</h4>
            <span>by ${report.user}</span>
          </div>
        </td>
        <td>${report.reporter}</td>
        <td>
          <span style="color: ${report.urgency === 'high' ? 'var(--danger)' : 'var(--warning)'}">
            ${report.reason}
          </span>
        </td>
        <td>
          <div style="display: flex; gap: 0.5rem;">
            <button class="action-btn" onclick="openReportModal(${report.id})">Review</button>
            <button class="action-btn danger" onclick="dismissReport(${report.id})"><i class="ph ph-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  });

  reportsTableBody.innerHTML = html;
}

function dismissReport(id) {
  const row = document.getElementById(`report-row-${id}`);
  if (row) {
    row.style.opacity    = '0';
    row.style.transform  = 'translateX(20px)';
    row.style.transition = 'all 0.3s ease';

    setTimeout(async () => {
      // Remove locally
      const idx = pendingReports.findIndex(r => r.id === id);
      if (idx > -1) pendingReports.splice(idx, 1);

      // DELETE on backend
      try {
        await fetch(`${ADMIN_API}/reports/${id}`, { method: 'DELETE' });
      } catch (e) { /* silent fail */ }

      renderReports();

      const counter = document.querySelector('.metric-card:nth-child(4) .metric-value');
      if (counter) counter.textContent = pendingReports.length;
      const badge = document.querySelector('.badge');
      if (badge) badge.textContent = pendingReports.length;
    }, 300);
  }
}

window.switchView = function(targetId) {
  const navItems = document.querySelectorAll('.nav-item');
  const viewContents = document.querySelectorAll('.view-content');
  
  // Hide all views and show target
  viewContents.forEach(view => {
    view.style.display = 'none';
  });
  
  const activeView = document.getElementById(targetId);
  if (activeView) {
    activeView.style.display = 'block';
  }
  
  // Sync the sidebar nav highlighting
  navItems.forEach(nav => {
    nav.classList.remove('active');
    if(nav.getAttribute('data-target') === targetId) {
      nav.classList.add('active');
    }
  });
};

function setupInteractions() {
  const navItems = document.querySelectorAll('.nav-item');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('data-target');
      if (targetId) {
        window.switchView(targetId);
      }
    });
  });
}

/* ==================================
   MODAL LOGIC
   ================================== */
function openModal(type, data = null) {
  const globalModal = document.getElementById('global-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalFooter = document.getElementById('modal-footer');
  if (!globalModal) return;

  if (type === 'new-contest-modal') {
    modalTitle.textContent = 'Create New Contest';
    modalBody.innerHTML = `
      <div class="form-group">
        <label>Contest Title</label>
        <input type="text" id="new-contest-title" placeholder="e.g. Winter Beats 2025" required>
      </div>
      <div class="form-group">
        <label>Category</label>
        <select id="new-contest-category">
          <option>Pop / Electronic</option>
          <option>Hip-Hop</option>
          <option>Rock / Indie</option>
          <option>R&B / Soul</option>
        </select>
      </div>
      <div class="form-group">
        <label>End Date</label>
        <input type="date" id="new-contest-date" required>
      </div>
    `;
    modalFooter.innerHTML = `
      <button class="action-btn" onclick="closeModal()">Cancel</button>
      <button class="primary-btn" onclick="saveNewContest()"><i class="ph ph-check"></i> Launch Contest</button>
    `;
  }

  globalModal.style.display = 'flex';
  setTimeout(() => {
    globalModal.classList.add('active');
  }, 10);
}

function closeModal() {
  const globalModal = document.getElementById('global-modal');
  if (!globalModal) return;
  globalModal.classList.remove('active');
  setTimeout(() => {
    globalModal.style.display = 'none';
  }, 300);
}

async function saveNewContest() {
  const titleInput = document.getElementById('new-contest-title');
  const catInput   = document.getElementById('new-contest-category');
  const dateInput  = document.getElementById('new-contest-date');

  const title    = titleInput ? titleInput.value.trim() : 'New Contest';
  const category = catInput   ? catInput.value          : 'Pop / Electronic';
  const timeLeft = (dateInput && dateInput.value) ? 'Closing soon' : '30 days';

  closeModal();

  try {
    const res  = await fetch(`${ADMIN_API}/contests`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ title: title || 'New Contest', category, timeLeft }),
    });
    const data = await res.json();
    if (res.ok) {
      activeContests.unshift(data.contest);
      renderContests();
      const counter = document.querySelector('.metric-card:nth-child(3) .metric-value');
      if (counter) counter.textContent = activeContests.filter(c => c.status === 'Active').length;
      setTimeout(() => showToast('Contest launched successfully!'), 300);
    } else {
      setTimeout(() => showToast(data.error || 'Could not create contest.'), 300);
    }
  } catch (err) {
    // Offline fallback
    activeContests.unshift({ id: Date.now(), title: title || 'New Contest', category, submissions: 0, status: 'Active', timeLeft });
    renderContests();
    setTimeout(() => showToast('Contest launched (offline mode).'), 300);
  }
}

function openReportModal(id) {
  const report = pendingReports.find(r => r.id === id);
  if (!report) return;

  const globalModal = document.getElementById('global-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalFooter = document.getElementById('modal-footer');

  modalTitle.textContent = 'Review Submission';
  modalBody.innerHTML = `
    <div style="margin-bottom: 1rem; padding: 1rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
      <h4 style="margin-bottom: 0.5rem; color: var(--text-main);">${report.submissionTitle}</h4>
      <p style="font-size: 0.85rem; color: var(--text-muted);">Reported by ${report.reporter}</p>
    </div>
    
    <div class="form-group">
      <label>Reason for Flagging</label>
      <p style="color: ${report.urgency === 'high' ? 'var(--danger)' : 'var(--warning)'}; font-weight: 500;">
        ${report.reason}
      </p>
    </div>
    
    <div class="form-group">
      <label>Moderator Auto-Notes</label>
      <textarea rows="3" placeholder="Add notes before taking action..."></textarea>
    </div>
  `;
  modalFooter.innerHTML = `
    <button class="action-btn" onclick="closeModal()">Close</button>
    <button class="primary-btn" style="background-color: var(--danger);" onclick="banContent(${id})">Remove Content</button>
  `;

  globalModal.style.display = 'flex';
  setTimeout(() => {
    globalModal.classList.add('active');
  }, 10);
}

function banContent(id) {
  closeModal();
  setTimeout(() => {
    dismissReport(id);
    showToast("Content successfully removed.");
  }, 300);
}

/* ==================================
   TOAST NOTIFICATION LOGIC
   ================================== */
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}
