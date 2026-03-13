document.addEventListener('DOMContentLoaded', () => {
  ensureAuthed();
  hydrateUserPill();

  const profileUsername = document.getElementById('profile-username');
  const profileSkill = document.getElementById('profile-skill');
  const profileHouse = document.getElementById('profile-house');
  const profileWins = document.getElementById('profile-wins');
  const profileQuizzes = document.getElementById('profile-quizzes');
  const profileTotalCoins = document.getElementById('profile-total-coins');
  const avatarCircle = document.getElementById('profile-avatar-circle');

  const avatarGrid = document.getElementById('settings-avatar-grid');
  const skillSelect = document.getElementById('settings-skill');
  const saveBtn = document.getElementById('save-settings-btn');
  const successEl = document.getElementById('settings-success');

  let selectedAvatar = 'student';

  function selectAvatar(key) {
    selectedAvatar = key;
    avatarGrid.querySelectorAll('.avatar-option').forEach((el) => {
      el.classList.toggle('selected', el.dataset.avatar === key);
    });
  }

  async function loadProfile() {
    try {
      const res = await apiFetch('/users/me');
      const data = await res.json();
      if (!res.ok) return;
      profileUsername.textContent = data.username;
      profileSkill.textContent = data.skillLevel;
      profileHouse.textContent = data.houseType || 'None selected';
      profileWins.textContent = data.battleWins || 0;
      profileQuizzes.textContent = data.quizzesCompleted || 0;
      profileTotalCoins.textContent = data.totalCoinsEarned || 0;
      avatarCircle.textContent = (data.avatar || 'AV').slice(0, 2).toUpperCase();
      selectAvatar(data.avatar || 'student');
      skillSelect.value = data.skillLevel || 'Beginner';

      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.username = data.username;
      user.skillLevel = data.skillLevel;
      user.coins = data.coins;
      user.houseType = data.houseType;
      user.avatar = data.avatar;
      localStorage.setItem('user', JSON.stringify(user));
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  }

  if (avatarGrid) {
    avatarGrid.addEventListener('click', (e) => {
      const target = e.target.closest('.avatar-option');
      if (!target) return;
      selectAvatar(target.dataset.avatar);
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      successEl.textContent = '';
      const skillLevel = skillSelect.value;
      try {
        const res = await apiFetch('/users/settings', {
          method: 'PUT',
          body: JSON.stringify({ avatar: selectedAvatar, skillLevel })
        });
        const data = await res.json();
        if (!res.ok) {
          successEl.textContent = data.message || 'Failed to save settings';
          return;
        }
        successEl.textContent = 'Settings updated!';
        profileSkill.textContent = data.skillLevel;
        avatarCircle.textContent = (data.avatar || 'AV').slice(0, 2).toUpperCase();
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.avatar = data.avatar;
        user.skillLevel = data.skillLevel;
        localStorage.setItem('user', JSON.stringify(user));
        hydrateUserPill();
      } catch (err) {
        successEl.textContent = 'Network error';
      }
    });
  }

  loadProfile();
});

