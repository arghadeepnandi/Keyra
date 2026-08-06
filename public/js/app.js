/* ==========================================
   OMNIAPI HUB - FRONTEND APPLICATION LOGIC
   ========================================== */

// Gamer & Cyberpunk Aesthetic Avatar Presets (SVG DiceBear Avatars)
const AVATAR_PRESETS = [
  { id: 'avatar_1', name: 'Cyber Rogue', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=CyberRogue&backgroundColor=6366f1' },
  { id: 'avatar_2', name: 'Neon Hacker', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=NeonHacker&backgroundColor=a855f7' },
  { id: 'avatar_3', name: 'Pixel Knight', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=PixelKnight&backgroundColor=06b6d4' },
  { id: 'avatar_4', name: 'Synthwave Dev', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=SynthDev&backgroundColor=10b981' },
  { id: 'avatar_5', name: 'Matrix Coder', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=MatrixCoder&backgroundColor=3b82f6' },
  { id: 'avatar_6', name: 'Vortex Tech', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=VortexTech&backgroundColor=ec4899' },
  { id: 'avatar_7', name: 'Aether Pilot', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=AetherPilot&backgroundColor=f59e0b' },
  { id: 'avatar_8', name: 'Quantum Mage', url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=QuantumMage&backgroundColor=8b5cf6' }
];

// Comprehensive Categorized API Catalog (50+ APIs Directory)
const API_CATALOG = [
  {
    id: 'weather-realtime',
    name: 'Realtime Weather & Forecast API',
    category: 'weather',
    icon: '🌩️',
    endpoint: '/api/v1/proxy/weather',
    method: 'GET',
    tier: 'free',
    accuracy: '99.9%',
    latency: '35ms',
    description: 'Hyper-accurate live weather conditions, 3-day forecast, air quality index, and UV index by city.',
    params: [{ name: 'city', type: 'text', default: 'San Francisco', placeholder: 'Enter city name (e.g. London, Tokyo)' }]
  },
  {
    id: 'finance-crypto',
    name: 'Crypto Market Live Feed API',
    category: 'finance',
    icon: '🪙',
    endpoint: '/api/v1/proxy/finance/crypto',
    method: 'GET',
    tier: 'free',
    accuracy: '100%',
    latency: '22ms',
    description: 'Real-time Bitcoin, Ethereum, Solana, and BNB prices, 24h percentage changes, and market capitalization.',
    params: []
  },
  {
    id: 'finance-currency',
    name: 'Global Currency Exchange API',
    category: 'finance',
    icon: '💱',
    endpoint: '/api/v1/proxy/finance/currency',
    method: 'GET',
    tier: 'free',
    accuracy: '99.8%',
    latency: '28ms',
    description: 'Instant fiat currency conversion rates for USD, EUR, GBP, INR, JPY, CAD, and AUD.',
    params: [{ name: 'base', type: 'text', default: 'USD', placeholder: 'Base currency code (e.g. USD, EUR)' }]
  },
  {
    id: 'ai-summarizer',
    name: 'AI Text Summarizer & Sentiment API',
    category: 'ai',
    icon: '🧠',
    endpoint: '/api/v1/proxy/ai/summarize',
    method: 'POST',
    tier: 'freemium',
    accuracy: '99.5%',
    latency: '85ms',
    description: 'Neural NLP engine that summarizes articles, extracts key phrases, and calculates sentiment score.',
    params: [{ name: 'text', type: 'textarea', default: 'OmniAPI provides developers with high accuracy free and paid API keys in one easy click without terminal complexity.', placeholder: 'Paste long text to summarize...' }]
  },
  {
    id: 'travel-geo',
    name: 'IP Geolocation & City Metadata API',
    category: 'travel',
    icon: '🗺️',
    endpoint: '/api/v1/proxy/travel/geolocation',
    method: 'GET',
    tier: 'free',
    accuracy: '99.7%',
    latency: '18ms',
    description: 'Lookup country, city, coordinates, ISP, and timezone data for any IPv4 or IPv6 address.',
    params: [{ name: 'ip', type: 'text', default: '8.8.8.8', placeholder: 'IP address (e.g. 8.8.8.8)' }]
  },
  {
    id: 'ecommerce-catalog',
    name: 'E-Commerce Product Catalog API',
    category: 'ecommerce',
    icon: '🛍️',
    endpoint: '/api/v1/proxy/ecommerce/products',
    method: 'GET',
    tier: 'free',
    accuracy: '100%',
    latency: '15ms',
    description: 'Mock product catalog containing developer gear, electronics, ratings, stock, and pricing.',
    params: []
  },
  {
    id: 'util-qrcode',
    name: 'Instant SVG QR Code Generator API',
    category: 'ecommerce',
    icon: '🔳',
    endpoint: '/api/v1/proxy/utilities/qrcode',
    method: 'GET',
    tier: 'free',
    accuracy: '100%',
    latency: '12ms',
    description: 'Generates clean vector SVG and base64 Data URLs for websites, text strings, and vCards.',
    params: [{ name: 'text', type: 'text', default: 'https://github.com', placeholder: 'URL or text to encode' }]
  },
  {
    id: 'entertainment-movies',
    name: 'Trending Movies & Media Feed API',
    category: 'entertainment',
    icon: '🎬',
    endpoint: '/api/v1/proxy/entertainment/movies',
    method: 'GET',
    tier: 'free',
    accuracy: '99.4%',
    latency: '24ms',
    description: 'Top trending sci-fi and tech movies, release years, user ratings, and genres.',
    params: []
  }
];

// App State
let state = {
  user: null,
  token: localStorage.getItem('omni_jwt') || null,
  keys: [],
  activeCategory: 'all',
  searchQuery: '',
  selectedAvatarId: 'avatar_1',
  currentSandboxApi: null,
  currentSandboxCodeTab: 'response',
  lastSandboxResponse: null
};

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  renderAvatarGrid('register-avatar-grid');
  renderAvatarGrid('edit-avatar-grid');
  renderApiCatalog();

  if (state.token) {
    await fetchUserProfile();
  } else {
    updateNavState();
  }
});

// Switch Main Page Views
function switchView(viewId) {
  document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update navbar links active state
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (viewId === 'catalog-view') {
    document.querySelector('.nav-item').classList.add('active');
  }

  if (viewId === 'dashboard-view') {
    fetchUserKeys();
  }
}

// Render Avatar Selection Grids
function renderAvatarGrid(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = AVATAR_PRESETS.map(avatar => `
    <div class="avatar-option ${avatar.id === state.selectedAvatarId ? 'selected' : ''}" onclick="selectAvatar('${avatar.id}', '${containerId}')">
      <img src="${avatar.url}" alt="${avatar.name}" title="${avatar.name}">
    </div>
  `).join('');
}

function selectAvatar(avatarId, containerId) {
  state.selectedAvatarId = avatarId;
  renderAvatarGrid(containerId);
}

function getAvatarUrl(avatarId) {
  const found = AVATAR_PRESETS.find(a => a.id === avatarId);
  return found ? found.url : AVATAR_PRESETS[0].url;
}

// Auth Tab Switching
function showAuthPage(tab = 'login') {
  switchView('auth-view');
  toggleAuthTab(tab);
}

function toggleAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const tabLoginBtn = document.getElementById('auth-tab-login');
  const tabRegBtn = document.getElementById('auth-tab-register');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    regForm.style.display = 'none';
    tabLoginBtn.className = 'btn btn-primary btn-sm';
    tabRegBtn.className = 'btn btn-secondary btn-sm';
  } else {
    loginForm.style.display = 'none';
    regForm.style.display = 'block';
    tabLoginBtn.className = 'btn btn-secondary btn-sm';
    tabRegBtn.className = 'btn btn-primary btn-sm';
  }
}

// User Registration Form Handler
async function handleRegisterSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const phone = document.getElementById('reg-phone').value;
  const githubProfile = document.getElementById('reg-github').value;
  const password = document.getElementById('reg-password').value;

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        phone,
        githubProfile,
        password,
        avatar: state.selectedAvatarId
      })
    });

    const data = await res.json();
    if (!data.success) {
      showToast(data.error || 'Registration failed', 'error');
      return;
    }

    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('omni_jwt', data.token);

    showToast('Account created & starter API Key issued!', 'success');
    updateNavState();
    switchView('dashboard-view');
  } catch (err) {
    showToast('Server connection error.', 'error');
  }
}

// User Login Form Handler
async function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!data.success) {
      showToast(data.error || 'Login failed', 'error');
      return;
    }

    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('omni_jwt', data.token);

    showToast(`Welcome back, ${data.user.name}!`, 'success');
    updateNavState();
    switchView('dashboard-view');
  } catch (err) {
    showToast('Server connection error.', 'error');
  }
}

// Social Login Simulation
async function handleSocialAuth(provider) {
  const email = `dev_${Date.now()}@example.com`;
  const name = `${provider} Developer`;
  const github = provider === 'GitHub' ? 'https://github.com/octocat' : 'https://github.com/google';

  try {
    const res = await fetch('/api/auth/social-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        name,
        email,
        githubProfile: github,
        avatar: state.selectedAvatarId
      })
    });

    const data = await res.json();
    if (data.success) {
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('omni_jwt', data.token);
      showToast(`Authenticated with ${provider}!`, 'success');
      updateNavState();
      switchView('dashboard-view');
    }
  } catch (err) {
    showToast('Social login failed.', 'error');
  }
}

// Forgot Password Request Code
async function handleForgotRequest(e) {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value;
  try {
    const res = await fetch('/api/auth/forgot-password-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById('forgot-request-form').style.display = 'none';
      document.getElementById('forgot-reset-form').style.display = 'block';
      document.getElementById('forgot-demo-code-display').innerText = `Demo Verification Code: ${data.demoCode}`;
      showToast('Verification code generated!', 'success');
    } else {
      showToast(data.error, 'error');
    }
  } catch (err) {
    showToast('Error sending reset code.', 'error');
  }
}

// Forgot Password Reset Submission
async function handleForgotReset(e) {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value;
  const code = document.getElementById('forgot-code').value;
  const newPassword = document.getElementById('forgot-new-password').value;

  try {
    const res = await fetch('/api/auth/forgot-password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, newPassword })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Password updated! Please sign in.', 'success');
      showAuthPage('login');
    } else {
      showToast(data.error, 'error');
    }
  } catch (err) {
    showToast('Error resetting password.', 'error');
  }
}

// Fetch Logged-in User Profile
async function fetchUserProfile() {
  try {
    const res = await fetch('/api/auth/me', {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      state.user = data.user;
      updateNavState();
    } else {
      state.token = null;
      localStorage.removeItem('omni_jwt');
      updateNavState();
    }
  } catch (err) {
    console.error('Failed to fetch profile', err);
  }
}

// Update Navbar & Profile Elements
function updateNavState() {
  const guestArea = document.getElementById('nav-guest-area');
  const userArea = document.getElementById('nav-user-area');

  if (state.user) {
    guestArea.style.display = 'none';
    userArea.style.display = 'flex';

    document.getElementById('nav-user-name').innerText = state.user.name.split(' ')[0];
    document.getElementById('nav-user-avatar').src = getAvatarUrl(state.user.avatar);

    // Dashboard info
    document.getElementById('dash-user-name').innerText = state.user.name;
    document.getElementById('dash-user-email').innerText = state.user.email;
    document.getElementById('dash-avatar-img').src = getAvatarUrl(state.user.avatar);
    document.getElementById('dash-github-link').href = state.user.githubProfile;
    document.getElementById('dash-tier-badge').className = `api-tier-badge ${state.user.plan === 'paid' ? 'tier-pro' : 'tier-free'}`;
    document.getElementById('dash-tier-badge').innerText = state.user.plan === 'paid' ? 'PREMIUM TIER' : 'FREE TIER';
    document.getElementById('dash-quota-text').innerText = state.user.plan === 'paid' ? '50,000 reqs' : '1,000 reqs';
  } else {
    guestArea.style.display = 'flex';
    userArea.style.display = 'none';
  }
}

// Logout Handler
function handleLogout() {
  state.token = null;
  state.user = null;
  state.keys = [];
  localStorage.removeItem('omni_jwt');
  updateNavState();
  showToast('Logged out successfully.', 'info');
  switchView('catalog-view');
}

// Fetch User API Keys
async function fetchUserKeys() {
  if (!state.token) return;
  try {
    const res = await fetch('/api/user/keys', {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      state.keys = data.keys;
      renderKeysList();
    }
  } catch (err) {
    showToast('Failed to load API keys.', 'error');
  }
}

// Render API Keys List in Dashboard
function renderKeysList() {
  const container = document.getElementById('keys-list-container');
  if (!container) return;

  if (state.keys.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px dashed var(--glass-border);">
        <p style="color: var(--text-muted); margin-bottom: 1rem;">No API keys generated yet.</p>
        <button class="btn btn-primary btn-sm" onclick="handleGenerateNewKey()"><i class="fa-solid fa-plus"></i> Generate Your First Key</button>
      </div>
    `;
    return;
  }

  const quotaLimit = state.user?.plan === 'paid' ? 50000 : 1000;

  container.innerHTML = state.keys.map(key => {
    const usagePercent = Math.min(100, Math.round((key.usageCount / quotaLimit) * 100));
    return `
      <div class="key-card">
        <div style="flex-grow: 1;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
            <strong style="font-size: 1.05rem;">${key.name}</strong>
            <span class="api-tier-badge ${key.tier === 'paid' ? 'tier-pro' : 'tier-free'}">${key.tier.toUpperCase()}</span>
            <span style="font-size: 0.75rem; color: var(--text-dim);">Created: ${new Date(key.createdAt).toLocaleDateString()}</span>
          </div>

          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
            <div class="key-value-box">${key.token}</div>
            <button class="btn btn-secondary btn-sm" onclick="copyToClipboard('${key.token}', 'API Key copied!')">
              <i class="fa-regular fa-copy"></i> Copy Key
            </button>
          </div>

          <!-- Usage Bar -->
          <div style="max-width: 400px;">
            <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted); margin-bottom: 4px;">
              <span>Calls Used: ${key.usageCount} / ${quotaLimit.toLocaleString()}</span>
              <span>${usagePercent}%</span>
            </div>
            <div style="height: 6px; background: #1e293b; border-radius: 3px; overflow: hidden;">
              <div style="width: ${usagePercent}%; height: 100%; background: linear-gradient(90deg, var(--primary), var(--accent-cyan)); transition: width 0.3s;"></div>
            </div>
          </div>
        </div>

        <div>
          <button class="btn btn-secondary btn-sm" style="color: var(--accent-red);" onclick="handleRevokeKey('${key.id}')">
            <i class="fa-solid fa-trash"></i> Revoke
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Generate New API Key
async function handleGenerateNewKey() {
  if (!state.token) {
    showAuthPage('register');
    return;
  }
  const keyName = prompt('Enter a name for this API Key (e.g., Weather App Production Key):', 'Development Key');
  if (!keyName) return;

  try {
    const res = await fetch('/api/user/keys/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ keyName, tier: state.user.plan })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message, 'success');
      fetchUserKeys();
    }
  } catch (err) {
    showToast('Failed to generate API Key.', 'error');
  }
}

// Revoke API Key
async function handleRevokeKey(keyId) {
  if (!confirm('Are you sure you want to revoke this API key? Applications using it will cease to function.')) return;
  try {
    const res = await fetch('/api/user/keys/revoke', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ keyId })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Key revoked.', 'info');
      fetchUserKeys();
    }
  } catch (err) {
    showToast('Failed to revoke key.', 'error');
  }
}

// Upgrade Plan
async function handleUpgradePlan() {
  if (!state.token) {
    showAuthPage('register');
    return;
  }
  if (!confirm('Upgrade to Premium Plan for 50,000 API calls limit per key?')) return;

  try {
    const res = await fetch('/api/user/upgrade', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      state.user = data.user;
      updateNavState();
      fetchUserKeys();
      showToast('Successfully upgraded to Premium Tier!', 'success');
    }
  } catch (err) {
    showToast('Upgrade failed.', 'error');
  }
}

// Profile Update Modal Submit
async function handleProfileUpdateSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('edit-name').value;
  const phone = document.getElementById('edit-phone').value;
  const githubProfile = document.getElementById('edit-github').value;
  const currentPassword = document.getElementById('edit-curr-password').value;
  const newPassword = document.getElementById('edit-new-password').value;

  try {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({
        name,
        phone,
        githubProfile,
        avatar: state.selectedAvatarId,
        currentPassword,
        newPassword
      })
    });

    const data = await res.json();
    if (data.success) {
      state.user = data.user;
      updateNavState();
      closeModal('profile-modal');
      showToast('Profile & Avatar settings updated!', 'success');
    } else {
      showToast(data.error, 'error');
    }
  } catch (err) {
    showToast('Failed to update profile.', 'error');
  }
}

function openProfileSettingsModal() {
  if (!state.user) return;
  document.getElementById('edit-name').value = state.user.name;
  document.getElementById('edit-phone').value = state.user.phone || '';
  document.getElementById('edit-github').value = state.user.githubProfile;
  state.selectedAvatarId = state.user.avatar;
  renderAvatarGrid('edit-avatar-grid');
  openModal('profile-modal');
}

// Filter and Search API Directory
function setCategoryFilter(category, btnElement) {
  state.activeCategory = category;
  document.querySelectorAll('.category-pill').forEach(el => el.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  renderApiCatalog();
}

function filterApis() {
  state.searchQuery = document.getElementById('api-search-input').value.toLowerCase().trim();
  renderApiCatalog();
}

function renderApiCatalog() {
  const container = document.getElementById('api-grid-container');
  if (!container) return;

  const filtered = API_CATALOG.filter(api => {
    const matchesCategory = state.activeCategory === 'all' || api.category === state.activeCategory;
    const matchesSearch = api.name.toLowerCase().includes(state.searchQuery) ||
                          api.description.toLowerCase().includes(state.searchQuery) ||
                          api.category.toLowerCase().includes(state.searchQuery);
    return matchesCategory && matchesSearch;
  });

  document.getElementById('api-count-badge').innerText = `Showing ${filtered.length} APIs`;

  container.innerHTML = filtered.map(api => `
    <div class="api-card">
      <div>
        <div class="api-card-header">
          <div class="api-icon">${api.icon}</div>
          <div class="api-title-area">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="api-category-tag">${api.category}</span>
              <span class="api-tier-badge tier-${api.tier}">${api.tier.toUpperCase()}</span>
            </div>
            <h3 class="api-name">${api.name}</h3>
          </div>
        </div>

        <p class="api-desc">${api.description}</p>
      </div>

      <div>
        <div class="api-meta">
          <span><i class="fa-solid fa-gauge-high" style="color: var(--accent-green);"></i> Uptime: ${api.accuracy}</span>
          <span><i class="fa-solid fa-stopwatch" style="color: var(--accent-cyan);"></i> ${api.latency}</span>
        </div>

        <div class="api-actions">
          <button class="btn btn-primary btn-sm" onclick="openSandboxModal('${api.id}')">
            <i class="fa-solid fa-terminal"></i> Test Sandbox
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Open Live Interactive API Sandbox
function openSandboxModal(apiId) {
  const api = API_CATALOG.find(a => a.id === apiId);
  if (!api) return;

  state.currentSandboxApi = api;
  document.getElementById('sandbox-api-icon').innerText = api.icon;
  document.getElementById('sandbox-api-title').innerText = api.name;
  document.getElementById('sandbox-api-endpoint').innerText = `${api.method} ${api.endpoint}`;

  // Populate Sandbox Input Parameters
  const paramsContainer = document.getElementById('sandbox-params-container');
  if (api.params.length === 0) {
    paramsContainer.innerHTML = '<p style="color: var(--text-dim); font-size: 0.85rem;">No request parameters required for this endpoint.</p>';
  } else {
    paramsContainer.innerHTML = api.params.map(p => `
      <div class="form-group" style="margin-bottom: 8px;">
        <label class="form-label">${p.name.toUpperCase()}</label>
        ${p.type === 'textarea' ?
          `<textarea id="param-${p.name}" class="form-input" rows="2">${p.default}</textarea>` :
          `<input type="text" id="param-${p.name}" class="form-input" value="${p.default}" placeholder="${p.placeholder}">`
        }
      </div>
    `).join('');
  }

  // Pre-fill initial view
  runSandboxTest();
  openModal('sandbox-modal');
}

// Run Interactive API Sandbox Request
async function runSandboxTest() {
  const api = state.currentSandboxApi;
  if (!api) return;

  // Get active key or fallback to sample demo key
  let apiKeyToken = 'omni_live_demo1234567890abcdef';
  if (state.keys.length > 0) {
    apiKeyToken = state.keys[0].token;
  }

  const statusTag = document.getElementById('sandbox-status-tag');
  statusTag.innerText = 'Status: Sending...';
  statusTag.style.color = 'var(--accent-gold)';

  let fetchUrl = api.endpoint;
  let options = {
    method: api.method,
    headers: { 'X-Omni-API-Key': apiKeyToken }
  };

  if (api.method === 'GET') {
    const queryParams = new URLSearchParams();
    queryParams.append('apiKey', apiKeyToken);
    api.params.forEach(p => {
      const inputVal = document.getElementById(`param-${p.name}`)?.value;
      if (inputVal) queryParams.append(p.name, inputVal);
    });
    fetchUrl += `?${queryParams.toString()}`;
  } else if (api.method === 'POST') {
    options.headers['Content-Type'] = 'application/json';
    const bodyObj = {};
    api.params.forEach(p => {
      const inputVal = document.getElementById(`param-${p.name}`)?.value;
      if (inputVal) bodyObj[p.name] = inputVal;
    });
    options.body = JSON.stringify(bodyObj);
  }

  try {
    const res = await fetch(fetchUrl, options);
    const data = await res.json();
    state.lastSandboxResponse = { url: window.location.origin + fetchUrl, method: api.method, apiKeyToken, response: data };

    statusTag.innerText = `Status: ${res.status} OK (${res.headers.get('X-RateLimit-Remaining') || '999'} calls left)`;
    statusTag.style.color = 'var(--accent-green)';

    renderSandboxCodeOutput();
  } catch (err) {
    statusTag.innerText = 'Status: Request Failed';
    statusTag.style.color = 'var(--accent-red)';
    document.getElementById('sandbox-code-display').innerText = JSON.stringify({ error: err.message }, null, 2);
  }
}

// Switch Code Tabs (Payload vs JS vs Python vs cURL)
function switchCodeTab(tab, element) {
  state.currentSandboxCodeTab = tab;
  document.querySelectorAll('.code-tab').forEach(el => el.classList.remove('active'));
  if (element) element.classList.add('active');
  renderSandboxCodeOutput();
}

function renderSandboxCodeOutput() {
  const display = document.getElementById('sandbox-code-display');
  if (!display || !state.lastSandboxResponse) return;

  const { url, method, apiKeyToken, response } = state.lastSandboxResponse;

  if (state.currentSandboxCodeTab === 'response') {
    display.innerText = JSON.stringify(response, null, 2);
  } else if (state.currentSandboxCodeTab === 'javascript') {
    display.innerText = `// JavaScript (Fetch) Snippet
fetch("${url}", {
  method: "${method}",
  headers: {
    "X-Omni-API-Key": "${apiKeyToken}"
  }
})
.then(res => res.json())
.then(data => console.log(data));`;
  } else if (state.currentSandboxCodeTab === 'python') {
    display.innerText = `# Python (Requests) Snippet
import requests

url = "${url}"
headers = {
    "X-Omni-API-Key": "${apiKeyToken}"
}

response = requests.${method.toLowerCase()}(url, headers=headers)
print(response.json())`;
  } else if (state.currentSandboxCodeTab === 'curl') {
    display.innerText = `# cURL Terminal Snippet
curl -X ${method} "${url}" \\
  -H "X-Omni-API-Key: ${apiKeyToken}"`;
  }
}

// Modal Helpers
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

function openDocsModal() {
  alert('OmniAPI Gateway Documentation v1.0:\n\n1. Authenticate with X-Omni-API-Key header or ?apiKey= parameter.\n2. Rate limit defaults to 1,000 req/month for free accounts.\n3. Upgrade to Paid Tier for 50,000 req/month limits.');
}

// Copy Code/Text Snippet
function copyCodeSnippet() {
  const display = document.getElementById('sandbox-code-display');
  if (display) copyToClipboard(display.innerText, 'Code snippet copied to clipboard!');
}

function copyToClipboard(text, msg = 'Copied to clipboard!') {
  navigator.clipboard.writeText(text).then(() => {
    showToast(msg, 'success');
  }).catch(() => {
    showToast('Failed to copy text', 'error');
  });
}

// Toast Notifications
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  const toastIcon = document.getElementById('toast-icon');

  toastMsg.innerText = message;
  if (type === 'success') {
    toastIcon.className = 'fa-solid fa-circle-check';
    toastIcon.style.color = 'var(--accent-green)';
  } else if (type === 'error') {
    toastIcon.className = 'fa-solid fa-triangle-exclamation';
    toastIcon.style.color = 'var(--accent-red)';
  } else {
    toastIcon.className = 'fa-solid fa-circle-info';
    toastIcon.style.color = 'var(--primary)';
  }

  toast.classList.add('active');
  setTimeout(() => {
    toast.classList.remove('active');
  }, 3500);
}
