const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function setSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = options.headers || {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
  if (res.status === 401) {
    clearSession();
    window.location.href = 'login.html';
    return;
  }
  return res;
}

function ensureAuthed() {
  const token = getToken();
  if (!token) {
    window.location.href = 'login.html';
  }
}

function hydrateUserPill() {
  const userStr = localStorage.getItem('user');
  if (!userStr) return;
  const user = JSON.parse(userStr);
  const nameEl = document.getElementById('user-pill-name');
  const skillEl = document.getElementById('user-pill-skill');
  const coinsEl = document.getElementById('coins-pill');
  if (nameEl) nameEl.textContent = user.username;
  if (skillEl) skillEl.textContent = user.skillLevel;
  if (coinsEl && typeof user.coins === 'number') coinsEl.textContent = user.coins;
}

document.addEventListener('DOMContentLoaded', () => {
  const logoutLink = document.getElementById('logout-link');
  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      clearSession();
      window.location.href = 'login.html';
    });
  }

  // Login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const errorEl = document.getElementById('login-error');
      errorEl.textContent = '';
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          errorEl.textContent = data.message || 'Login failed';
          return;
        }
        setSession(data.token, data.user);
        window.location.href = 'house.html';
      } catch (err) {
        errorEl.textContent = 'Network error';
      }
    });
  }

  // Signup form
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    const avatarGrid = document.getElementById('avatar-grid');
    let selectedAvatar = 'student';
    if (avatarGrid) {
      avatarGrid.addEventListener('click', (e) => {
        const target = e.target.closest('.avatar-option');
        if (!target) return;
        selectedAvatar = target.dataset.avatar;
        avatarGrid.querySelectorAll('.avatar-option').forEach((el) => el.classList.remove('selected'));
        target.classList.add('selected');
      });
      const defaultOption = avatarGrid.querySelector('[data-avatar="student"]');
      if (defaultOption) defaultOption.classList.add('selected');
    }

    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const skillLevel = document.getElementById('skill').value;
      const errorEl = document.getElementById('signup-error');
      errorEl.textContent = '';
      try {
        const res = await fetch(`${API_BASE}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password, skillLevel, avatar: selectedAvatar })
        });
        const data = await res.json();
        if (!res.ok) {
          errorEl.textContent = data.message || 'Signup failed';
          return;
        }
        setSession(data.token, data.user);
        window.location.href = 'house.html';
      } catch (err) {
        errorEl.textContent = 'Network error';
      }
    });
  }
});

