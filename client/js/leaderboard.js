document.addEventListener('DOMContentLoaded', () => {
  ensureAuthed();
  hydrateUserPill();

  const lbCoins = document.getElementById('lb-coins');
  const lbWins = document.getElementById('lb-wins');
  const lbLearners = document.getElementById('lb-learners');

  function renderList(container, users, metricKey) {
    container.innerHTML = '';
    users.forEach((u, idx) => {
      const row = document.createElement('div');
      row.className = 'leaderboard-row';
      row.innerHTML = `
        <div>
          #${idx + 1}
          <span class="avatar-circle">${(u.avatar || 'A').slice(0, 2).toUpperCase()}</span>
          ${u.username}
        </div>
        <div>${u[metricKey] || 0}</div>
      `;
      container.appendChild(row);
    });
  }

  async function loadLeaderboard() {
    try {
      const res = await apiFetch('/leaderboard');
      const data = await res.json();
      if (!res.ok) return;
      renderList(lbCoins, data.byCoins || [], 'coins');
      renderList(lbWins, data.byWins || [], 'battleWins');
      renderList(lbLearners, data.topLearners || [], 'quizzesCompleted');
    } catch (err) {
      console.error('Failed to load leaderboard', err);
    }
  }

  loadLeaderboard();
});

