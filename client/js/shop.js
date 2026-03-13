document.addEventListener('DOMContentLoaded', () => {
  ensureAuthed();
  hydrateUserPill();

  const shopGrid = document.getElementById('shop-grid');
  const shopError = document.getElementById('shop-error');
  const coinsEl = document.getElementById('coins-pill');

  async function loadItems() {
    try {
      const res = await apiFetch('/shop/items');
      const items = await res.json();
      shopGrid.innerHTML = '';
      items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'shop-item';
        card.innerHTML = `
          <div>${item.name}</div>
          <div class="shop-item-price">${item.price} coins</div>
          <button class="btn btn-secondary" data-id="${item.id}">Buy</button>
        `;
        shopGrid.appendChild(card);
      });
      shopGrid.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', async () => {
          shopError.textContent = '';
          const id = btn.dataset.id;
          try {
            const res2 = await apiFetch('/shop/buy', {
              method: 'POST',
              body: JSON.stringify({ itemId: id })
            });
            const data2 = await res2.json();
            if (!res2.ok) {
              shopError.textContent = data2.message || 'Purchase failed';
              return;
            }
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.coins = data2.coins;
            localStorage.setItem('user', JSON.stringify(user));
            if (coinsEl) coinsEl.textContent = data2.coins;
          } catch (err) {
            shopError.textContent = 'Network error';
          }
        });
      });
    } catch (err) {
      shopError.textContent = 'Failed to load items';
    }
  }

  loadItems();
});

