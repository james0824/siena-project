// 全局状态管理
class TaskManager {
    constructor() {
        this.projects = JSON.parse(localStorage.getItem('projects')) || { 'default': { name: '默认项目', tasks: {} } };
        this.currentProject = 'default';
        this.currentTask = null;
        this.taskCounter = JSON.parse(localStorage.getItem('taskCounter')) || 1;
        this.draggedElement = null;
        this.init();
    }

    init() {
        this.loadProjects();
        this.loadMainTasks();
        this.setupEventListeners();
        this.setupDragAndDrop();
    }

    // 保存数据到本地存储
    saveData() {
        localStorage.setItem('projects', JSON.stringify(this.projects));
        localStorage.setItem('taskCounter', JSON.stringify(this.taskCounter));
    }

    // 加载项目列表
    loadProjects() {
        const projectSelect = document.getElementById('projectSelect');
        projectSelect.innerHTML = '';
        
        Object.keys(this.projects).forEach(projectId => {
            const option = document.createElement('option');
            option.value = projectId;
            option.textContent = this.projects[projectId].name;
            projectSelect.appendChild(option);
        });
        
        projectSelect.value = this.currentProject;
    }

    // 加载主任务列表
    loadMainTasks() {
        const tasksList = document.getElementById('mainTasksList');
        tasksList.innerHTML = '';
        
        const currentProjectTasks = this.projects[this.currentProject].tasks;
        
        if (Object.keys(currentProjectTasks).length === 0) {
            tasksList.innerHTML = `
                <p class="empty-message">暂无任务，点击创建任务开始</p>
                <button class="btn btn-primary btn-small" onclick="createTCEDemo()" style="margin-top: 1rem; width: 100%;">
                    <i class="fas fa-rocket"></i> 快速体验TCE模板
                </button>
            `;
            return;
        }

        Object.keys(currentProjectTasks).forEach(taskId => {
            const task = currentProjectTasks[taskId];
            const taskElement = this.createTaskListItem(taskId, task);
            tasksList.appendChild(taskElement);
        });
    }

    // 创建任务列表项
    createTaskListItem(taskId, task) {
        const div = document.createElement('div');
        div.className = 'task-item';
        
        const completedSubtasks = this.getCompletedSubtasksCount(task);
        const totalSubtasks = this.getTotalSubtasksCount(task);
        
        div.innerHTML = `
            <div class="task-item-content" onclick="taskManager.selectTask('${taskId}')">
                <div class="task-item-header">
                    <div class="task-item-title">${task.name}</div>
                    <div class="task-item-id">#${taskId}</div>
                </div>
                <div class="task-item-meta">
                    进度: ${completedSubtasks}/${totalSubtasks} | 
                    创建时间: ${new Date(task.createdAt).toLocaleDateString()}
                </div>
            </div>
            <div class="task-item-actions">
                <button class="task-delete-btn" onclick="deleteMainTask('${taskId}')" title="删除任务">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        if (this.currentTask === taskId) {
            div.classList.add('active');
        }
        
        return div;
    }

    // 获取已完成子任务数量
    getCompletedSubtasksCount(task) {
        let count = 0;
        Object.values(task.subtasks || {}).forEach(subtask => {
            if (subtask.childTasks) {
                Object.values(subtask.childTasks).forEach(childTask => {
                    if (childTask.status === 'completed') {
                        count++;
                    }
                });
            }
        });
        return count;
    }

    // 获取总子任务数量
    getTotalSubtasksCount(task) {
        let count = 0;
        Object.values(task.subtasks || {}).forEach(subtask => {
            if (subtask.childTasks) {
                count += Object.keys(subtask.childTasks).length;
            }
        });
        return count;
    }

    // 选择任务
    selectTask(taskId) {
        this.currentTask = taskId;
        this.loadMainTasks();
        this.renderTaskCanvas();
    }

    // 渲染任务画布
    renderTaskCanvas() {
        const canvas = document.getElementById('taskCanvas');
        canvas.innerHTML = '';

        if (!this.currentTask) {
            canvas.innerHTML = '<div class="empty-canvas">请选择一个任务开始工作</div>';
            return;
        }

        const task = this.projects[this.currentProject].tasks[this.currentTask];
        if (!task) {
            canvas.innerHTML = '<div class="empty-canvas">任务不存在</div>';
            return;
        }

        // 渲染分任务
        Object.keys(task.subtasks || {}).forEach(subtaskId => {
            const subtask = task.subtasks[subtaskId];
            const subtaskContainer = this.createSubtaskContainer(subtaskId, subtask);
            canvas.appendChild(subtaskContainer);
        });

        // 绘制连接线
        setTimeout(() => this.drawConnections(), 100);
    }

    // 创建分任务容器
    createSubtaskContainer(subtaskId, subtask) {
        const div = document.createElement('div');
        div.className = 'subtask-container';
        div.setAttribute('data-subtask-id', subtaskId);
        
        div.innerHTML = `
            <div class="subtask-header">
                <h3>${subtask.name}</h3>
                <div class="subtask-actions">
                    <button onclick="editSubtask('${subtaskId}')" title="编辑分任务">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteSubtask('${subtaskId}')" title="删除分任务">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="subtask-meta">
                预计时间: ${subtask.estimatedTime || 0} 天
            </div>
            <div class="child-tasks-grid" data-subtask-id="${subtaskId}">
                ${this.renderChildTasks(subtask.childTasks || {})}
                <button class="add-task-btn" onclick="showCreateChildTaskModal('${subtaskId}')">
                    <i class="fas fa-plus"></i> 添加子任务
                </button>
            </div>
        `;
        
        return div;
    }

    // 渲染子任务
    renderChildTasks(childTasks) {
        return Object.keys(childTasks).map(childTaskId => {
            const childTask = childTasks[childTaskId];
            return `
                <div class="child-task" data-child-task-id="${childTaskId}" draggable="true">
                    <div class="child-task-header">
                        <div class="child-task-title">${childTask.name}</div>
                        ${childTask.isMilestone ? '<i class="fas fa-star milestone-star"></i>' : ''}
                    </div>
                    <div class="child-task-status status-${childTask.status || 'not-started'}">
                        ${this.getStatusText(childTask.status || 'not-started')}
                    </div>
                    <div class="child-task-actions">
                        <button onclick="editChildTask('${childTaskId}')" title="编辑">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 获取状态文本
    getStatusText(status) {
        const statusMap = {
            'not-started': '未开始',
            'in-progress': '部署中',
            'completed': '已完成',
            'delayed': '已推迟'
        };
        return statusMap[status] || '未开始';
    }

    // 绘制连接线
    drawConnections() {
        const canvas = document.getElementById('taskCanvas');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.style.position = 'absolute';
        svg.style.top = '0';
        svg.style.left = '0';
        svg.style.width = '100%';
        svg.style.height = '100%';
        svg.style.pointerEvents = 'none';
        svg.style.zIndex = '1';

        // 遍历所有子任务，绘制前序关系
        const task = this.projects[this.currentProject].tasks[this.currentTask];
        Object.values(task.subtasks || {}).forEach(subtask => {
            if (subtask.childTasks) {
                Object.values(subtask.childTasks).forEach(childTask => {
                    if (childTask.predecessor) {
                        this.drawConnection(childTask.predecessor, childTask.id);
                    }
                });
            }
        });

        canvas.appendChild(svg);
    }

    // 设置事件监听器
    setupEventListeners() {
        // 创建方式切换
        document.querySelectorAll('input[name="createMethod"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const templateSelector = document.getElementById('templateSelector');
                const imageUploader = document.getElementById('imageUploader');
                
                templateSelector.style.display = e.target.value === 'template' ? 'block' : 'none';
                imageUploader.style.display = e.target.value === 'image' ? 'block' : 'none';
                
                // 更新模板预览
                if (e.target.value === 'template') {
                    updateTemplatePreview();
                }
            });
        });

        // 模板选择变化
        const templateSelect = document.getElementById('templateSelect');
        if (templateSelect) {
            templateSelect.addEventListener('change', updateTemplatePreview);
        }

        // 图片上传
        const imageFile = document.getElementById('imageFile');
        if (imageFile) {
            imageFile.addEventListener('change', handleImageUpload);
        }

        // 模态框关闭
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    // 设置拖拽功能
    setupDragAndDrop() {
        document.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('child-task')) {
                this.draggedElement = e.target;
                e.target.classList.add('dragging');
            }
        });

        document.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('child-task')) {
                e.target.classList.remove('dragging');
                this.draggedElement = null;
            }
        });

        document.addEventListener('dragover', (e) => {
            const dropZone = e.target.closest('.child-tasks-grid');
            if (dropZone && this.draggedElement) {
                e.preventDefault();
                dropZone.classList.add('drag-over');
            }
        });

        document.addEventListener('dragleave', (e) => {
            const dropZone = e.target.closest('.child-tasks-grid');
            if (dropZone) {
                dropZone.classList.remove('drag-over');
            }
        });

        document.addEventListener('drop', (e) => {
            const dropZone = e.target.closest('.child-tasks-grid');
            if (dropZone && this.draggedElement) {
                e.preventDefault();
                dropZone.classList.remove('drag-over');
                this.handleTaskDrop(dropZone);
            }
        });
    }

    // 处理任务拖拽
    handleTaskDrop(dropZone) {
        const newSubtaskId = dropZone.getAttribute('data-subtask-id');
        const childTaskId = this.draggedElement.getAttribute('data-child-task-id');
        
        const task = this.projects[this.currentProject].tasks[this.currentTask];
        let childTask = null;
        let oldSubtaskId = null;

        // 找到被拖拽的子任务
        Object.keys(task.subtasks).forEach(subtaskId => {
            if (task.subtasks[subtaskId].childTasks && task.subtasks[subtaskId].childTasks[childTaskId]) {
                childTask = task.subtasks[subtaskId].childTasks[childTaskId];
                oldSubtaskId = subtaskId;
            }
        });

        if (childTask && oldSubtaskId !== newSubtaskId) {
            // 从原位置删除
            delete task.subtasks[oldSubtaskId].childTasks[childTaskId];
            
            // 添加到新位置
            if (!task.subtasks[newSubtaskId].childTasks) {
                task.subtasks[newSubtaskId].childTasks = {};
            }
            task.subtasks[newSubtaskId].childTasks[childTaskId] = childTask;
            
            // 如果有前序任务，也需要移动
            if (childTask.predecessor) {
                this.moveRelatedTasks(childTask.predecessor, newSubtaskId);
            }

            this.saveData();
            this.renderTaskCanvas();
        }
    }

    // 移动相关任务（简化处理）
    moveRelatedTasks(predecessorId, targetSubtaskId) {
        // 目前简化处理
    }

    // 生成任务ID
    generateTaskId() {
        return `T${String(this.taskCounter++).padStart(4, '0')}`;
    }

    // 生成子任务ID
    generateChildTaskId() {
        return `CT${Date.now()}`;
    }

    // 生成分任务ID
    generateSubtaskId() {
        return `ST${Date.now()}`;
    }
}

// 全局变量
let taskManager;

// 显示创建任务模态框
function showCreateTaskModal() {
    document.getElementById('createTaskModal').style.display = 'block';
}

// 显示创建分任务模态框
function showCreateSubtaskModal() {
    document.getElementById('createSubtaskModal').style.display = 'block';
}

// 显示创建子任务模态框
function showCreateChildTaskModal(subtaskId) {
    document.getElementById('createChildTaskModal').style.display = 'block';
    document.getElementById('childTaskSubtaskId').value = subtaskId;
    
    // 填充分任务选项
    const subtaskSelect = document.getElementById('childTaskSubtask');
    subtaskSelect.innerHTML = '';
    
    const task = taskManager.projects[taskManager.currentProject].tasks[taskManager.currentTask];
    Object.keys(task.subtasks || {}).forEach(id => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = task.subtasks[id].name;
        if (id === subtaskId) option.selected = true;
        subtaskSelect.appendChild(option);
    });
}

// 显示里程碑视图
function showMilestoneView() {
    const modal = document.getElementById('milestoneModal');
    modal.style.display = 'block';
}

// 显示时间轴视图
function showTimelineView() {
    alert('时间轴功能开发中...');
}

// 关闭模态框
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    const form = document.querySelector(`#${modalId} form`);
    if (form) form.reset();
}

// 创建任务
function createTask() {
    const taskName = document.getElementById('taskName').value.trim();
    const createMethod = document.querySelector('input[name="createMethod"]:checked').value;
    
    if (!taskName) {
        showError('taskNameError', '请输入任务名称');
        return;
    }
    
    // 检查任务名称是否重复
    const existingTasks = taskManager.projects[taskManager.currentProject].tasks;
    const isDuplicate = Object.values(existingTasks).some(task => task.name === taskName);
    
    if (isDuplicate) {
        showError('taskNameError', '任务名称已存在，请使用其他名称');
        return;
    }
    
    const taskId = taskManager.generateTaskId();
    const newTask = {
        id: taskId,
        name: taskName,
        createdAt: new Date().toISOString(),
        subtasks: {}
    };
    
    // 根据创建方式处理
    if (createMethod === 'template') {
        const templateType = document.getElementById('templateSelect').value;
        applyTemplate(newTask, templateType);
    } else if (createMethod === 'image') {
        // 图片识别功能
        processImageUpload(newTask);
    }
    
    taskManager.projects[taskManager.currentProject].tasks[taskId] = newTask;
    taskManager.currentTask = taskId;
    taskManager.saveData();
    taskManager.loadMainTasks();
    taskManager.renderTaskCanvas();
    
    closeModal('createTaskModal');
    showMessage('任务创建成功！', 'success');
}

// 应用模板
function applyTemplate(task, templateType) {
    if (templateType === 'tce') {
        // TCE3100ARM-1R1AZ交付模板
        const subtasks = {};
        
        // 阶段1: 底层部署 6.5-11 (6天)
        const stage1Id = taskManager.generateSubtaskId();
        subtasks[stage1Id] = {
            name: '底层部署 6.5-11 (6天)',
            estimatedTime: 6,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '方案确定', status: 'completed', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: '设备上架', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '业务规划', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '出网', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '下载测试', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '部署测试', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '部署BuildMaster', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '输入软件包', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '应用部署配置', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'BuildMaster部署测试', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '部署/下载/App', status: 'delayed', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: '配置优化', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '初始化配置', status: 'completed', isMilestone: false }
            }
        };

        // 阶段2: 最小化aS 5.12-5.17 (6天)
        const stage2Id = taskManager.generateSubtaskId();
        subtasks[stage2Id] = {
            name: '最小化aS 5.12-5.17 (6天)',
            estimatedTime: 6,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '导入ADCOS/MCS', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '部署VPC数据', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '部署CLB/4', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '部署CLB/97', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'LVS/TCW', status: 'completed', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: 'underlay部署配置', status: 'completed', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'overlay部署配置', status: 'completed', isMilestone: false }
            }
        };

        // 阶段3: 高水平aS 5.18-5.23 (6天)
        const stage3Id = taskManager.generateSubtaskId();
        subtasks[stage3Id] = {
            name: '高水平aS 5.18-5.23 (6天)',
            estimatedTime: 6,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: 'CFS', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'CLS', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'TKE', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'VPCONS', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'DGCW', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'TSF', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'CKAFKA', status: 'not-started', isMilestone: false }
            }
        };

        // 阶段4: 开网 (1天)
        const stage4Id = taskManager.generateSubtaskId();
        subtasks[stage4Id] = {
            name: '开网 (1天)',
            estimatedTime: 1,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '开网', status: 'not-started', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: '网络开通验证', status: 'not-started', isMilestone: false }
            }
        };

        // 阶段5: 低优先级 5.23-5.27 (5天)
        const stage5Id = taskManager.generateSubtaskId();
        subtasks[stage5Id] = {
            name: '低优先级 5.23-5.27 (5天)',
            estimatedTime: 5,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '存储', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'AS', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'XGW', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'DTF', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: 'TBASE', status: 'not-started', isMilestone: false }
            }
        };

        // 阶段6: 扫尾及维护 (7天)
        const stage6Id = taskManager.generateSubtaskId();
        subtasks[stage6Id] = {
            name: '扫尾及维护 (7天)',
            estimatedTime: 7,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '非TCE产品部署', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '大屏', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '无线营销中心', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '项目验收', status: 'not-started', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: '环境交付验收', status: 'not-started', isMilestone: true }
            }
        };

        task.subtasks = subtasks;
    } else if (templateType === 'standard') {
        // 标准产品交付模板
        const subtasks = {};
        
        const stage1Id = taskManager.generateSubtaskId();
        subtasks[stage1Id] = {
            name: '需求分析阶段',
            estimatedTime: 5,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '需求收集', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '需求分析', status: 'not-started', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: '需求评审', status: 'not-started', isMilestone: false }
            }
        };

        const stage2Id = taskManager.generateSubtaskId();
        subtasks[stage2Id] = {
            name: '设计阶段',
            estimatedTime: 8,
            childTasks: {
                [taskManager.generateChildTaskId()]: { name: '系统设计', status: 'not-started', isMilestone: false },
                [taskManager.generateChildTaskId()]: { name: '详细设计', status: 'not-started', isMilestone: true },
                [taskManager.generateChildTaskId()]: { name: '设计评审', status: 'not-started', isMilestone: false }
            }
        };

        task.subtasks = subtasks;
    }
}

// 处理图片上传
function processImageUpload(task) {
    alert('图片识别功能开发中，将使用AI技术自动识别流程图并生成任务结构');
}

// 创建分任务
function createSubtask() {
    const subtaskName = document.getElementById('subtaskName').value.trim();
    const estimatedTime = parseInt(document.getElementById('estimatedTime').value);
    
    if (!subtaskName) {
        showError('subtaskNameError', '请输入分任务名称');
        return;
    }
    
    const subtaskId = taskManager.generateSubtaskId();
    const task = taskManager.projects[taskManager.currentProject].tasks[taskManager.currentTask];
    
    task.subtasks[subtaskId] = {
        name: subtaskName,
        estimatedTime: estimatedTime || null,
        childTasks: {}
    };
    
    taskManager.saveData();
    taskManager.renderTaskCanvas();
    closeModal('createSubtaskModal');
    showMessage('分任务创建成功！', 'success');
}

// 显示错误信息
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 3000);
    }
}

function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// 更新模板预览
function updateTemplatePreview() {
    const templateSelect = document.getElementById('templateSelect');
    const templatePreview = document.getElementById('templatePreview');
    
    if (!templateSelect || !templatePreview) return;
    
    const templateType = templateSelect.value;
    const descriptions = {
        'tce': 'TCE3100ARM-1R1AZ交付模板包含6个主要阶段，40个详细任务，涵盖从底层部署到最终测试的完整流程，适用于大型云平台产品交付。包含里程碑管理和依赖关系设置。',
        'standard': '标准产品交付模板包含5个经典阶段：需求分析→设计→开发→测试→部署上线，适用于一般软件产品交付项目。',
        'agile': '敏捷开发交付模板采用迭代式开发流程，包含Sprint规划、开发、测试、回顾等环节，适用于快速迭代的产品开发。',
        'devops': 'DevOps交付模板整合开发和运维流程，包含CI/CD管道、自动化测试、容器化部署等现代化交付实践。'
    };
    
    const descElement = templatePreview.querySelector('.template-description');
    if (descElement) {
        descElement.textContent = descriptions[templateType] || '';
    }
}

// 预览模板结构
function previewTemplate() {
    const templateSelect = document.getElementById('templateSelect');
    const templateType = templateSelect.value;
    
    if (templateType === 'tce') {
        alert(`TCE3100ARM-1R1AZ交付模板结构：

📋 阶段1: 底层部署 (6天) - 13个任务
   • 方案确定、设备上架、业务规划
   • 出网、下载测试、部署测试等

📋 阶段2: 最小化aS (6天) - 7个任务  
   • 导入ADCOS/MCS、部署VPC数据
   • 部署CLB、LVS/TCW等

📋 阶段3: 高水平aS (6天) - 7个任务
   • CFS、CLS、TKE、VPCONS等

⭐ 阶段4: 开网 (1天) - 2个任务
   • 关键里程碑节点

📋 阶段5: 低优先级 (5天) - 5个任务
   • 存储、AS、XGW、DTF、TBASE

📋 阶段6: 扫尾及维护 (7天) - 5个任务
   • 项目验收、环境交付验收等

总计：39个子任务，6个里程碑
建议创建任务名称：TCE3100ARM-1R1AZ交付`);
    } else {
        showMessage('请选择TCE模板查看详细结构', 'info');
    }
}

// 快速创建TCE演示任务
function createTCEDemo() {
    // 自动填充表单
    document.getElementById('taskName').value = 'TCE3100ARM-1R1AZ交付演示';
    document.querySelector('input[value="template"]').checked = true;
    document.getElementById('templateSelect').value = 'tce';
    
    // 触发创建方式变化事件
    const templateSelector = document.getElementById('templateSelector');
    templateSelector.style.display = 'block';
    
    updateTemplatePreview();
    showMessage('已自动填充TCE模板信息，点击"创建任务"即可体验完整模板', 'success');
}

// 删除主任务
function deleteMainTask(taskId) {
    const task = taskManager.projects[taskManager.currentProject].tasks[taskId];
    if (!task) return;
    
    // 确认删除
    const confirmMessage = `确定要删除任务"${task.name}"吗？\n\n此操作将永久删除该任务及其所有分任务和子任务，且无法恢复。`;
    if (!confirm(confirmMessage)) return;
    
    // 删除任务
    delete taskManager.projects[taskManager.currentProject].tasks[taskId];
    
    // 如果删除的是当前选中的任务，清空工作区
    if (taskManager.currentTask === taskId) {
        taskManager.currentTask = null;
        taskManager.renderTaskCanvas();
    }
    
    // 保存数据并刷新界面
    taskManager.saveData();
    taskManager.loadMainTasks();
    
    showMessage(`任务"${task.name}"已删除`, 'success');
}

// 初始化应用
document.addEventListener('DOMContentLoaded', function() {
    taskManager = new TaskManager();
    console.log('6t产品交付任务管理器已启动');
});