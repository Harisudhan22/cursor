document.addEventListener('DOMContentLoaded', () => {
  ensureAuthed();
  hydrateUserPill();

  const coinsEl = document.getElementById('coins-pill');

  // Solo quiz
  const startBtn = document.getElementById('start-quiz-btn');
  const quizArea = document.getElementById('quiz-area');
  const quizProgress = document.getElementById('quiz-progress');
  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const nextBtn = document.getElementById('next-question-btn');
  const quizResult = document.getElementById('quiz-result');

  let quizState = {
    questions: [],
    currentIndex: 0,
    answers: []
  };

  async function startQuiz() {
    const topicInput = document.getElementById('quiz-topic');
    const topic = topicInput.value.trim() || 'JavaScript';
    quizResult.textContent = '';
    try {
      const res = await apiFetch('/quiz/start', {
        method: 'POST',
        body: JSON.stringify({ topic })
      });
      const data = await res.json();
      if (!res.ok) {
        quizResult.textContent = data.message || 'Failed to start quiz';
        return;
      }
      quizState.questions = data.questions;
      quizState.currentIndex = 0;
      quizState.answers = new Array(data.questions.length).fill(null);
      quizArea.style.display = 'block';
      renderCurrentQuestion();
    } catch (err) {
      quizResult.textContent = 'Network error';
    }
  }

  function renderCurrentQuestion() {
    const q = quizState.questions[quizState.currentIndex];
    if (!q) return;
    quizProgress.textContent = `Question ${quizState.currentIndex + 1} of ${quizState.questions.length}`;
    quizQuestionEl.textContent = q.question;
    quizOptionsEl.innerHTML = '';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.textContent = opt;
      if (quizState.answers[quizState.currentIndex] === opt) {
        btn.classList.add('selected');
      }
      btn.addEventListener('click', () => {
        quizState.answers[quizState.currentIndex] = opt;
        quizOptionsEl.querySelectorAll('.quiz-option-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      quizOptionsEl.appendChild(btn);
    });
    nextBtn.textContent =
      quizState.currentIndex === quizState.questions.length - 1 ? 'Submit quiz' : 'Next';
  }

  async function nextQuestion() {
    if (quizState.currentIndex === quizState.questions.length - 1) {
      // Submit
      try {
        const res = await apiFetch('/quiz/submit', {
          method: 'POST',
          body: JSON.stringify({
            questions: quizState.questions,
            answers: quizState.answers
          })
        });
        const data = await res.json();
        if (!res.ok) {
          quizResult.textContent = data.message || 'Failed to submit quiz';
          return;
        }
        quizResult.textContent = `You answered ${data.correctCount}/${quizState.questions.length} correctly and earned ${data.reward} coins!`;
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.coins = data.coins;
        localStorage.setItem('user', JSON.stringify(user));
        if (coinsEl) coinsEl.textContent = data.coins;
        quizArea.style.display = 'none';
      } catch (err) {
        quizResult.textContent = 'Network error';
      }
    } else {
      quizState.currentIndex += 1;
      renderCurrentQuestion();
    }
  }

  if (startBtn) startBtn.addEventListener('click', startQuiz);
  if (nextBtn) nextBtn.addEventListener('click', nextQuestion);

  // Battles: simplified flows
  const battleOpponentInput = document.getElementById('battle-opponent');
  const battleOpponentResults = document.getElementById('battle-opponent-results');
  const createBattleBtn = document.getElementById('create-battle-btn');
  const joinBattleBtn = document.getElementById('join-battle-btn');
  const battleIdInput = document.getElementById('battle-id-input');
  const battleStatus = document.getElementById('battle-status');

  if (battleOpponentInput) {
    let timeout;
    battleOpponentInput.addEventListener('input', () => {
      const q = battleOpponentInput.value.trim();
      clearTimeout(timeout);
      if (!q) {
        battleOpponentResults.innerHTML = '';
        return;
      }
      timeout = setTimeout(async () => {
        try {
          const res = await apiFetch(`/users/search?q=${encodeURIComponent(q)}`);
          const users = await res.json();
          battleOpponentResults.innerHTML = '';
          users.forEach((u) => {
            const row = document.createElement('div');
            row.className = 'leaderboard-row';
            row.innerHTML = `
              <div>
                <span class="avatar-circle">${(u.avatar || 'A').slice(0, 2).toUpperCase()}</span>
                ${u.username}
              </div>
              <button class="btn btn-secondary" data-id="${u._id}">Select</button>
            `;
            battleOpponentResults.appendChild(row);
          });
          battleOpponentResults.querySelectorAll('button').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = btn.dataset.id;
              battleOpponentInput.dataset.userId = id;
              battleOpponentInput.value = btn.parentElement.textContent.trim();
            });
          });
        } catch (err) {
          console.error(err);
        }
      }, 300);
    });
  }

  if (createBattleBtn) {
    createBattleBtn.addEventListener('click', async () => {
      battleStatus.textContent = '';
      const opponentId = battleOpponentInput.dataset.userId;
      if (!opponentId) {
        battleStatus.textContent = 'Select a friend first.';
        return;
      }
      try {
        const res = await apiFetch('/battles/create', {
          method: 'POST',
          body: JSON.stringify({ opponentId })
        });
        const data = await res.json();
        if (!res.ok) {
          battleStatus.textContent = data.message || 'Failed to create battle';
          return;
        }
        battleStatus.textContent = `Battle created! Share this ID with your friend: ${data._id}`;
      } catch (err) {
        battleStatus.textContent = 'Network error';
      }
    });
  }

  if (joinBattleBtn) {
    joinBattleBtn.addEventListener('click', async () => {
      battleStatus.textContent = '';
      const id = battleIdInput.value.trim();
      if (!id) return;
      try {
        const res = await apiFetch('/battles/join', {
          method: 'POST',
          body: JSON.stringify({ battleId: id })
        });
        const data = await res.json();
        if (!res.ok) {
          battleStatus.textContent = data.message || 'Failed to join battle';
          return;
        }
        battleStatus.textContent = `Joined battle! Now both answer the questions in the solo section using the same topic. (Simple demo flow)`;
      } catch (err) {
        battleStatus.textContent = 'Network error';
      }
    });
  }
});

