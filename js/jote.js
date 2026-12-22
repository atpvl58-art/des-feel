// Страница голосования: рендер сайдбара, участников, сохранение
document.addEventListener('DOMContentLoaded', () => {
    // Если не залогинен — отправить на главную
    if (!currentUser) {
        showToast('Войдите, чтобы голосовать');
        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
        return;
    }

    const navEl = document.getElementById('nomNav');
    const titleEl = document.getElementById('voteNomTitle');
    const countEl = document.getElementById('voteSelectedCount');
    const gridEl = document.getElementById('nomineeGrid');
    const prevBtn = document.getElementById('votePrev');
    const nextBtn = document.getElementById('voteNext');
    const saveBtn = document.getElementById('voteSave');

    let activeIndex = 0;
    // Рабочая копия голосов
    let draftVotes = JSON.parse(JSON.stringify(votes));

    const pad = (n) => String(n).padStart(2, '0');

    const isVoted = (nomId) => Array.isArray(draftVotes[nomId]) && draftVotes[nomId].length > 0;

    const renderSidebar = () => {
        navEl.innerHTML = nominations.map((nom, i) => `
            <li data-index="${i}" class="${i === activeIndex ? 'active' : ''}">
                <span class="num">${pad(i + 1)}</span>
                <span>${nom.title}</span>
                ${isVoted(nom.id) ? '<span class="done"></span>' : ''}
            </li>
        `).join('');

        navEl.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', () => {
                activeIndex = parseInt(li.dataset.index);
                render();
            });
        });
    };

    const renderNominees = () => {
        const nom = nominations[activeIndex];
        const selected = draftVotes[nom.id] || [];
        titleEl.textContent = nom.title;
        countEl.textContent = `выбрано ${selected.length} / 3`;

        gridEl.innerHTML = nom.nominees.map(n => {
            const isSel = selected.includes(n.id);
            return `
                <div class="nominee-item ${isSel ? 'selected' : ''}" data-id="${n.id}">
                    <button class="work-btn" data-img="${n.workImg}" type="button">
                        <img src="${n.workImg}" alt="work">
                    </button>
                    <p>${n.username}</p>
                    <small>работа</small>
                    <span class="check">✓ выбран</span>
                </div>
            `;
        }).join('');

        gridEl.querySelectorAll('.nominee-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.work-btn')) {
                    const img = e.target.closest('.work-btn').dataset.img;
                    window.open(img, '_blank');
                    return;
                }
                toggleNominee(item.dataset.id);
            });
        });
    };

    const toggleNominee = (id) => {
        const nomId = nominations[activeIndex].id;
        const arr = draftVotes[nomId] ? [...draftVotes[nomId]] : [];
        const idx = arr.indexOf(id);
        if (idx > -1) {
            arr.splice(idx, 1);
        } else {
            if (arr.length >= 3) {
                showToast('Можно выбрать не более 3 номинантов');
                return;
            }
            arr.push(id);
        }
        draftVotes[nomId] = arr;
        render();
    };

    const render = () => {
        renderSidebar();
        renderNominees();
        prevBtn.disabled = activeIndex === 0;
        nextBtn.disabled = activeIndex === nominations.length - 1;
    };

    prevBtn.addEventListener('click', () => {
        if (activeIndex > 0) { activeIndex--; render(); }
    });
    nextBtn.addEventListener('click', () => {
        if (activeIndex < nominations.length - 1) { activeIndex++; render(); }
    });

    saveBtn.addEventListener('click', () => {
        votes = draftVotes;
        localStorage.setItem('df_votes', JSON.stringify(votes));
        showToast('Голоса сохранены');
        render();
    });

    // Сохранить при уходе со страницы (на всякий случай)
    window.addEventListener('beforeunload', () => {
        votes = draftVotes;
        localStorage.setItem('df_votes', JSON.stringify(votes));
    });

    render();
});