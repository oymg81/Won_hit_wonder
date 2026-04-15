// ── API Config ─────────────────────────────────────
const API_BASE = 'http://localhost:3001/api';

// ── Session (persisted via localStorage if Remember Me) ─
const session = {
  token: localStorage.getItem('whw_token') || null,
  user:  JSON.parse(localStorage.getItem('whw_user') || 'null')
};

// ── Contest Timer ───────────────────────────────────
let timerInterval = null;
const CONTEST_END = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // 5 days from now

function startContestTimer() {
  function tick() {
    const now  = new Date();
    const diff = CONTEST_END - now;
    if (diff <= 0) {
      clearInterval(timerInterval);
      const el = document.getElementById('contest-timer');
      if (el) el.textContent = 'Closed';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);
    const fmt = (n) => String(n).padStart(2, '0');
    const label = d > 0
      ? `${d}d ${fmt(h)}:${fmt(m)}:${fmt(s)}`
      : `${fmt(h)}:${fmt(m)}:${fmt(s)}`;
    const el = document.getElementById('contest-timer');
    if (el) el.textContent = label;
    const cd = document.getElementById('submit-countdown');
    if (cd) cd.textContent = d > 0 ? `${d} day${d !== 1 ? 's' : ''}` : `${fmt(h)}h ${fmt(m)}m`;
  }
  tick();
  timerInterval = setInterval(tick, 1000);
}

// Mock Data for the Feed
const feedSubmissions = [
  {
    id: 1,
    user: 'johndoe_beats',
    avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=random',
    title: 'Midnight Lo-Fi',
    votes: 124,
    media: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop',
    hasVoted: false
  },
  {
    id: 2,
    user: 'sarah_music',
    avatar: 'https://ui-avatars.com/api/?name=Sarah&background=random',
    title: 'Acoustic Cover - Shape of You',
    votes: 89,
    media: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=300&fit=crop',
    hasVoted: true
  },
  {
    id: 3,
    user: 'dj_nexus',
    avatar: 'https://ui-avatars.com/api/?name=Nexus&background=random',
    title: 'Cyberpunk Drop',
    votes: 342,
    media: 'https://images.unsplash.com/photo-1520038410233-7141be7b6f97?w=400&h=300&fit=crop',
    hasVoted: false
  }
];

// ── App Initialization ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Auto-login if Remember Me session exists
  if (session.token && session.user) {
    const emailEl = document.getElementById('login-email');
    const passEl  = document.getElementById('login-password');
    if (emailEl) emailEl.value = session.user.email || '';
    document.getElementById('bottom-nav').classList.remove('hidden');
    navigateTo('view-home', document.querySelector('.bottom-nav .nav-item:first-child'));
    updateProfileUI();
    renderFeed();
    startContestTimer();
  }

  // ── Login Form ────────────────────────────────────
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn      = loginForm.querySelector('button[type="submit"]');
      const email    = document.getElementById('login-email').value.trim();
      const pass     = document.getElementById('login-password').value;
      const remember = document.getElementById('remember-me')?.checked;

      btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i>';
      btn.disabled  = true;

      try {
        const res  = await fetch(`${API_BASE}/auth/login`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ email, password: pass }),
        });
        const data = await res.json();

        if (!res.ok) {
          showMobileToast(data.error || 'Invalid credentials.');
          btn.innerHTML = 'Sign In';
          btn.disabled  = false;
          return;
        }

        session.token = data.token;
        session.user  = data.user;

        // Remember Me — persist to localStorage
        if (remember) {
          localStorage.setItem('whw_token', data.token);
          localStorage.setItem('whw_user',  JSON.stringify(data.user));
        }

        showMobileToast(`Welcome back, ${data.user.name}! 🎤`);
        updateProfileUI();

        // Pre-fetch the first active contest for submission linking
        try {
          const cRes  = await fetch(`${API_BASE}/contests`);
          const cData = await cRes.json();
          const active = (cData.contests || []).find(c => c.status === 'Active');
          if (active) {
            window._activeContestId = active.id;
            const nameEl = document.getElementById('home-contest-name');
            if (nameEl) nameEl.textContent = active.title;
            const submitName = document.getElementById('submit-contest-name');
            if (submitName) submitName.textContent = active.title;
          }
        } catch (_) {}

        setTimeout(() => {
          document.getElementById('bottom-nav').classList.remove('hidden');
          navigateTo('view-home', document.querySelector('.bottom-nav .nav-item:first-child'));
          renderFeed();
          startContestTimer();
        }, 500);

      } catch (err) {
        showMobileToast('Cannot reach server. Is the backend running?');
        btn.innerHTML = 'Sign In';
        btn.disabled  = false;
      }
    });
  }

  // ── Register Form ─────────────────────────────────
});

// ── Multi-Step Registration ─────────────────────────
function goToStep2() {
  const first = document.getElementById('reg-firstname')?.value.trim();
  const last  = document.getElementById('reg-lastname')?.value.trim();
  const email = document.getElementById('reg-email')?.value.trim();
  const dob   = document.getElementById('reg-dob')?.value;
  const phone = document.getElementById('reg-phone')?.value.trim();

  if (!first || !last) { showMobileToast('Enter your first and last name.'); return; }
  if (!dob)            { showMobileToast('Enter your date of birth.'); return; }
  if (!email)          { showMobileToast('Enter a valid email address.'); return; }
  if (!phone)          { showMobileToast('Enter your phone number.'); return; }

  document.getElementById('register-step-1').style.display = 'none';
  document.getElementById('register-step-2').style.display = 'block';
  document.getElementById('step-line').style.width  = '100%';
  document.getElementById('step-dot-2').style.background = 'var(--primary)';
  document.getElementById('step-dot-2').style.color = '#fff';
}

function goToStep1() {
  document.getElementById('register-step-2').style.display = 'none';
  document.getElementById('register-step-1').style.display = 'block';
  document.getElementById('step-line').style.width  = '0%';
  document.getElementById('step-dot-2').style.background = 'var(--border-color)';
  document.getElementById('step-dot-2').style.color = 'var(--text-muted)';
}

function checkPasswordStrength(value) {
  const hasLength  = value.length >= 8;
  const hasUpper   = /[A-Z]/.test(value);
  const hasNumber  = /[0-9]/.test(value);
  const hasSpecial = /[!@#$%^&*]/.test(value);
  const score = [hasLength, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

  const colors = ['', '#ef4444', '#f97316', '#facc15', '#10b981'];
  for (let i = 1; i <= 4; i++) {
    const bar = document.getElementById(`sb${i}`);
    if (bar) bar.style.background = i <= score ? colors[score] : 'var(--border-color)';
  }

  const style = (ok) => ok ? 'color:#10b981;' : 'color:var(--text-muted);';
  const el = (id) => document.getElementById(id);
  if (el('req-length'))  el('req-length').style.cssText  = style(hasLength);
  if (el('req-upper'))   el('req-upper').style.cssText   = style(hasUpper);
  if (el('req-number'))  el('req-number').style.cssText  = style(hasNumber);
  if (el('req-special')) el('req-special').style.cssText = style(hasSpecial);
}

async function submitRegistration() {
  const first   = document.getElementById('reg-firstname')?.value.trim();
  const last    = document.getElementById('reg-lastname')?.value.trim();
  const email   = document.getElementById('reg-email')?.value.trim();
  const dob     = document.getElementById('reg-dob')?.value;
  const phone   = document.getElementById('reg-phone')?.value.trim();
  const pass    = document.getElementById('reg-password')?.value;
  const confirm = document.getElementById('reg-confirm')?.value;
  const terms   = document.getElementById('reg-terms')?.checked;
  const btn     = document.getElementById('reg-submit-btn');

  if (pass !== confirm) { showMobileToast('Passwords do not match.'); return; }
  if (pass.length < 8)  { showMobileToast('Password must be at least 8 characters.'); return; }
  if (!/[A-Z]/.test(pass)) { showMobileToast('Password needs at least one uppercase letter.'); return; }
  if (!/[0-9]/.test(pass)) { showMobileToast('Password needs at least one number.'); return; }
  if (!terms) { showMobileToast('Please accept the Terms & Conditions.'); return; }

  btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i>';
  btn.disabled  = true;

  try {
    const res  = await fetch(`${API_BASE}/auth/register`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        name:  `${first} ${last}`,
        email,
        password: pass,
        phone,
        dateOfBirth: dob
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      showMobileToast(data.error || 'Registration failed.');
      btn.innerHTML = 'Create Account';
      btn.disabled  = false;
      return;
    }

    session.token = data.token;
    session.user  = data.user;
    showMobileToast(`Account created! Welcome, ${first}! 🎤`);
    updateProfileUI();

    // Pre-fetch active contest
    try {
      const cRes  = await fetch(`${API_BASE}/contests`);
      const cData = await cRes.json();
      const active = (cData.contests || []).find(c => c.status === 'Active');
      if (active) {
        window._activeContestId = active.id;
        const nameEl = document.getElementById('home-contest-name');
        if (nameEl) nameEl.textContent = active.title;
      }
    } catch(_) {}

    setTimeout(() => {
      document.getElementById('bottom-nav').classList.remove('hidden');
      navigateTo('view-home', document.querySelector('.bottom-nav .nav-item:first-child'));
      renderFeed();
      startContestTimer();
    }, 700);

  } catch (err) {
    showMobileToast('Cannot reach server. Is the backend running?');
    btn.innerHTML = 'Create Account';
    btn.disabled  = false;
  }
}

// ── Profile UI update from session ─────────────────
function updateProfileUI() {
  if (!session.user) return;
  const nameEl = document.getElementById('profile-name');
  if (nameEl) nameEl.textContent = session.user.name || 'you_user';
  const avatarEl = document.getElementById('profile-avatar');
  if (avatarEl && session.user.name) {
    avatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user.name)}&background=4361EE&color=fff&size=80`;
  }
}

// ── Sign Out ────────────────────────────────────────
function signOut() {
  localStorage.removeItem('whw_token');
  localStorage.removeItem('whw_user');
  session.token = null;
  session.user  = null;
  clearInterval(timerInterval);
  document.getElementById('bottom-nav').classList.add('hidden');
  navigateTo('view-login');
  showMobileToast('Signed out successfully.');
}

// ── Legal Modal ─────────────────────────────────────
function showLegalModal() {
  const m = document.getElementById('legal-modal');
  if (m) { m.style.display = 'flex'; }
}
function closeLegalModal() {
  const m = document.getElementById('legal-modal');
  if (m) { m.style.display = 'none'; }
}

// ── Song Choice Selector ────────────────────────────
let selectedSong = 1;
function selectSong(n) {
  selectedSong = n;
  [1, 2, 3].forEach(i => {
    const card  = document.getElementById(`song-opt-${i}`);
    const check = document.getElementById(`check-${i}`);
    if (!card || !check) return;
    if (i === n) {
      card.classList.add('active-choice');
      check.className = 'ph-fill ph-check-circle';
      check.style.color = 'var(--primary)';
    } else {
      card.classList.remove('active-choice');
      check.className = 'ph ph-circle';
      check.style.color = 'var(--text-muted)';
    }
  });
}

// ── Share Submission (Web Share API) ───────────────
function shareSubmission() {
  if (navigator.share) {
    navigator.share({
      title: 'Won Hit Wonder',
      text: 'Check out this awesome submission on Won Hit Wonder!',
      url: window.location.href,
    }).catch(() => {});
  } else {
    showMobileToast('Share not supported on this browser.');
  }
}

// View Navigation Logic
function navigateTo(viewId, navElement = null) {
  // Hide all views
  const views = document.querySelectorAll('.view');
  views.forEach(view => {
    view.classList.remove('active-view');
  });
  
  // Show target view
  const targetView = document.getElementById(viewId);
  if (targetView) {
    targetView.classList.add('active-view');
  }
  
  // Update Bottom Nav if applicable
  if (navElement) {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(el => el.classList.remove('active'));
    navElement.classList.add('active');
  }
}

// Render Feed Data
let currentlyPlayingId = null;

function buildPostCard(sub) {
  const isVoted  = sub.hasVoted ? 'voted' : '';
  const voteIcon = sub.hasVoted ? 'ph-fill ph-heart' : 'ph ph-heart';
  const avatar   = sub.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(sub.user)}&background=random`;
  const media    = sub.media  || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop';

  return `
    <div class="post-card" id="card-${sub.id}">
      <div class="post-header">
        <img src="${avatar}" class="avatar-sm" alt="${sub.user}">
        <div class="post-user">
          <h4>${sub.user}</h4>
          <span>${sub.title}</span>
        </div>
        <button class="icon-btn" onclick="openActionSheet()"><i class="ph ph-dots-three"></i></button>
      </div>
      
      <div class="media-container" id="media-${sub.id}">
        <img src="${media}" class="media-thumbnail" alt="Track Art">
        <div class="playing-overlay" id="overlay-${sub.id}"></div>
        <button class="play-btn" id="play-btn-${sub.id}" onclick="togglePlay('${sub.id}')">
          <i class="ph-fill ph-play" id="play-icon-${sub.id}"></i>
        </button>
      </div>
      
      <div class="post-actions">
        <div class="action-left">
          <button class="action-btn ${isVoted}" onclick="toggleVote(this, '${sub.id}')">
            <i class="${voteIcon}"></i>
            <span class="vote-count">${sub.votes || 0}</span>
          </button>
          <button class="action-btn" onclick="openCommentModal()"><i class="ph ph-chat-circle"></i></button>
        </div>
        <div style="display:flex;gap:.25rem;">
          <button class="action-btn" onclick="shareSubmission()"><i class="ph ph-share-network"></i></button>
          <button class="action-btn" style="color:var(--danger);" onclick="deleteSubmission('${sub.id}')" title="Delete">
            <i class="ph ph-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

async function renderFeed(data = null) {
  const container = document.getElementById('feed-container');
  if (!container) return;

  // Show skeleton loader
  container.innerHTML = `
    <div style="padding: 1rem; text-align: center; color: var(--text-muted); opacity: 0.6;">
      <i class="ph ph-spinner ph-spin" style="font-size: 2rem;"></i>
      <p style="margin-top: 0.5rem; font-size: 0.9rem;">Loading feed...</p>
    </div>
  `;

  try {
    const res  = await fetch(`${API_BASE}/submissions`);
    const resData = await res.json();

    const backendSubs = resData.submissions || [];
    backendSubs.forEach(s => { if (s.hasVoted === undefined) s.hasVoted = false; });

    const backendIds = new Set(backendSubs.map(s => String(s.id)));
    const localOnly  = feedSubmissions.filter(s => !backendIds.has(String(s.id)));
    const combined   = [...localOnly, ...backendSubs];

    feedSubmissions.length = 0;
    combined.forEach(s => feedSubmissions.push(s));

    if (combined.length === 0) {
      container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">No submissions yet. Be the first!</div>`;
      return;
    }

    container.innerHTML = combined.map(buildPostCard).join('');

  } catch (err) {
    console.warn('[Feed] Backend unreachable, using local data.');
    if (feedSubmissions.length > 0) {
      container.innerHTML = feedSubmissions.map(buildPostCard).join('');
    } else {
      container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Could not load feed. Is the backend running?</div>`;
    }
  }
}

// ── Feed Filter & Sort ──────────────────────────────
function filterFeed(query) {
  const sortMode = document.getElementById('feed-sort')?.value || 'popular';
  let filtered = [...feedSubmissions];

  // Text filter
  if (query && query.trim()) {
    const q = query.toLowerCase();
    filtered = filtered.filter(s =>
      (s.title || '').toLowerCase().includes(q) ||
      (s.user  || '').toLowerCase().includes(q)
    );
  }

  // Sort
  if (sortMode === 'popular')  filtered.sort((a, b) => (b.votes || 0) - (a.votes || 0));
  if (sortMode === 'least')    filtered.sort((a, b) => (a.votes || 0) - (b.votes || 0));
  if (sortMode === 'recent')   filtered.reverse();
  if (sortMode === 'novotes')  filtered = filtered.filter(s => (s.votes || 0) === 0);

  const container = document.getElementById('feed-container');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<div style="padding:2rem;text-align:center;color:var(--text-muted);">No results found.</div>`;
    return;
  }
  container.innerHTML = filtered.map(buildPostCard).join('');
}

// ── Delete Submission from Feed ─────────────────────
function deleteSubmission(id) {
  const card = document.getElementById(`card-${id}`);
  if (card) {
    card.style.transition = 'all .3s ease';
    card.style.opacity    = '0';
    card.style.transform  = 'translateX(30px)';
    setTimeout(() => {
      const idx = feedSubmissions.findIndex(s => String(s.id) === String(id));
      if (idx > -1) feedSubmissions.splice(idx, 1);
      card.remove();
      showMobileToast('Submission removed.');
    }, 300);
  }
}


// Interaction: Vote Toggle
function togglePlay(id) {
  const icon = document.getElementById(`play-icon-${id}`);
  const btn = document.getElementById(`play-btn-${id}`);
  const overlay = document.getElementById(`overlay-${id}`);
  if (!icon || !btn || !overlay) return;

  const isPlaying = btn.classList.contains('playing');

  // Stop whatever was previously playing
  if (currentlyPlayingId && currentlyPlayingId !== id) {
    const prevIcon = document.getElementById(`play-icon-${currentlyPlayingId}`);
    const prevBtn = document.getElementById(`play-btn-${currentlyPlayingId}`);
    const prevOverlay = document.getElementById(`overlay-${currentlyPlayingId}`);
    if (prevIcon) prevIcon.className = 'ph-fill ph-play';
    if (prevBtn) prevBtn.classList.remove('playing');
    if (prevOverlay) prevOverlay.classList.remove('active');
  }

  if (isPlaying) {
    // Pause
    icon.className = 'ph-fill ph-play';
    btn.classList.remove('playing');
    overlay.classList.remove('active');
    currentlyPlayingId = null;
  } else {
    // Play
    icon.className = 'ph-fill ph-pause';
    btn.classList.add('playing');
    overlay.classList.add('active');
    currentlyPlayingId = id;
  }
}

// Interaction: Vote Toggle (wired to backend)
async function toggleVote(buttonElement, id) {
  const isVoted   = buttonElement.classList.contains('voted');
  const icon      = buttonElement.querySelector('i');
  const countSpan = buttonElement.querySelector('.vote-count');
  let   count     = parseInt(countSpan.textContent);

  // Optimistic UI update first
  if (isVoted) {
    buttonElement.classList.remove('voted');
    icon.className      = 'ph ph-heart';
    countSpan.textContent = count - 1;
  } else {
    buttonElement.classList.add('voted');
    icon.className      = 'ph-fill ph-heart';
    countSpan.textContent = count + 1;
  }

  // Sync with backend (only when adding a vote, not removing — Phase 2 will track per user)
  if (!isVoted) {
    try {
      await fetch(`${API_BASE}/submissions/${id}/vote`, { method: 'POST' });
    } catch (err) {
      // Silent fail — optimistic UI already updated
    }
  }
}

// Interaction: Action Sheet (Three-dot menu)
function openActionSheet() {
  const sheet = document.getElementById('action-sheet');
  if(sheet) sheet.classList.add('active');
}

function closeActionSheet() {
  const sheet = document.getElementById('action-sheet');
  if(sheet) sheet.classList.remove('active');
}

// Mobile Toast (lightweight feedback)
function showMobileToast(message) {
  const toast = document.getElementById('mobile-toast');
  const msg = document.getElementById('mobile-toast-msg');
  if(!toast || !msg) return;
  msg.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

// Interaction: Submit Form Success
async function submitSuccess() {
  const submitBtn  = document.querySelector('.submit-form button');
  const titleInput = document.getElementById('submit-title');
  const descInput  = document.getElementById('submit-desc');
  const trackTitle = (titleInput && titleInput.value) ? titleInput.value : 'My Awesome Track';
  const desc       = (descInput  && descInput.value)  ? descInput.value  : '';

  // Determine contestId — use first contest from backend or fallback
  const contestId = window._activeContestId || null;

  submitBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Publishing...';
  submitBtn.disabled  = true;

  let newSub = null;

  try {
    const res  = await fetch(`${API_BASE}/submissions`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        contestId: contestId,
        user:  (session.user && session.user.name) ? session.user.name : 'you_user',
        title: trackTitle,
        description: desc,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      newSub = { ...data.submission, hasVoted: false };
      showMobileToast('Submission published!');
    } else {
      showMobileToast(data.error || 'Submission failed.');
    }
  } catch (err) {
    // Fallback: add locally if offline
    newSub = {
      id: `local-${Date.now()}`,
      user:  (session.user && session.user.name) ? session.user.name : 'you_user',
      title: trackTitle,
      votes: 0,
      media: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop',
      hasVoted: false
    };
    showMobileToast('Published locally (offline mode).');
  }

  submitBtn.innerHTML = '<i class="ph ph-check-circle"></i> Published!';
  submitBtn.style.background = 'var(--success)';

  setTimeout(() => {
    if (newSub) feedSubmissions.unshift(newSub);

    submitBtn.innerHTML = 'Publish Submission';
    submitBtn.style.background = '';
    submitBtn.disabled = false;
    if (titleInput) titleInput.value = '';
    if (descInput)  descInput.value  = '';

    const uploadZone = document.querySelector('.upload-zone');
    if (uploadZone) {
      uploadZone.innerHTML = `
        <div class="upload-icon"><i class="ph ph-upload-simple"></i></div>
        <h3>Upload Audio or Video</h3>
        <p>MP3, WAV, MP4 up to 50MB</p>
        <input type="file" id="file-upload" style="display: none;" accept="audio/*,video/*" onchange="handleFileSelect(this)">
        <button class="btn btn-outline btn-sm mt-3" onclick="document.getElementById('file-upload').click()">Select File</button>
      `;
    }

    renderFeed();
    navigateTo('view-home', document.querySelector('.bottom-nav .nav-item:first-child'));
  }, 1200);
}

// Interaction: File Selection Proxy
function handleFileSelect(input) {
  if (input.files && input.files[0]) {
    const fileName = input.files[0].name;
    const uploadZone = document.querySelector('.upload-zone');
    if(uploadZone) {
      uploadZone.innerHTML = `
        <div class="upload-icon" style="color: var(--success); background: rgba(16, 185, 129, 0.1);">
          <i class="ph-fill ph-file-audio"></i>
        </div>
        <h3 style="color: var(--success);">File Ready</h3>
        <p style="font-size: 0.85rem;">${fileName}</p>
        <button class="btn btn-outline btn-sm mt-3" onclick="document.getElementById('file-upload').click()">Change File</button>
      `;
    }
  }
}

// Interaction: Comment Modal Logic
function openCommentModal() {
  const modal = document.getElementById('comment-modal');
  if(modal) {
    modal.style.display = 'flex';
  }
}

function closeCommentModal() {
  const modal = document.getElementById('comment-modal');
  if(modal) {
    modal.style.display = 'none';
  }
}

function postComment() {
  const input = document.getElementById('comment-input');
  const commentList = document.getElementById('comment-list');
  
  if (input && input.value.trim() !== '') {
    const newComment = document.createElement('div');
    newComment.style.display = 'flex';
    newComment.style.gap = '0.5rem';
    newComment.style.alignItems = 'flex-start';
    
    newComment.innerHTML = `
      <img src="https://ui-avatars.com/api/?name=You&background=4361EE&color=fff" style="width:28px;height:28px;border-radius:50%;">
      <div><strong style="color:var(--primary);">you_user:</strong> ${input.value}</div>
    `;
    
    commentList.appendChild(newComment);
    input.value = '';
    
    // Auto-scroll to bottom
    commentList.scrollTop = commentList.scrollHeight;
  }
}
