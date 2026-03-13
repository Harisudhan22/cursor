document.addEventListener('DOMContentLoaded', () => {
  ensureAuthed();
  hydrateUserPill();

  const houseLabel = document.getElementById('house-type-label');
  const houseItemsLayer = document.getElementById('house-items-layer');
  const avatarCharacter = document.getElementById('avatar-character');
  const houseCards = document.querySelectorAll('.house-type-card');
  const saveHouseBtn = document.getElementById('save-house-btn');
  const houseSuccess = document.getElementById('house-success');
  const friendSearchInput = document.getElementById('friend-search');
  const friendResults = document.getElementById('friend-search-results');

  let selectedHouseType = null;

  function renderItems(items) {
    houseItemsLayer.innerHTML = '';
    if (!items || !items.length) {
      const hint = document.createElement('div');
      hint.className = 'house-item-pill';
      hint.textContent = 'No items yet – earn coins and visit the shop!';
      houseItemsLayer.appendChild(hint);
      return;
    }
    items.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'house-item-pill';
      el.textContent = item.name;
      houseItemsLayer.appendChild(el);
    });
  }

  async function loadHouse() {
    try {
      const res = await apiFetch('/house');
      const data = await res.json();
      if (houseLabel && data.houseType) {
        houseLabel.textContent = data.houseType;
      }
      if (data.avatar && avatarCharacter) {
        avatarCharacter.textContent = data.avatar;
      }
      selectedHouseType = data.houseType || null;
      houseCards.forEach((card) => {
        card.classList.toggle('selected', card.dataset.house === selectedHouseType);
      });
      renderItems(data.items);
    } catch (err) {
      console.error('Failed to load house', err);
    }
  }

  houseCards.forEach((card) => {
    card.addEventListener('click', () => {
      selectedHouseType = card.dataset.house;
      houseCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });

  if (saveHouseBtn) {
    saveHouseBtn.addEventListener('click', async () => {
      if (!selectedHouseType) return;
      houseSuccess.textContent = '';
      try {
        const res = await apiFetch('/house/select', {
          method: 'POST',
          body: JSON.stringify({ houseType: selectedHouseType })
        });
        const data = await res.json();
        if (!res.ok) {
          houseSuccess.textContent = data.message || 'Failed to save house';
          return;
        }
        houseSuccess.textContent = 'House style saved!';
        if (houseLabel) houseLabel.textContent = data.houseType;
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.houseType = data.houseType;
        localStorage.setItem('user', JSON.stringify(user));
      } catch (err) {
        houseSuccess.textContent = 'Network error';
      }
    });
  }

  // Friend search (to visit houses)
  if (friendSearchInput) {
    let timeout;
    friendSearchInput.addEventListener('input', () => {
      const q = friendSearchInput.value.trim();
      clearTimeout(timeout);
      if (!q) {
        friendResults.innerHTML = '';
        return;
      }
      timeout = setTimeout(async () => {
        try {
          const res = await apiFetch(`/users/search?q=${encodeURIComponent(q)}`);
          const users = await res.json();
          friendResults.innerHTML = '';
          users.forEach((u) => {
            const row = document.createElement('div');
            row.className = 'leaderboard-row';
            row.innerHTML = `
              <div>
                <span class="avatar-circle">${(u.avatar || 'A').slice(0, 2).toUpperCase()}</span>
                ${u.username}
              </div>
              <button class="btn btn-secondary" data-id="${u._id}">Visit</button>
            `;
            friendResults.appendChild(row);
          });
          friendResults.querySelectorAll('button').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const userId = btn.dataset.id;
              try {
                const res2 = await apiFetch(`/house/user/${userId}`);
                const data2 = await res2.json();
                if (!res2.ok) return;
                if (houseLabel) houseLabel.textContent = `${data2.username}'s ${data2.houseType || 'House'}`;
                if (avatarCharacter) avatarCharacter.textContent = data2.avatar;
                renderItems(data2.items);
              } catch (err) {
                console.error(err);
              }
            });
          });
        } catch (err) {
          console.error(err);
        }
      }, 300);
    });
  }

  loadHouse();
});

