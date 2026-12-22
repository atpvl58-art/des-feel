function startTimer() {
    const endDate = new Date('2026-12-29T23:59:59').getTime();
    const timerEl = document.getElementById('timer');
    if (!timerEl) return;

    const render = () => {
        const now = new Date().getTime();
        const distance = endDate - now;

        if (distance < 0) {
            timerEl.innerHTML = '<div class="timer-block"><div class="timer-value">FIN</div><div class="timer-label">голосование завершено</div></div>';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        const pad = (n) => String(n).padStart(2, '0');

        timerEl.innerHTML = `
            <div class="timer-block">
                <div class="timer-value">${pad(days)}</div>
                <div class="timer-label">дней</div>
            </div>
            <div class="timer-sep">:</div>
            <div class="timer-block">
                <div class="timer-value">${pad(hours)}</div>
                <div class="timer-label">часов</div>
            </div>
            <div class="timer-sep">:</div>
            <div class="timer-block">
                <div class="timer-value">${pad(minutes)}</div>
                <div class="timer-label">минут</div>
            </div>
            <div class="timer-sep">:</div>
            <div class="timer-block">
                <div class="timer-value">${pad(seconds)}</div>
                <div class="timer-label">секунд</div>
            </div>
        `;
    };

    render();
    setInterval(render, 1000);
}