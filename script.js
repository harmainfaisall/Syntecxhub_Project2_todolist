document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('empty-state');
    const activeCountEl = document.getElementById('active-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const themeToggle = document.getElementById('theme-toggle');
    const moonIcon = document.getElementById('moon-icon');
    const sunIcon = document.getElementById('sun-icon');
    
    // State
    let tasks = JSON.parse(localStorage.getItem('zenTasks')) || [];
    let currentFilter = 'all';
    let isDarkMode = true; // body has dark-mode by default in HTML

    // Init Theme
    const savedTheme = localStorage.getItem('zenTheme');
    if (savedTheme === 'light') {
        isDarkMode = false;
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
        moonIcon.style.display = 'none';
        sunIcon.style.display = 'block';
    }

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        isDarkMode = !isDarkMode;
        if (isDarkMode) {
            document.body.classList.remove('light-mode');
            document.body.classList.add('dark-mode');
            moonIcon.style.display = 'block';
            sunIcon.style.display = 'none';
            localStorage.setItem('zenTheme', 'dark');
        } else {
            document.body.classList.remove('dark-mode');
            document.body.classList.add('light-mode');
            moonIcon.style.display = 'none';
            sunIcon.style.display = 'block';
            localStorage.setItem('zenTheme', 'light');
        }
    });

    // Save tasks to local storage
    const saveTasks = () => {
        localStorage.setItem('zenTasks', JSON.stringify(tasks));
    };

    // Render tasks
    const renderTasks = () => {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        if (filteredTasks.length === 0) {
            emptyState.classList.add('visible');
            let msg = "Your mind is clear. Add a task to begin.";
            if (currentFilter === 'active') msg = "All caught up! No active tasks.";
            if (currentFilter === 'completed') msg = "No completed tasks yet.";
            emptyState.querySelector('p').textContent = msg;
        } else {
            emptyState.classList.remove('visible');
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            let priorityColor = 'var(--priority-low)';
            if (task.priority === 'medium') priorityColor = 'var(--priority-med)';
            if (task.priority === 'high') priorityColor = 'var(--priority-high)';

            li.innerHTML = `
                <label class="task-checkbox-wrapper">
                    <input type="checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="custom-checkbox">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                </label>
                <div class="task-priority-indicator" style="background-color: ${priorityColor}"></div>
                <div class="task-content">
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;

            // Toggle completion
            const checkbox = li.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', () => toggleTaskStatus(task.id));
            
            // Delete task
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => {
                li.classList.add('fade-out');
                setTimeout(() => deleteTask(task.id), 300);
            });

            taskList.appendChild(li);
        });

        updateStats();
    };

    // Add task
    const addTask = () => {
        const text = taskInput.value.trim();
        if (!text) return;

        const priorityRadio = document.querySelector('input[name="priority"]:checked');
        const priority = priorityRadio ? priorityRadio.value : 'low';

        const newTask = {
            id: Date.now().toString(),
            text,
            priority,
            completed: false
        };

        tasks.unshift(newTask); // Add to beginning
        saveTasks();
        taskInput.value = '';
        renderTasks();
    };

    // Toggle status
    const toggleTaskStatus = (id) => {
        const taskIndex = tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            const wasCompleted = tasks[taskIndex].completed;
            tasks[taskIndex].completed = !wasCompleted;
            saveTasks();
            renderTasks();
            
            // Confetti if marked complete
            if (!wasCompleted && typeof confetti === 'function') {
                const activeTasks = tasks.filter(t => !t.completed).length;
                if (activeTasks === 0 && tasks.length > 0) {
                    // Celebration when all tasks are done!
                    confetti({
                        particleCount: 100,
                        spread: 70,
                        origin: { y: 0.6 },
                        colors: ['#ff2a5f', '#ff7e40', '#00e676']
                    });
                }
            }
        }
    };

    // Delete task
    const deleteTask = (id) => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    };

    // Update Stats
    const updateStats = () => {
        const activeTasks = tasks.filter(t => !t.completed).length;
        activeCountEl.textContent = activeTasks;
    };

    // Clear completed
    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
    });

    // Event Listeners for Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTasks();
        });
    });

    // Add task button
    addBtn.addEventListener('click', addTask);

    // Add task on enter
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Utility to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Initial render
    renderTasks();
});
