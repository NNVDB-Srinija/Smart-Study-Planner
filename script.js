// DOM elements
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskTypeInput = document.getElementById('task-type-input');
const daySelect = document.getElementById('day-select');
const dueDateInput = document.getElementById('due-date-input');
const taskList = document.getElementById('task-list');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const emptyMessage = document.getElementById('empty-message');
const timelineContainer = document.getElementById('timeline-container');

let tasks = [];
const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

taskTypeInput.addEventListener('change', (e) => {
    if (e.target.value === 'weekly') {
        daySelect.classList.remove('hidden');
        dueDateInput.classList.add('hidden');
    } else {
        daySelect.classList.add('hidden');
        dueDateInput.classList.remove('hidden');
    }
});

function loadTasks() {
    const storedTasks = localStorage.getItem('studyPlannerTasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }

    // Ensure all tasks have the reminderShown property
    tasks.forEach(task => {
        if (task.reminderShown === undefined) {
            task.reminderShown = false;
        }
    });

    renderAll();
}

function saveTasks() {
    localStorage.setItem('studyPlannerTasks', JSON.stringify(tasks));
}

function renderAll() {
    renderTasks();
    renderWeeklyTimeline();
    updateProgress();
}

function renderTasks() {
    taskList.innerHTML = '';
    if (tasks.length === 0) {
        emptyMessage.classList.remove('hidden');
    } else {
        emptyMessage.classList.add('hidden');
    }

    tasks.forEach((task, index) => {
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.type}-task ${task.completed ? 'completed' : ''}`;

        const taskContent = document.createElement('div');
        taskContent.className = 'task-content';

        const taskText = document.createElement('span');
        taskText.className = 'task-text';
        taskText.textContent = task.text;
        taskContent.appendChild(taskText);

        const taskMeta = document.createElement('span');
        taskMeta.className = 'task-meta';
        if (task.type === 'weekly') {
            taskMeta.textContent = `Every ${task.day}`;
        } else {
            taskMeta.textContent = task.dueDate ? `Due: ${task.dueDate}` : 'No due date';
        }
        taskContent.appendChild(taskMeta);

        taskItem.appendChild(taskContent);

        const taskActions = document.createElement('div');
        taskActions.className = 'task-actions';

        const completeBtn = document.createElement('button');
        completeBtn.className = 'task-btn complete-btn';
        completeBtn.innerHTML = '<i class="fas fa-check-circle"></i>';
        completeBtn.onclick = () => toggleComplete(index);
        taskActions.appendChild(completeBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-btn delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
        deleteBtn.onclick = () => deleteTask(index);
        taskActions.appendChild(deleteBtn);

        taskItem.appendChild(taskActions);
        taskList.appendChild(taskItem);
    });
}

function renderWeeklyTimeline() {
    timelineContainer.innerHTML = '';
    daysOfWeek.forEach(day => {
        const dayColumn = document.createElement('div');
        dayColumn.className = 'day-column';

        const dayHeader = document.createElement('div');
        dayHeader.className = 'day-header';
        dayHeader.textContent = day;
        dayColumn.appendChild(dayHeader);

        const dayTaskList = document.createElement('div');
        dayTaskList.className = 'day-task-list';

        const tasksForDay = tasks.filter(task => task.type === 'weekly' && task.day === day);
        if (tasksForDay.length > 0) {
            tasksForDay.forEach(task => {
                const taskItem = document.createElement('div');
                taskItem.className = `day-task-item weekly-task`;
                taskItem.textContent = task.text;
                dayTaskList.appendChild(taskItem);
            });
        }
        
        dayColumn.appendChild(dayTaskList);
        timelineContainer.appendChild(dayColumn);
    });
}

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskText = taskInput.value.trim();
    const taskType = taskTypeInput.value;
    const day = daySelect.value;
    const dueDate = dueDateInput.value;

    if (taskText !== '') {
        const newTask = {
            text: taskText,
            completed: false,
            type: taskType,
            dueDate: taskType === 'onetime' ? dueDate : null,
            day: taskType === 'weekly' ? day : null,
            reminderShown: false
        };
        tasks.push(newTask);
        saveTasks();
        taskInput.value = '';
        dueDateInput.value = '';
        renderAll();
    }
});

function toggleComplete(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderAll();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderAll();
}

function updateProgress() {
    if (tasks.length === 0) {
        progressBar.style.width = '0%';
        progressText.textContent = '0%';
        return;
    }
    const completedCount = tasks.filter(task => task.completed).length;
    const progressPercentage = (completedCount / tasks.length) * 100;
    progressBar.style.width = `${progressPercentage}%`;
    progressText.textContent = `${Math.round(progressPercentage)}%`;
}

function getToday() {
    const todayDate = new Date();
    const year = todayDate.getFullYear();
    const month = String(todayDate.getMonth() + 1).padStart(2, '0');
    const day = String(todayDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function showReminder(taskText) {
    const existingModal = document.querySelector('.reminder-modal');
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.className = 'reminder-modal';
    modal.innerHTML = `
        <span>🔔 Reminder: "${taskText}" is due today!</span>
        <button class="close-btn">&times;</button>
    `;
    document.body.appendChild(modal);

    modal.querySelector('.close-btn').addEventListener('click', () => {
        modal.remove();
    });

    setTimeout(() => {
        modal.remove();
    }, 10000);
}

function checkReminders() {
    const today = getToday();

    tasks.forEach(task => {
        if (task.type === 'onetime' && task.dueDate === today && !task.reminderShown) {
            showReminder(task.text);
            task.reminderShown = true;
        }
    });

    saveTasks();
}

window.onload = () => {
    loadTasks();
    checkReminders();
    setInterval(checkReminders, 60000); 
};