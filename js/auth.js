import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  sendEmailVerification
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

let currentUser = null;

const waitFirebase = setInterval(() => {
  if (window.firebaseReady) {
    clearInterval(waitFirebase);
    initAuth();
  }
}, 100);

function initAuth() {
  const auth = window.firebaseAuth;

  onAuthStateChanged(auth, (user) => {
    if (user) {
      if (!user.emailVerified) {
        currentUser = null; 
        updateLoginButton();
      } else {
        currentUser = { email: user.email, uid: user.uid };
        updateLoginButton();
      }
    } else {
      currentUser = null;
      updateLoginButton();
    }
  });

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.addEventListener('click', openAuthModal);
  
  const closeBtn = document.getElementById('closeAuthBtn');
  if (closeBtn) closeBtn.addEventListener('click', closeAuthModal);

  const loginSubmit = document.getElementById('loginSubmitBtn');
  if (loginSubmit) loginSubmit.addEventListener('click', handleLogin);

  const registerSubmit = document.getElementById('registerSubmitBtn');
  if (registerSubmit) registerSubmit.addEventListener('click', handleRegister);

  const authInputs = document.querySelectorAll('.auth-input');
  authInputs.forEach(input => {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const activeTab = document.querySelector('.auth-tab.active');
        if (!activeTab) return;
        activeTab.dataset.tab === 'login' ? handleLogin() : handleRegister();
      }
    });
  });
}

function openAuthModal() {
  if (currentUser) {
    logout();
    return;
  }
  document.getElementById('authModal').style.display = 'flex';
}

function closeAuthModal() {
  document.getElementById('authModal').style.display = 'none';
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
}

async function handleRegister() {
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;
  const btn = document.getElementById('registerSubmitBtn');

  if (!email || !password) return showToast('Заполните все поля');
  if (password !== confirm) return showToast('Пароли не совпадают');
  if (password.length < 6) return showToast('Пароль должен быть не менее 6 символов');

  btn.disabled = true;
  btn.textContent = 'Создание...';

  try {
    const userCredential = await createUserWithEmailAndPassword(window.firebaseAuth, email, password);
    await sendEmailVerification(userCredential.user);

    showToast('Регистрация успешна! Проверьте почту и перейдите по ссылке, чтобы активировать аккаунт.');
    await signOut(window.firebaseAuth);
    closeAuthModal();
  } catch (e) {
    if (e.code === 'auth/email-already-in-use') {
      showToast('Этот email уже зарегистрирован. Войдите.');
    } else {
      showToast('Ошибка: ' + e.message);
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Создать аккаунт';
  }
}

async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const btn = document.getElementById('loginSubmitBtn');

  if (!email || !password) return showToast('Заполните все поля');

  btn.disabled = true;
  btn.textContent = 'Вход...';

  try {
    await signInWithEmailAndPassword(window.firebaseAuth, email, password);
    showToast('Вход выполнен');
    closeAuthModal();
  } catch (e) {
    showToast('Ошибка: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Войти';
  }
}

async function logout() {
  try {
    await signOut(window.firebaseAuth);
    showToast('Вы вышли из аккаунта');
  } catch (e) {
    showToast('Ошибка выхода');
  }
}

function updateLoginButton() {
  const btn = document.getElementById('loginBtn');
  if (!btn) return;
  if (currentUser) {
    btn.innerText = `Выйти (${currentUser.email.split('@')[0]})`;
    btn.style.borderColor = '#ff00ff';
    btn.style.color = '#ff00ff';
  } else {
    btn.innerText = 'Войти';
    btn.style.borderColor = 'var(--yellow)';
    btn.style.color = 'var(--yellow)';
  }
}

window.switchAuthTab = switchAuthTab;
window.openAuthModal = openAuthModal;