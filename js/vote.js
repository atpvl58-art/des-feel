import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    // Функция для проверки и запуска
    const checkAuthAndStart = (user) => {
        if (user && user.emailVerified) {
            initVotePage(user);
        } else {
            showToast('Сессия не найдена. Войдите снова.');
            setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        }
    };

    // Подписываемся на изменение состояния
    const unsubscribe = onAuthStateChanged(window.firebaseAuth, (user) => {
        // Если user === undefined, значит Firebase ещё не загрузился, ждём дальше
        // Если user === null, значит его точно нет
        // Если user есть, проверяем почту
        if (user !== undefined) {
            unsubscribe(); // Отписываемся, как только получили точный ответ
            checkAuthAndStart(user);
        }
    });
    
    // Всю остальную логику (const navEl, titleEl и т.д.) оставляем как есть внутри функции initVotePage
    // Вся основная логика завёрнута в функцию, чтобы она запускалась после проверки
    function initVotePage(user) {
        const navEl = document.getElementById('nomNav');
        const titleEl = document.getElementById('voteNomTitle');
        const countEl = document.getElementById('voteSelectedCount');
        const gridEl = document.getElementById('nomineeGrid');
        const prevBtn = document.getElementById('votePrev');
        const nextBtn = document.getElementById('voteNext');
        const saveBtn = document.getElementById('voteSave');

        let activeIndex = 0;
        let draftVotes = {};

        const pad = (n) => String(n).padStart(2, '0');
        const isVoted = (nomId) => Array.isArray(draftVotes[nomId]) && draftVotes[nomId].length > 0;

        async function loadVotes() {
            try {
                const ref = doc(window.firebaseDb, 'votes', user.uid);
                const snap = await getDoc(ref);
                if (snap.exists()) {
                    draftVotes = snap.data().selections || {};
                }
            } catch (e) {
                console.error('Ошибка загрузки голосов:', e);
            }
            render();
        }

        async function saveVotes() {
            try {
                const ref = doc(window.firebaseDb, 'votes', user.uid);
                await setDoc(ref, {
                    email: user.email,
                    selections: draftVotes,
                    updatedAt: new Date()
                }, { merge: true });
                showToast('Голоса сохранены');
            } catch (e) {
                showToast('Ошибка сохранения: ' + e.message);
            }
        }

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
                        <button class="work-btn" type="button">
                            <img src="${n.workImg}" alt="Работа ${n.id}">
                        </button>
                        <p>${n.username}</p>
                        <span class="check">✓ выбран</span>
                    </div>
                `;
            }).join('');

            gridEl.querySelectorAll('.nominee-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    if (e.target.closest('.work-btn')) {
                        window.location.href = `work.html?work=${item.dataset.id}`;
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

        saveBtn.addEventListener('click', saveVotes);

        // Начинаем загрузку голосов и рендер
        loadVotes();
    }
});