document.addEventListener('DOMContentLoaded', () => {
    // 1. Рендер карусели (только на главной)
    if (document.getElementById('nominationGrid')) {
        renderNominations();
    }

    // 2. Запуск таймера (только на главной)
    if (document.getElementById('timer')) {
        startTimer();
    }

    // 3. Звёздный фон (на всех страницах)
    createStars();

    // 4. Кнопка "Проголосовать" (только на главной)
    const mainVoteBtn = document.getElementById('mainVoteBtn');
    if (mainVoteBtn) {
        mainVoteBtn.addEventListener('click', handleVoteClick);
    }
});

// Переход на голосование с ПРЯМОЙ проверкой Firebase
function handleVoteClick() {
    // Проверяем текущего пользователя напрямую через Firebase Auth
    const user = window.firebaseAuth.currentUser;

    if (!user) {
        showToast('Войдите, чтобы голосовать');
        if (typeof window.openAuthModal === 'function') {
            window.openAuthModal();
        }
        return;
    }

    // Если пользователь есть, но почта не подтверждена — не пускаем
    if (!user.emailVerified) {
        showToast('Подтвердите почту по ссылке из письма');
        return;
    }

    // Всё ок — переходим
    window.location.href = 'vote.html';
}

// Генерация звёзд для фона
function createStars() {
    const field = document.getElementById('starField');
    if (!field) return;
    
    field.innerHTML = ''; 
    
    for (let i = 0; i < 80; i++) {
        const s = document.createElement('div');
        s.className = 'star';
        s.style.left = Math.random() * 100 + '%';
        s.style.top = Math.random() * 100 + '%';
        s.style.animationDelay = Math.random() * 3 + 's';
        s.style.animationDuration = (2 + Math.random() * 3) + 's';
        field.appendChild(s);
    }
}

// Всплывающее уведомление
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = msg;
    toast.classList.add('show');
    
    if (window.toastTimeout) {
        clearTimeout(window.toastTimeout);
    }
    window.toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}