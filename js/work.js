document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const workId = params.get('work'); // формат "N-M"

    const eyebrowEl = document.getElementById('workEyebrow');
    const titleEl = document.getElementById('workTitle');
    const imgEl = document.getElementById('workImage');

    if (!workId) {
        titleEl.textContent = 'Работа не найдена';
        return;
    }

    // Ищем номинацию и работу по id вида "N-M"
    let foundNom = null;
    let foundWork = null;

    for (const nom of nominations) {
        const w = nom.nominees.find(n => n.id === workId);
        if (w) {
            foundNom = nom;
            foundWork = w;
            break;
        }
    }

    if (!foundNom || !foundWork) {
        titleEl.textContent = 'Работа не найдена';
        return;
    }

    eyebrowEl.textContent = `номинация · ${foundNom.title}`;
    titleEl.textContent = foundWork.username && foundWork.username !== '-'
        ? foundWork.username
        : `Работа ${foundWork.id}`;

    imgEl.src = foundWork.workImg;
    imgEl.alt = `Работа ${foundWork.id}`;

    imgEl.addEventListener('error', () => {
        imgEl.classList.add('error');
        titleEl.textContent = 'Изображение недоступно';
    });
});