function renderNominations() {
    const container = document.getElementById('nominationGrid');
    if (!container) return;

    const total = nominations.length;
    const pad = (n) => String(n).padStart(2, '0');

    const buildCard = (nom, realIndex) => `
        <div class="nom-card" data-index="${realIndex}" data-label="${pad(realIndex + 1)}">
            <span class="nom-index">${pad(realIndex + 1)}</span>
            <h3><span>${nom.title}</span></h3>
        </div>
    `;

    // Три копии для бесшовного loop
    const copyA = nominations.map((n, i) => buildCard(n, i)).join('');
    const copyMain = nominations.map((n, i) => buildCard(n, i)).join('');
    const copyB = nominations.map((n, i) => buildCard(n, i)).join('');

    container.innerHTML = `
        <div class="nominations" id="nominations">
            <h2>Номинации</h2>
            <div class="carousel">
                <button class="carousel-btn carousel-prev" id="carouselPrev" aria-label="Назад">
                    <svg viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <div class="carousel-viewport" id="carouselViewport">
                    <div class="carousel-track" id="carouselTrack">
                        ${copyA}${copyMain}${copyB}
                    </div>
                </div>
                <button class="carousel-btn carousel-next" id="carouselNext" aria-label="Вперёд">
                    <svg viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
            </div>
            <div class="carousel-dots" id="carouselDots"></div>
        </div>
    `;

    const viewport = document.getElementById('carouselViewport');
    const track = document.getElementById('carouselTrack');
    const allCards = Array.from(track.querySelectorAll('.nom-card'));
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsWrap = document.getElementById('carouselDots');

    let centerIndex = 0;
    let cardWidth = 0;
    let gap = 24;

    const getVisibleCount = () => {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    };

    const measure = () => {
        const visible = getVisibleCount();
        gap = 24;
        const vpWidth = viewport.clientWidth;
        if (vpWidth === 0) return false;

        cardWidth = (vpWidth - gap * (visible - 1)) / visible;
        allCards.forEach(c => {
            c.style.flex = `0 0 ${cardWidth}px`;
            c.style.width = `${cardWidth}px`;
        });
        return true;
    };

    const offsetForGlobal = (globalIndex) => {
        const vpWidth = viewport.clientWidth;
        const cardCenter = globalIndex * (cardWidth + gap) + cardWidth / 2;
        return cardCenter - vpWidth / 2;
    };

    const globalCenter = () => total + centerIndex;

    const applyDepth = (currentOffset) => {
        const vpWidth = viewport.clientWidth;
        const vpCenter = vpWidth / 2;
        const unit = cardWidth + gap;

        allCards.forEach((card, i) => {
            const cardCenter = i * unit + cardWidth / 2 - currentOffset;
            const distance = cardCenter - vpCenter;
            const abs = Math.abs(distance);

            card.classList.remove('is-center', 'is-near', 'is-far');

            if (abs < unit * 0.5) {
                card.classList.add('is-center');
                card.style.setProperty('--ry', '0deg');
            } else if (abs < unit * 1.5) {
                card.classList.add('is-near');
                const ry = (distance > 0 ? -1 : 1) * Math.min(22, (abs / unit) * 20);
                card.style.setProperty('--ry', `${ry}deg`);
            } else {
                card.classList.add('is-far');
                const ry = (distance > 0 ? -1 : 1) * Math.min(40, (abs / unit) * 28);
                card.style.setProperty('--ry', `${ry}deg`);
            }
        });
    };

    const refresh = (animate = true) => {
        if (!measure()) return;
        const offset = offsetForGlobal(globalCenter());
        track.style.transition = animate
            ? 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none';
        track.style.transform = `translateX(${-offset}px)`;
        applyDepth(offset);
        updateDots();
    };

    const updateDots = () => {
        if (!dotsWrap.children.length) {
            for (let i = 0; i < total; i++) {
                const dot = document.createElement('button');
                dot.className = 'dot';
                dot.setAttribute('aria-label', `Номинация ${i + 1}`);
                dot.addEventListener('click', () => goTo(i));
                dotsWrap.appendChild(dot);
            }
        }
        Array.from(dotsWrap.children).forEach((d, i) => {
            d.classList.toggle('active', i === centerIndex);
        });
    };

    const goTo = (index) => {
        centerIndex = ((index % total) + total) % total;
        refresh(true);
    };

    prevBtn.addEventListener('click', () => goTo(centerIndex - 1));
    nextBtn.addEventListener('click', () => goTo(centerIndex + 1));

    // Клик по карточке — переход на страницу голосования с выбранной номинацией
    allCards.forEach(card => {
        card.addEventListener('click', () => {
            if (track.dataset.dragged === 'true') return;
            
            // Прямая проверка Firebase вместо ненадёжной переменной currentUser
            const user = window.firebaseAuth.currentUser;
            
            if (!user) {
                showToast('Войдите, чтобы голосовать');
                if (typeof window.openAuthModal === 'function') {
                    window.openAuthModal();
                }
                return;
            }
            
            if (!user.emailVerified) {
                showToast('Подтвердите почту по ссылке из письма');
                return;
            }
            
            window.location.href = `vote.html?nom=${card.dataset.index}`;
        });
    });
    // Свайп
    let startX = 0, startOffset = 0, isDragging = false;

    const onStart = (x) => {
        isDragging = true;
        startX = x;
        startOffset = offsetForGlobal(globalCenter());
        track.style.transition = 'none';
        track.dataset.dragged = 'false';
    };
    const onMove = (x) => {
        if (!isDragging) return;
        const diff = x - startX;
        if (Math.abs(diff) > 5) track.dataset.dragged = 'true';
        track.style.transform = `translateX(${-startOffset + diff}px)`;
    };
    const onEnd = (x) => {
        if (!isDragging) return;
        isDragging = false;
        const diff = x - startX;
        if (diff < -50) goTo(centerIndex + 1);
        else if (diff > 50) goTo(centerIndex - 1);
        else refresh(true);
    };

    track.addEventListener('mousedown', (e) => { e.preventDefault(); onStart(e.clientX); });
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', (e) => onEnd(e.clientX));
    track.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchend', (e) => onEnd(e.changedTouches[0].clientX));

    window.addEventListener('resize', () => refresh(false));

    requestAnimationFrame(() => {
        requestAnimationFrame(() => refresh(false));
    });
}