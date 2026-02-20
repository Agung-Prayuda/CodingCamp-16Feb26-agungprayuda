class Todo {
    constructor(task, dueDate) {
        this.id = Date.now() + Math.random().toString(36).substr(2, 9);
        this.task = task;
        this.dueDate = dueDate || this.getDefaultDate();
        this.status = 'active';
        this.createdAt = new Date().toISOString();
    }

    getDefaultDate() {
        const today = new Date();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const yyyy = today.getFullYear();
        return `${mm}/${dd}/${yyyy}`;
    }
}

class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.initElements();
        this.initEventListeners();
        this.render();
    }

    initElements() {
        this.todoInput = document.getElementById('todoInput');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.addBtn = document.getElementById('addTodoBtn');
        this.filterSelect = document.getElementById('filterSelect');
        this.todoCount = document.getElementById('todoCount');
        this.tableBody = document.getElementById('todoTableBody');
        this.emptyRow = document.getElementById('emptyRow');
        this.deleteAllBtn = document.getElementById('deleteAllBtn');
        
        this.setDefaultDate();
    }

    setDefaultDate() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        this.dueDateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    loadTodos() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    initEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        this.filterSelect.addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.render();
        });
        this.deleteAllBtn.addEventListener('click', () => this.deleteAllTodos());
    }

    addTodo() {
        const task = this.todoInput.value.trim();
        if (!task) {
            alert('Please enter a task!');
            return;
        }

        const dueDate = this.formatDate(this.dueDateInput.value);
        const newTodo = new Todo(task, dueDate);
        
        this.todos.unshift(newTodo); 
        this.saveTodos();
        this.todoInput.value = ''; 
        this.setDefaultDate(); 
        this.render();
    }

    formatDate(dateString) {
        if (!dateString) return this.getTodayDate();
        const [yyyy, mm, dd] = dateString.split('-');
        return `${mm}/${dd}/${yyyy}`;
    }

    getTodayDate() {
        const today = new Date();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const yyyy = today.getFullYear();
        return `${mm}/${dd}/${yyyy}`;
    }

    toggleStatus(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.status = todo.status === 'active' ? 'completed' : 'active';
            this.saveTodos();
            this.render();
        }
    }

    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    deleteAllTodos() {
        if (this.todos.length === 0) {
            alert('No tasks to delete!');
            return;
        }
        
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.todos = [];
            this.saveTodos();
            this.render();
        }
    }

    getFilteredTodos() {
        switch(this.currentFilter) {
            case 'active':
                return this.todos.filter(t => t.status === 'active');
            case 'completed':
                return this.todos.filter(t => t.status === 'completed');
            default:
                return this.todos;
        }
    }

    updateTaskCount() {
        const filteredTodos = this.getFilteredTodos();
        const activeCount = this.todos.filter(t => t.status === 'active').length;
        const completedCount = this.todos.filter(t => t.status === 'completed').length;
        
        let countText = '';
        if (this.currentFilter === 'all') {
            countText = `${this.todos.length} task${this.todos.length !== 1 ? 's' : ''}`;
        } else if (this.currentFilter === 'active') {
            countText = `${activeCount} active task${activeCount !== 1 ? 's' : ''}`;
        } else {
            countText = `${completedCount} completed task${completedCount !== 1 ? 's' : ''}`;
        }
        
        this.todoCount.textContent = countText;
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        this.tableBody.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            const emptyRowClone = this.emptyRow.cloneNode(true);
            this.tableBody.appendChild(emptyRowClone);
        } else {
            filteredTodos.forEach(todo => {
                const row = this.createTodoRow(todo);
                this.tableBody.appendChild(row);
            });
        }
        
        this.updateTaskCount();
    }

    createTodoRow(todo) {
        const row = document.createElement('tr');
        row.className = 'border-b border-gray-200 hover:bg-gray-50 transition duration-200';
    
        const taskCell = document.createElement('td');
        taskCell.className = 'px-4 py-3';
        const taskSpan = document.createElement('span');
        taskSpan.className = todo.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800';
        taskSpan.textContent = todo.task;
        taskCell.appendChild(taskSpan);
        
        const dateCell = document.createElement('td');
        dateCell.className = 'px-4 py-3';
        dateCell.textContent = todo.dueDate;
        
        const statusCell = document.createElement('td');
        statusCell.className = 'px-4 py-3';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'status-checkbox';
        checkbox.checked = todo.status === 'completed';
        checkbox.addEventListener('change', () => this.toggleStatus(todo.id));
        statusCell.appendChild(checkbox);
        
        const actionsCell = document.createElement('td');
        actionsCell.className = 'px-4 py-3';
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn text-red-500 hover:text-red-700';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));
        actionsCell.appendChild(deleteBtn);
        
        row.appendChild(taskCell);
        row.appendChild(dateCell);
        row.appendChild(statusCell);
        row.appendChild(actionsCell);
        
        return row;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});