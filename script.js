// 待办事项管理应用类
class TodoApp {
    constructor() {
        // 初始化任务数组
        this.tasks = [];
        // 当前过滤器（all/active/completed）
        this.currentFilter = 'all';
        // 当前排序方式
        this.currentSort = 'created';
        // 当前编辑的任务ID
        this.editingTaskId = null;

        // 获取DOM元素
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.categorySelect = document.getElementById('categorySelect');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.sortSelect = document.getElementById('sortSelect');

        // 统计元素
        this.totalTasksEl = document.getElementById('totalTasks');
        this.activeTasksEl = document.getElementById('activeTasks');
        this.completedTasksEl = document.getElementById('completedTasks');

        // 模态框元素
        this.editModal = document.getElementById('editModal');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editPrioritySelect = document.getElementById('editPrioritySelect');
        this.editDueDateInput = document.getElementById('editDueDateInput');
        this.editCategorySelect = document.getElementById('editCategorySelect');

        // 初始化事件监听
        this.initializeEventListeners();
        // 从本地存储加载任务
        this.loadTasks();
        // 渲染任务列表
        this.renderTasks();
    }

    // 初始化所有事件监听器
    initializeEventListeners() {
        // 表单提交 - 添加新任务
        this.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // 过滤按钮点击事件
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // 排序选择变化事件
        this.sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.renderTasks();
        });

        // 清除已完成按钮
        document.getElementById('clearCompletedBtn').addEventListener('click', () => {
            this.clearCompleted();
        });

        // 模态框事件
        document.getElementById('closeModalBtn').addEventListener('click', () => {
            this.closeEditModal();
        });

        document.getElementById('cancelEditBtn').addEventListener('click', () => {
            this.closeEditModal();
        });

        document.getElementById('saveEditBtn').addEventListener('click', () => {
            this.saveEdit();
        });

        // 点击模态框背景关闭
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) {
                this.closeEditModal();
            }
        });
    }

    // 添加新任务
    addTask() {
        const taskText = this.taskInput.value.trim();
        
        // 验证输入不为空
        if (!taskText) {
            alert('请输入任务内容！');
            return;
        }

        // 创建任务对象
        const task = {
            id: Date.now(), // 使用时间戳作为唯一ID
            text: taskText,
            priority: this.prioritySelect.value,
            dueDate: this.dueDateInput.value,
            category: this.categorySelect.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // 添加到任务数组
        this.tasks.push(task);

        // 保存到本地存储
        this.saveTasks();

        // 重新渲染任务列表
        this.renderTasks();

        // 重置表单
        this.taskForm.reset();
        this.taskInput.focus();

        // 显示成功提示（可选）
        this.showNotification('任务添加成功！');
    }

    // 切换任务完成状态
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }

    // 删除任务
    deleteTask(id) {
        // 确认删除
        if (!confirm('确定要删除这个任务吗？')) {
            return;
        }

        // 从数组中移除任务
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.showNotification('任务已删除');
    }

    // 打开编辑模态框
    openEditModal(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        // 设置当前编辑的任务ID
        this.editingTaskId = id;

        // 填充表单数据
        this.editTaskInput.value = task.text;
        this.editPrioritySelect.value = task.priority;
        this.editDueDateInput.value = task.dueDate || '';
        this.editCategorySelect.value = task.category;

        // 显示模态框
        this.editModal.classList.add('show');
    }

    // 关闭编辑模态框
    closeEditModal() {
        this.editModal.classList.remove('show');
        this.editingTaskId = null;
    }

    // 保存编辑
    saveEdit() {
        if (this.editingTaskId === null) return;

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (!task) return;

        const newText = this.editTaskInput.value.trim();
        if (!newText) {
            alert('任务内容不能为空！');
            return;
        }

        // 更新任务数据
        task.text = newText;
        task.priority = this.editPrioritySelect.value;
        task.dueDate = this.editDueDateInput.value;
        task.category = this.editCategorySelect.value;

        // 保存并重新渲染
        this.saveTasks();
        this.renderTasks();
        this.closeEditModal();
        this.showNotification('任务已更新');
    }

    // 设置过滤器
    setFilter(filter) {
        this.currentFilter = filter;

        // 更新按钮状态
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });

        // 重新渲染任务列表
        this.renderTasks();
    }

    // 清除所有已完成任务
    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        
        if (completedCount === 0) {
            alert('没有已完成的任务');
            return;
        }

        if (!confirm(`确定要删除 ${completedCount} 个已完成的任务吗？`)) {
            return;
        }

        // 过滤掉已完成的任务
        this.tasks = this.tasks.filter(t => !t.completed);
        this.saveTasks();
        this.renderTasks();
        this.showNotification('已完成任务已清除');
    }

    // 获取过滤后的任务
    getFilteredTasks() {
        let filtered = [...this.tasks];

        // 根据当前过滤器筛选
        switch (this.currentFilter) {
            case 'active':
                filtered = filtered.filter(t => !t.completed);
                break;
            case 'completed':
                filtered = filtered.filter(t => t.completed);
                break;
            // 'all' 不需要过滤
        }

        // 排序
        filtered.sort((a, b) => {
            switch (this.currentSort) {
                case 'priority':
                    // 优先级排序：high > medium > low
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                
                case 'dueDate':
                    // 截止日期排序（有日期的优先）
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                
                case 'category':
                    // 分类排序
                    return a.category.localeCompare(b.category);
                
                case 'created':
                default:
                    // 创建时间排序（最新的在前）
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        return filtered;
    }

    // 渲染任务列表
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();

        // 清空任务列表
        this.taskList.innerHTML = '';

        // 如果没有任务，显示空状态
        if (filteredTasks.length === 0) {
            this.emptyState.classList.add('show');
        } else {
            this.emptyState.classList.remove('show');

            // 渲染每个任务
            filteredTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                this.taskList.appendChild(taskElement);
            });
        }

        // 更新统计信息
        this.updateStats();
    }

    // 创建任务DOM元素
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.priority = task.priority;

        // 复选框
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => this.toggleTask(task.id));

        // 任务主体
        const taskMain = document.createElement('div');
        taskMain.className = 'task-main';

        // 任务内容
        const taskContent = document.createElement('div');
        taskContent.className = 'task-content';
        taskContent.textContent = task.text;

        // 元信息（分类、截止日期等）
        const taskMeta = document.createElement('div');
        taskMeta.className = 'task-meta';

        // 分类标签
        const categoryTag = document.createElement('span');
        categoryTag.className = `task-tag category-${task.category}`;
        categoryTag.textContent = this.getCategoryName(task.category);
        taskMeta.appendChild(categoryTag);

        // 优先级标签
        const priorityTag = document.createElement('span');
        priorityTag.className = 'task-tag';
        priorityTag.textContent = this.getPriorityName(task.priority);
        priorityTag.style.background = this.getPriorityColor(task.priority);
        priorityTag.style.color = 'white';
        taskMeta.appendChild(priorityTag);

        // 截止日期标签（如果有）
        if (task.dueDate) {
            const dueDateTag = document.createElement('span');
            dueDateTag.className = 'task-tag due-date';
            
            // 检查是否逾期
            const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
            if (isOverdue) {
                dueDateTag.classList.add('overdue');
            }
            
            dueDateTag.textContent = `📅 ${this.formatDate(task.dueDate)}`;
            taskMeta.appendChild(dueDateTag);
        }

        taskMain.appendChild(taskContent);
        taskMain.appendChild(taskMeta);

        // 操作按钮
        const taskActions = document.createElement('div');
        taskActions.className = 'task-actions';

        // 编辑按钮
        const editBtn = document.createElement('button');
        editBtn.className = 'task-btn edit-btn';
        editBtn.innerHTML = '✏️';
        editBtn.title = '编辑';
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openEditModal(task.id);
        });

        // 删除按钮
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-btn delete-btn';
        deleteBtn.innerHTML = '🗑️';
        deleteBtn.title = '删除';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteTask(task.id);
        });

        taskActions.appendChild(editBtn);
        taskActions.appendChild(deleteBtn);

        // 组装元素
        li.appendChild(checkbox);
        li.appendChild(taskMain);
        li.appendChild(taskActions);

        return li;
    }

    // 更新统计信息
    updateStats() {
        const total = this.tasks.length;
        const active = this.tasks.filter(t => !t.completed).length;
        const completed = this.tasks.filter(t => t.completed).length;

        // 数字动画效果
        this.animateNumber(this.totalTasksEl, total);
        this.animateNumber(this.activeTasksEl, active);
        this.animateNumber(this.completedTasksEl, completed);
    }

    // 数字动画
    animateNumber(element, targetNumber) {
        const currentNumber = parseInt(element.textContent) || 0;
        const duration = 300; // 动画持续时间
        const steps = 20; // 动画步数
        const increment = (targetNumber - currentNumber) / steps;
        let current = currentNumber;
        let step = 0;

        const timer = setInterval(() => {
            step++;
            current += increment;
            
            if (step >= steps) {
                element.textContent = targetNumber;
                clearInterval(timer);
            } else {
                element.textContent = Math.round(current);
            }
        }, duration / steps);
    }

    // 保存任务到本地存储
    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
        } catch (e) {
            console.error('保存任务失败:', e);
        }
    }

    // 从本地存储加载任务
    loadTasks() {
        try {
            const saved = localStorage.getItem('todoTasks');
            if (saved) {
                this.tasks = JSON.parse(saved);
            }
        } catch (e) {
            console.error('加载任务失败:', e);
            this.tasks = [];
        }
    }

    // 辅助方法：获取分类名称
    getCategoryName(category) {
        const names = {
            work: '💼 工作',
            personal: '👤 个人',
            shopping: '🛒 购物',
            health: '💪 健康',
            study: '📚 学习'
        };
        return names[category] || category;
    }

    // 辅助方法：获取优先级名称
    getPriorityName(priority) {
        const names = {
            high: '⚡ 高',
            medium: '⭐ 中',
            low: '📌 低'
        };
        return names[priority] || priority;
    }

    // 辅助方法：获取优先级颜色
    getPriorityColor(priority) {
        const colors = {
            high: '#ef4444',
            medium: '#f59e0b',
            low: '#22c55e'
        };
        return colors[priority] || '#64748b';
    }

    // 辅助方法：格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // 移除时间部分用于比较
        const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

        if (dateOnly.getTime() === todayOnly.getTime()) {
            return '今天';
        } else if (dateOnly.getTime() === tomorrowOnly.getTime()) {
            return '明天';
        } else {
            return `${date.getMonth() + 1}月${date.getDate()}日`;
        }
    }

    // 显示通知消息
    showNotification(message) {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4f46e5;
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 9999;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        // 3秒后自动移除
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// 页面加载完成后初始化应用
let todoApp;

document.addEventListener('DOMContentLoaded', function() {
    // 创建待办应用实例
    todoApp = new TodoApp();

    // 添加通知动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // 控制台欢迎信息
    console.log('%c📝 待办事项管理应用', 'color: #4f46e5; font-size: 20px; font-weight: bold;');
    console.log('%c开始高效管理你的任务吧！', 'color: #64748b; font-size: 14px;');
});
