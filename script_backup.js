// 简单可工作的版本
let taskManager;
let taskCounter = 1;
let currentTask = null;
let projects = { 'default': { name: '默认项目', tasks: {} } };
let currentProject = 'default';

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('应用启动');
    loadTasks();
});

// 加载任务列表
function loadTasks() {
    const tasksList = document.getElementById('mainTasksList');
    if (!tasksList) return;
    
    tasksList.innerHTML = `
        <p class="empty-message">暂无任务，点击创建任务开始</p>
        <button class="btn btn-primary btn-small" onclick="quickCreateTCE()" style="margin-top: 1rem; width: 100%;">
            <i class="fas fa-rocket"></i> 快速创建TCE模板
        </button>
    `;
}

// 显示创建任务模态框
function showCreateTaskModal() {
    console.log('显示创建任务模态框');
    document.getElementById('createTaskModal').style.display = 'block';
}

// 关闭模态框
function closeModal(modalId) {
    console.log('关闭模态框:', modalId);
    document.getElementById(modalId).style.display = 'none';
}

// 创建任务
function createTask() {
    console.log('创建任务函数被调用');
    
    const taskName = document.getElementById('taskName').value.trim();
    if (!taskName) {
        alert('请输入任务名称');
        return;
    }
    
    const taskId = `T${String(taskCounter++).padStart(4, '0')}`;
    
    // 创建TCE模板任务
    const newTask = {
        id: taskId,
        name: taskName,
        createdAt: new Date().toISOString(),
        subtasks: createTCETemplate()
    };
    
    projects[currentProject].tasks[taskId] = newTask;
    currentTask = taskId;
    
    closeModal('createTaskModal');
    renderTask(newTask);
    
    alert('任务创建成功！');
}

// 创建TCE模板
function createTCETemplate() {
    return {
        'ST001': {
            name: '底层部署 6.5-11 (6天)',
            estimatedTime: 6,
            childTasks: {
                'CT001': { name: '方案确定', status: 'completed', isMilestone: true },
                'CT002': { name: '设备上架', status: 'completed', isMilestone: false },
                'CT003': { name: '业务规划', status: 'completed', isMilestone: false },
                'CT004': { name: '部署/下载/App', status: 'delayed', isMilestone: true }
            }
        },
        'ST002': {
            name: '最小化aS 5.12-5.17 (6天)',
            estimatedTime: 6,
            childTasks: {
                'CT005': { name: '导入ADCOS/MCS', status: 'completed', isMilestone: false },
                'CT006': { name: '部署VPC数据', status: 'completed', isMilestone: false },
                'CT007': { name: 'LVS/TCW', status: 'completed', isMilestone: true }
            }
        },
        'ST003': {
            name: '高水平aS 5.18-5.23 (6天)',
            estimatedTime: 6,
            childTasks: {
                'CT008': { name: 'CFS', status: 'not-started', isMilestone: false },
                'CT009': { name: 'CLS', status: 'not-started', isMilestone: false },
                'CT010': { name: 'TKE', status: 'not-started', isMilestone: false }
            }
        },
        'ST004': {
            name: '开网 (1天)',
            estimatedTime: 1,
            childTasks: {
                'CT011': { name: '开网', status: 'not-started', isMilestone: true }
            }
        },
        'ST005': {
            name: '低优先级 5.23-5.27 (5天)',
            estimatedTime: 5,
            childTasks: {
                'CT012': { name: '存储', status: 'not-started', isMilestone: false },
                'CT013': { name: 'AS', status: 'not-started', isMilestone: false }
            }
        },
        'ST006': {
            name: '扫尾及维护 (7天)',
            estimatedTime: 7,
            childTasks: {
                'CT014': { name: '项目验收', status: 'not-started', isMilestone: true },
                'CT015': { name: '环境交付验收', status: 'not-started', isMilestone: true }
            }
        }
    };
}

// 渲染任务
function renderTask(task) {
    const canvas = document.getElementById('taskCanvas');
    if (!canvas) return;
    
    canvas.innerHTML = '';
    
    Object.keys(task.subtasks).forEach(subtaskId => {
        const subtask = task.subtasks[subtaskId];
        const div = document.createElement('div');
        div.className = 'subtask-container';
        
        let childTasksHtml = '';
        Object.keys(subtask.childTasks || {}).forEach(childId => {
            const child = subtask.childTasks[childId];
            const statusClass = `status-${child.status || 'not-started'}`;
            const milestone = child.isMilestone ? '<i class="fas fa-star milestone-star"></i>' : '';
            
            childTasksHtml += `
                <div class="child-task">
                    <div class="child-task-header">
                        <div class="child-task-title">${child.name}</div>
                        ${milestone}
                    </div>
                    <div class="child-task-status ${statusClass}">
                        ${getStatusText(child.status)}
                    </div>
                </div>
            `;
        });
        
        div.innerHTML = `
            <div class="subtask-header">
                <h3>${subtask.name}</h3>
            </div>
            <div class="subtask-meta">
                预计时间: ${subtask.estimatedTime || 0} 天
            </div>
            <div class="child-tasks-grid">
                ${childTasksHtml}
            </div>
        `;
        
        canvas.appendChild(div);
    });
}

// 获取状态文本
function getStatusText(status) {
    const statusMap = {
        'not-started': '未开始',
        'in-progress': '部署中',
        'completed': '已完成',
        'delayed': '已推迟'
    };
    return statusMap[status] || '未开始';
}

// 快速创建TCE
function quickCreateTCE() {
    document.getElementById('taskName').value = 'TCE3100ARM-1R1AZ交付';
    document.querySelector('input[value="template"]').checked = true;
    document.getElementById('templateSelector').style.display = 'block';
    showCreateTaskModal();
}