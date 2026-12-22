
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const ADMIN_UID = "A5ymruaFQZhWAtKqWp9kVRE5bFk2";
document.addEventListener('DOMContentLoaded', () => {
    const unsubscribe = onAuthStateChanged(window.firebaseAuth, (user) => {
        unsubscribe();

        if (user && user.uid === ADMIN_UID) {
            document.getElementById('accessDenied').style.display = 'none';
            document.getElementById('adminContent').style.display = 'block';
            loadData();
        } else {
            document.getElementById('accessDenied').style.display = 'block';
            document.getElementById('adminContent').style.display = 'none';
        }
    });

    document.getElementById('refreshBtn').addEventListener('click', loadData);
});

async function loadData() {
    const container = document.getElementById('tablesContainer');
    const stats = document.getElementById('adminStats');
    
    container.innerHTML = '<div style="text-align:center; color: var(--text-dim);">Загрузка...</div>';
    stats.textContent = '';

    try {
        const snapshot = await getDocs(collection(window.firebaseDb, 'votes'));
        
        const allVotes = [];
        snapshot.forEach(doc => allVotes.push(doc.data()));

        stats.textContent = `Всего проголосовало: ${allVotes.length} чел.`;

        container.innerHTML = '';

        nominations.forEach(nom => {
            const counts = {};
            allVotes.forEach(vote => {
                if (vote.selections && vote.selections[nom.id]) {
                    vote.selections[nom.id].forEach(workId => {
                        counts[workId] = (counts[workId] || 0) + 1;
                    });
                }
            });

            // Сортируем по количеству голосов
            const sortedNominees = [...nom.nominees].sort((a, b) => {
                return (counts[b.id] || 0) - (counts[a.id] || 0);
            });

            const tableBlock = document.createElement('div');
            tableBlock.className = 'admin-table-wrap';
            
            // Убрали колонку "Работа (ID)", оставили №, Username, Голоса
            tableBlock.innerHTML = `
                <h3>${nom.title}</h3>
                <table>
                    <thead>
                        <tr>
                            <th style="width: 50px;">№</th>
                            <th>Username</th>
                            <th style="width: 100px;">Голоса</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sortedNominees.map((n, index) => {
                            const count = counts[n.id] || 0;
                            const isFirst = index === 0 && count > 0 ? 'first-place' : '';
                            return `
                                <tr class="${isFirst}">
                                    <td>${index + 1}</td>
                                    <td>${n.username !== '-' ? n.username : '—'}</td>
                                    <td><strong>${count}</strong></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
            container.appendChild(tableBlock);
        });

    } catch (e) {
        console.error(e);
        container.innerHTML = `<div style="color: red;">Ошибка: ${e.message}</div>`;
        stats.textContent = 'Ошибка загрузки';
    }
}