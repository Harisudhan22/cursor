document.addEventListener('DOMContentLoaded', () => {
  ensureAuthed();
  hydrateUserPill();

  const progressCanvas = document.getElementById('progress-chart');
  const coinsCanvas = document.getElementById('coins-chart');

  async function loadProgress() {
    try {
      const res = await apiFetch('/dashboard/progress');
      const data = await res.json();
      if (!res.ok) return;
      const history = data.history || [];
      const labels = history.map((h) => new Date(h.date).toLocaleDateString());
      const coins = history.map((h) => h.coinsEarned || 0);
      const battles = history.map((h) => h.battlesWon || 0);
      const quizzes = history.map((h) => h.quizzesCompleted || 0);

      if (progressCanvas) {
        new Chart(progressCanvas, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: 'Coins earned',
                data: coins,
                borderColor: '#61dafb',
                backgroundColor: 'rgba(97,218,251,0.2)',
                tension: 0.3
              },
              {
                label: 'Quizzes completed',
                data: quizzes,
                borderColor: '#ffd86b',
                backgroundColor: 'rgba(255,216,107,0.2)',
                tension: 0.3
              },
              {
                label: 'Battles won',
                data: battles,
                borderColor: '#9c6bff',
                backgroundColor: 'rgba(156,107,255,0.2)',
                tension: 0.3
              }
            ]
          },
          options: {
            plugins: {
              legend: {
                labels: {
                  color: '#f5f5f5'
                }
              }
            },
            scales: {
              x: {
                ticks: { color: '#cfd8ff' },
                grid: { color: 'rgba(255,255,255,0.05)' }
              },
              y: {
                ticks: { color: '#cfd8ff' },
                grid: { color: 'rgba(255,255,255,0.05)' }
              }
            }
          }
        });
      }

      if (coinsCanvas) {
        const totalCoins = coins.reduce((a, b) => a + b, 0);
        const totalFromBattles = history.reduce((a, h) => a + (h.battlesWon ? h.coinsEarned : 0), 0);
        const totalFromQuizzes = totalCoins - totalFromBattles;
        new Chart(coinsCanvas, {
          type: 'doughnut',
          data: {
            labels: ['Quizzes', 'Battles'],
            datasets: [
              {
                data: [totalFromQuizzes, totalFromBattles],
                backgroundColor: ['#61dafb', '#9c6bff']
              }
            ]
          },
          options: {
            plugins: {
              legend: {
                labels: { color: '#f5f5f5' }
              }
            }
          }
        });
      }
    } catch (err) {
      console.error('Failed to load progress', err);
    }
  }

  loadProgress();
});

