const API_URL = '/api/todos';
const AUTH_URL = '/api/auth';

// Elements
const authSection = document.getElementById('auth-section');
const mainApp = document.getElementById('main-app');
const authForm = document.getElementById('auth-form');
const authMessage = document.getElementById('auth-message');
const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout-btn');

const todoList = document.getElementById('todo-list');
const titleInput = document.getElementById('todo-title');
const descInput = document.getElementById('todo-desc');
const addBtn = document.getElementById('add-btn');
const stats = document.getElementById('stats');

let isLogin = true;

// Auth Logic
loginTab.addEventListener('click', () => {
    isLogin = true;
    loginTab.classList.add('active');
    registerTab.classList.remove('active');
    authSubmitBtn.innerText = 'Login';
    authMessage.innerText = '';
});

registerTab.addEventListener('click', () => {
    isLogin = false;
    registerTab.classList.add('active');
    loginTab.classList.remove('active');
    authSubmitBtn.innerText = 'Register';
    authMessage.innerText = '';
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = usernameInput.value;
    const password = passwordInput.value;
    const endpoint = isLogin ? '/login' : '/register';

    try {
        const res = await fetch(`${AUTH_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (res.ok) {
            if (isLogin) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                showApp();
            } else {
                authMessage.innerText = 'Registration successful! Please login.';
                authMessage.className = 'auth-message success';
                // Switch to login tab
                loginTab.click();
            }
        } else {
            authMessage.innerText = data.error || 'Authentication failed';
            authMessage.className = 'auth-message error';
        }
    } catch (err) {
        authMessage.innerText = 'Server error';
        authMessage.className = 'auth-message error';
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    showAuth();
});

function showAuth() {
    authSection.classList.remove('hidden');
    mainApp.classList.add('hidden');
    usernameInput.value = '';
    passwordInput.value = '';
}

function showApp() {
    authSection.classList.add('hidden');
    mainApp.classList.remove('hidden');
    userDisplay.innerText = `Logged in as: ${localStorage.getItem('username')}`;
    fetchTodos();
}

// Todo Logic
async function fetchTodos() {
    const token = localStorage.getItem('token');
    if (!token) return showAuth();

    try {
        const res = await fetch(API_URL, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401 || res.status === 403) return logoutBtn.click();
        const todos = await res.json();
        renderTodos(todos);
    } catch (err) {
        console.error('Error fetching todos:', err);
    }
}

function renderTodos(todos) {
    todoList.innerHTML = '';
    let remaining = 0;

    todos.forEach(todo => {
        if (!todo.completed) remaining++;

        const div = document.createElement('div');
        div.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        div.innerHTML = `
            <div class="todo-content">
                <h3>${todo.title}</h3>
                <p>${todo.description || ''}</p>
            </div>
            <div class="todo-actions">
                <button class="action-btn complete-btn" onclick="toggleTodo(${todo.id}, '${todo.title}', '${todo.description}', ${todo.completed})">
                    ${todo.completed ? '↺' : '✓'}
                </button>
                <button class="action-btn delete-btn" onclick="deleteTodo(${todo.id})">
                    ✕
                </button>
            </div>
        `;
        todoList.appendChild(div);
    });

    stats.innerText = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;
}

addBtn.addEventListener('click', async () => {
    const title = titleInput.value.trim();
    const description = descInput.value.trim();
    const token = localStorage.getItem('token');

    if (!title) return alert('Please enter a title');

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, description })
        });

        if (res.ok) {
            titleInput.value = '';
            descInput.value = '';
            fetchTodos();
        }
    } catch (err) {
        console.error('Error adding todo:', err);
    }
});

window.toggleTodo = async (id, title, description, completed) => {
    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, description, completed: !completed })
        });
        fetchTodos();
    } catch (err) {
        console.error('Error toggling todo:', err);
    }
};

window.deleteTodo = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchTodos();
    } catch (err) {
        console.error('Error deleting todo:', err);
    }
};

// Initial state
if (localStorage.getItem('token')) {
    showApp();
} else {
    showAuth();
}
