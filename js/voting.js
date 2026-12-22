function handleVoteClick() {
    if (!currentUser) {
        showToast('Необходимо войти в аккаунт!');
        openLogin();
        return;
    }
    openVoteModal(0);
}

function openVoteModal(index) {
    if (!currentUser) {
        showToast('Пожалуйста, войдите в аккаунт.');
        openLogin();
        return;
    }
    currentNominationIndex = index;
    tempSelected = votes[nominations[index].id] ? [...votes[nominations[index].id]] : [];
    renderVoteModal();
    document.getElementById('voteModal').style.display = 'flex';
}

function renderVoteModal() {
    const nom = nominations[currentNominationIndex];
    document.getElementById('modalTitle').innerText = nom.title;
    const list = document.getElementById('nomineeList');
    list.innerHTML = nom.nominees.map(nominee => {
        const isSelected = tempSelected.includes(nominee.id);
        return `
            <div class="nominee-card ${isSelected ? 'selected' : ''}" data-id="${nominee.id}">
                <img src="${nominee.workImg}" alt="work" class="work-img" data-img="${nominee.workImg}">
                <p>${nominee.username}</p>
                <small>(Нажмите на картинку, чтобы открыть)</small>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.nominee-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('work-img')) {
                window.open(e.target.dataset.img, '_blank');
            } else {
                toggleNominee(card.dataset.id);
            }
        });
    });
}

function toggleNominee(id) {
    const index = tempSelected.indexOf(id);
    if (index > -1) {
        tempSelected.splice(index, 1);
    } else {
        if (tempSelected.length < 3) {
            tempSelected.push(id);
        } else {
            showToast('Можно выбрать не более 3 номинантов!');
            return;
        }
    }
    renderVoteModal();
}

function nextNomination() {
    votes[nominations[currentNominationIndex].id] = [...tempSelected];
    localStorage.setItem('df_votes', JSON.stringify(votes));
    if (currentNominationIndex < nominations.length - 1) {
        currentNominationIndex++;
        tempSelected = votes[nominations[currentNominationIndex].id] ? [...votes[nominations[currentNominationIndex].id]] : [];
        renderVoteModal();
    } else {
        closeModal();
        showToast('Ваш голос успешно сохранен во всех номинациях!');
    }
}

function prevNomination() {
    if (currentNominationIndex > 0) {
        votes[nominations[currentNominationIndex].id] = [...tempSelected];
        localStorage.setItem('df_votes', JSON.stringify(votes));
        currentNominationIndex--;
        tempSelected = votes[nominations[currentNominationIndex].id] ? [...votes[nominations[currentNominationIndex].id]] : [];
        renderVoteModal();
    }
}

function closeModal() {
    document.getElementById('voteModal').style.display = 'none';
}