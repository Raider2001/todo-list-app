// ===== TODO APP CLASS-BASED ARCHITECTURE =====

/**
 * TodoApp Class - Main application controller
 * This class manages the entire todo application state and behavior
 * 
 * LEARNING NOTE: A CLASS is like a blueprint for creating objects.
 * Think of it as a template that defines what properties and methods
 * an object will have. When you create an object from a class, 
 * it's called "instantiation" or "creating an instance"
 */
class TodoApp {
    // CONSTRUCTOR - This method runs automatically when you create a new TodoApp object
    constructor() {
        // PROPERTIES - These are variables that belong to this specific object
        this.todos = []; // Array to store all todo items
        this.currentFilter = 'all'; // Current filter state
        this.nextId = 1; // Counter for unique IDs
        
        // DOM ELEMENTS - Store references to HTML elements we'll manipulate
        this.todoForm = document.getElementById('todoForm');
        this.todoInput = document.getElementById('todoInput');
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
        this.todoCount = document.getElementById('todoCount');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.clearAllBtn = document.getElementById('clearAll');
        
        // Initialize the app
        this.init();
    }
    
    /**
     * INIT METHOD - Sets up event listeners and loads saved data
     * This is called once when the app starts
     */
    init() {
        // Load todos from browser's local storage
        this.loadFromStorage();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Render the initial state
        this.render();
        
        console.log('📝 Todo App initialized successfully!');
    }
    
    /**
     * SETUP EVENT LISTENERS - Connects HTML elements to JavaScript functions
     * This demonstrates how we handle user interactions
     */
    setupEventListeners() {
        // Form submission (when user presses Enter or clicks Add button)
        this.todoForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent page refresh
            this.addTodo();
        });
        
        // Filter button clicks
        this.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Clear buttons
        this.clearCompletedBtn.addEventListener('click', () => {
            this.clearCompleted();
        });
        
        this.clearAllBtn.addEventListener('click', () => {
            this.clearAll();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+Enter to add todo from anywhere
            if (e.ctrlKey && e.key === 'Enter') {
                this.todoInput.focus();
            }
        });
    }
    
    /**
     * ADD TODO METHOD - Creates a new todo item
     * This demonstrates how methods work within a class
     */
    addTodo() {
        const text = this.todoInput.value.trim();
        
        // Validation
        if (!text) {
            this.showMessage('Please enter a task!', 'error');
            return;
        }
        
        if (text.length > 100) {
            this.showMessage('Task is too long! Maximum 100 characters.', 'error');
            return;
        }
        
        // Create new todo object
        const newTodo = {
            id: this.nextId++,
            text: text,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };
        
        // Add to the beginning of the array (newest first)
        this.todos.unshift(newTodo);
        
        // Clear input
        this.todoInput.value = '';
        
        // Save and re-render
        this.saveToStorage();
        this.render();
        
        // Show success message
        this.showMessage('Task added successfully! ✅', 'success');
        
        console.log('✅ Added todo:', newTodo);
    }
    
    /**
     * TOGGLE TODO METHOD - Marks a todo as completed/uncompleted
     * @param {number} id - The ID of the todo to toggle
     */
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        
        if (todo) {
            todo.completed = !todo.completed;
            todo.completedAt = todo.completed ? new Date().toISOString() : null;
            
            this.saveToStorage();
            this.render();
            
            const status = todo.completed ? 'completed' : 'pending';
            console.log(`🔄 Todo ${id} marked as ${status}`);
        }
    }
    
    /**
     * DELETE TODO METHOD - Removes a todo from the list
     * @param {number} id - The ID of the todo to delete
     */
    deleteTodo(id) {
        const todoIndex = this.todos.findIndex(todo => todo.id === id);
        
        if (todoIndex !== -1) {
            const deletedTodo = this.todos[todoIndex];
            this.todos.splice(todoIndex, 1);
            
            this.saveToStorage();
            this.render();
            
            this.showMessage('Task deleted! 🗑️', 'info');
            console.log('🗑️ Deleted todo:', deletedTodo);
        }
    }
    
    /**
     * EDIT TODO METHOD - Updates the text of an existing todo
     * @param {number} id - The ID of the todo to edit
     * @param {string} newText - The new text for the todo
     */
    editTodo(id, newText) {
        const todo = this.todos.find(todo => todo.id === id);
        
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            todo.updatedAt = new Date().toISOString();
            
            this.saveToStorage();
            this.render();
            
            this.showMessage('Task updated! ✏️', 'success');
            console.log('✏️ Updated todo:', todo);
        }
    }
    
    /**
     * SET FILTER METHOD - Changes which todos are displayed
     * @param {string} filter - 'all', 'pending', or 'completed'
     */
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.filterButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.filter === filter);
        });
        
        this.render();
        console.log('🔍 Filter changed to:', filter);
    }
    
    /**
     * GET FILTERED TODOS - Returns todos based on current filter
     * This is a GETTER method that processes data
     */
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'pending':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }
    
    /**
     * CLEAR COMPLETED METHOD - Removes all completed todos
     */
    clearCompleted() {
        const completedCount = this.todos.filter(todo => todo.completed).length;
        
        if (completedCount === 0) {
            this.showMessage('No completed tasks to clear!', 'info');
            return;
        }
        
        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveToStorage();
        this.render();
        
        this.showMessage(`Cleared ${completedCount} completed task(s)! 🧹`, 'success');
    }
    
    /**
     * CLEAR ALL METHOD - Removes all todos with confirmation
     */
    clearAll() {
        if (this.todos.length === 0) {
            this.showMessage('No tasks to clear!', 'info');
            return;
        }
        
        if (confirm(`Are you sure you want to delete all ${this.todos.length} task(s)? This cannot be undone.`)) {
            const count = this.todos.length;
            this.todos = [];
            this.saveToStorage();
            this.render();
            
            this.showMessage(`Cleared all ${count} task(s)! 🧹`, 'success');
        }
    }
    
    /**
     * RENDER METHOD - Updates the display with current todo data
     * This is where we manipulate the DOM (HTML elements)
     */
    render() {
        const filteredTodos = this.getFilteredTodos();
        
        // Clear existing todos
        this.todoList.innerHTML = '';
        
        // Show/hide empty state
        if (filteredTodos.length === 0) {
            this.emptyState.classList.remove('hidden');
            this.updateEmptyStateMessage();
        } else {
            this.emptyState.classList.add('hidden');
            
            // Render each todo
            filteredTodos.forEach(todo => {
                this.renderTodoItem(todo);
            });
        }
        
        // Update stats
        this.updateStats();
        
        // Update button states
        this.updateButtonStates();
    }
    
    /**
     * RENDER TODO ITEM - Creates HTML for a single todo
     * @param {Object} todo - The todo object to render
     */
    renderTodoItem(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                 onclick="todoApp.toggleTodo(${todo.id})">
            </div>
            
            <span class="todo-text" ondblclick="todoApp.startEdit(${todo.id})">${this.escapeHtml(todo.text)}</span>
            
            <div class="todo-actions">
                <button class="edit-btn" onclick="todoApp.startEdit(${todo.id})" title="Edit task">
                    ✏️
                </button>
                <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})" title="Delete task">
                    🗑️
                </button>
            </div>
        `;
        
        this.todoList.appendChild(li);
    }
    
    /**
     * START EDIT METHOD - Converts todo text to input field for editing
     * @param {number} id - The ID of the todo to edit
     */
    startEdit(id) {
        const todoItem = document.querySelector(`[data-id="${id}"]`);
        const textSpan = todoItem.querySelector('.todo-text');
        const currentText = textSpan.textContent;
        
        // Create input field
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'todo-edit-input';
        input.style.cssText = `
            flex: 1;
            padding: 0.5rem;
            border: 2px solid #667eea;
            border-radius: 6px;
            font-size: 1rem;
            background: white;
        `;
        
        // Replace text with input
        textSpan.replaceWith(input);
        input.focus();
        input.select();
        
        // Handle save/cancel
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText && newText !== currentText) {
                this.editTodo(id, newText);
            } else {
                this.render(); // Cancel edit
            }
        };
        
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                saveEdit();
            } else if (e.key === 'Escape') {
                this.render(); // Cancel edit
            }
        });
    }
    
    /**
     * UPDATE STATS - Updates the task counter display
     */
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const pending = total - completed;
        
        let statsText = '';
        
        switch (this.currentFilter) {
            case 'pending':
                statsText = `${pending} pending task${pending !== 1 ? 's' : ''}`;
                break;
            case 'completed':
                statsText = `${completed} completed task${completed !== 1 ? 's' : ''}`;
                break;
            default:
                statsText = `${total} total task${total !== 1 ? 's' : ''}`;
        }
        
        this.todoCount.textContent = statsText;
    }
    
    /**
     * UPDATE BUTTON STATES - Enable/disable action buttons based on todo state
     */
    updateButtonStates() {
        const hasCompleted = this.todos.some(todo => todo.completed);
        const hasAny = this.todos.length > 0;
        
        this.clearCompletedBtn.disabled = !hasCompleted;
        this.clearAllBtn.disabled = !hasAny;
        
        // Visual feedback for disabled buttons
        this.clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0.5';
        this.clearAllBtn.style.opacity = hasAny ? '1' : '0.5';
    }
    
    /**
     * UPDATE EMPTY STATE MESSAGE - Customizes empty state based on filter
     */
    updateEmptyStateMessage() {
        const emptyIcon = this.emptyState.querySelector('.empty-icon');
        const emptyTitle = this.emptyState.querySelector('h3');
        const emptyText = this.emptyState.querySelector('p');
        
        switch (this.currentFilter) {
            case 'pending':
                emptyIcon.textContent = '🎉';
                emptyTitle.textContent = 'All tasks completed!';
                emptyText.textContent = 'Great job! You\'ve completed all your pending tasks.';
                break;
            case 'completed':
                emptyIcon.textContent = '📝';
                emptyTitle.textContent = 'No completed tasks yet';
                emptyText.textContent = 'Complete some tasks to see them here.';
                break;
            default:
                emptyIcon.textContent = '✨';
                emptyTitle.textContent = 'No tasks yet!';
                emptyText.textContent = 'Add a task above to get started on your productivity journey.';
        }
    }
    
    /**
     * SHOW MESSAGE - Displays temporary feedback messages
     * @param {string} message - The message to show
     * @param {string} type - 'success', 'error', or 'info'
     */
    showMessage(message, type = 'info') {
        // Remove existing message
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        `;
        
        // Set color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6'
        };
        messageEl.style.background = colors[type] || colors.info;
        
        document.body.appendChild(messageEl);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.style.animation = 'slideOutRight 0.3s ease-out';
                setTimeout(() => messageEl.remove(), 300);
            }
        }, 3000);
    }
    
    /**
     * ESCAPE HTML - Prevents XSS attacks by escaping HTML characters
     * @param {string} text - Text to escape
     * @returns {string} - Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    /**
     * SAVE TO STORAGE - Persists todos to browser's local storage
     */
    saveToStorage() {
        try {
            const data = {
                todos: this.todos,
                nextId: this.nextId,
                lastSaved: new Date().toISOString()
            };
            localStorage.setItem('todoApp', JSON.stringify(data));
        } catch (error) {
            console.error('Failed to save to storage:', error);
            this.showMessage('Failed to save data!', 'error');
        }
    }
    
    /**
     * LOAD FROM STORAGE - Retrieves saved todos from browser's local storage
     */
    loadFromStorage() {
        try {
            const saved = localStorage.getItem('todoApp');
            if (saved) {
                const data = JSON.parse(saved);
                this.todos = data.todos || [];
                this.nextId = data.nextId || 1;
                console.log('📖 Loaded data from storage:', data);
            }
        } catch (error) {
            console.error('Failed to load from storage:', error);
            this.showMessage('Failed to load saved data!', 'error');
        }
    }
    
    /**
     * GET STATISTICS - Returns various statistics about todos
     * This is a useful method for debugging and analytics
     */
    getStatistics() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const pending = total - completed;
        
        return {
            total,
            completed,
            pending,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }
    
    /**
     * EXPORT TODOS - Returns todos as JSON for backup/sharing
     */
    exportTodos() {
        return JSON.stringify(this.todos, null, 2);
    }
    
    /**
     * IMPORT TODOS - Imports todos from JSON data
     * @param {string} jsonData - JSON string of todos
     */
    importTodos(jsonData) {
        try {
            const importedTodos = JSON.parse(jsonData);
            this.todos = importedTodos;
            this.saveToStorage();
            this.render();
            this.showMessage('Todos imported successfully!', 'success');
        } catch (error) {
            this.showMessage('Failed to import todos!', 'error');
        }
    }
}

// ===== APP INITIALIZATION =====
// This creates an INSTANCE (object) of the TodoApp class
// When you write "new TodoApp()", you're calling the constructor
let todoApp;

// Wait for the HTML to fully load before starting the app
document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp(); // This creates the actual app object
    
    // Make it available globally for debugging
    window.todoApp = todoApp;
    
    console.log('🚀 Todo App is ready!');
    console.log('💡 Try typing "todoApp.getStatistics()" in the browser console');
});

// ===== ADDITIONAL CSS FOR ANIMATIONS =====
// This adds the slide animations for messages
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);