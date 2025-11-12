const API_BASE = '/api/todos';

let todos = [];
let isLoading = false;
let currentFilter = 'all';

const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const pendingCount = document.getElementById('pendingCount');
const charCount = document.getElementById('charCount');

// Load todos on page load
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    
    // Enter key support
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !isLoading) {
            addTodo();
        }
    });
    
    // Character count
    todoInput.addEventListener('input', () => {
        const length = todoInput.value.length;
        charCount.textContent = `${length}/500`;
        if (length > 450) {
            charCount.style.color = '#ef4444';
        } else {
            charCount.style.color = 'var(--text-muted)';
        }
    });
    
    addBtn.addEventListener('click', addTodo);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K to focus input
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            todoInput.focus();
        }
    });
    
    // Auto-focus input
    todoInput.focus();
});

async function loadTodos() {
    isLoading = true;
    setLoading(true);
    
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error('Failed to load todos');
        
        todos = await response.json();
        renderTodos();
        updateStats();
    } catch (error) {
        console.error('Error loading todos:', error);
        showError('할 일을 불러오는데 실패했습니다.');
    } finally {
        isLoading = false;
        setLoading(false);
    }
}

async function addTodo() {
    const content = todoInput.value.trim();
    if (!content || isLoading) {
        if (!content) {
            showError('할 일을 입력해주세요.');
        }
        todoInput.focus();
        return;
    }
    
    if (content.length > 500) {
        showError('할 일은 500자 이하로 입력해주세요.');
        todoInput.focus();
        return;
    }
    
    isLoading = true;
    setButtonLoading(true);
    
    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ content }),
        });
        
        if (!response.ok) throw new Error('Failed to create todo');
        
        const newTodo = await response.json();
        todos.unshift(newTodo);
        renderTodos();
        updateStats();
        
        todoInput.value = '';
        charCount.textContent = '0/500';
        charCount.style.color = 'var(--text-muted)';
        todoInput.focus();
        
        // Success feedback
        showSuccess('할 일이 추가되었습니다!');
    } catch (error) {
        console.error('Error adding todo:', error);
        showError('할 일을 추가하는데 실패했습니다.');
    } finally {
        isLoading = false;
        setButtonLoading(false);
    }
}

async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo || isLoading) return;
    
    isLoading = true;
    
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                completed: !todo.completed,
            }),
        });
        
        if (!response.ok) throw new Error('Failed to update todo');
        
        const updatedTodo = await response.json();
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos[index] = updatedTodo;
        }
        
        renderTodos();
        updateStats();
        
        // Success feedback
        showSuccess(todo.completed ? '할 일이 다시 활성화되었습니다!' : '할 일을 완료했습니다! 🎉');
    } catch (error) {
        console.error('Error updating todo:', error);
        showError('할 일을 업데이트하는데 실패했습니다.');
    } finally {
        isLoading = false;
    }
}

async function deleteTodo(id) {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    
    if (isLoading) return;
    isLoading = true;
    
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Failed to delete todo');
        
        todos = todos.filter(t => t.id !== id);
        renderTodos();
        updateStats();
        
        showSuccess('할 일이 삭제되었습니다.');
    } catch (error) {
        console.error('Error deleting todo:', error);
        showError('할 일을 삭제하는데 실패했습니다.');
    } finally {
        isLoading = false;
    }
}

function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    todoList.innerHTML = filteredTodos.map((todo, index) => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" style="animation-delay: ${index * 0.05}s">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo(${todo.id})"
            />
            <div class="todo-content" onclick="toggleTodo(${todo.id})">${escapeHtml(todo.content)}</div>
            <div class="todo-actions">
                <button class="todo-btn" onclick="event.stopPropagation(); deleteTodo(${todo.id})" title="삭제">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

function getFilteredTodos() {
    switch (currentFilter) {
        case 'completed':
            return todos.filter(t => t.completed);
        case 'pending':
            return todos.filter(t => !t.completed);
        default:
            return todos;
    }
}

function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    
    // Animate number changes
    animateValue(totalCount, parseInt(totalCount.textContent) || 0, total);
    animateValue(completedCount, parseInt(completedCount.textContent) || 0, completed);
    animateValue(pendingCount, parseInt(pendingCount.textContent) || 0, pending);
}

function animateValue(element, start, end) {
    if (start === end) {
        element.textContent = end;
        return;
    }
    
    const duration = 300;
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setLoading(loading) {
    if (loading) {
        todoList.innerHTML = '<div class="loading-state">로딩 중...</div>';
    }
}

function setButtonLoading(loading) {
    if (loading) {
        addBtn.disabled = true;
        addBtn.style.opacity = '0.6';
        addBtn.innerHTML = '<span class="btn-icon">⏳</span> 추가 중...';
    } else {
        addBtn.disabled = false;
        addBtn.style.opacity = '1';
        addBtn.innerHTML = '<span class="btn-icon">+</span> 추가';
    }
}

function showError(message) {
    const notification = createNotification(message, 'error');
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

function showSuccess(message) {
    const notification = createNotification(message, 'success');
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
}

function createNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 12px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        ${type === 'error' ? 'background: #ef4444;' : 'background: #10b981;'}
    `;
    return notification;
}
