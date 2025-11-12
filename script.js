// 简单可工作的版本
let taskManager;
let taskCounter = 1;
let currentTask = null;
let projects = { 'default': { name: '默认项目', tasks: {} } };
let currentProject = 'default';

// 编辑状态变量
let currentEditingTaskId = null;
let currentEditingSubtaskId = null;
let currentEditingChildId = null;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('应用启动');
    loadTasks();
});

// 加载任务列表
function loadTasks() {
    // 从localStorage加载项目数据
    const savedProjects = localStorage.getItem('taskManagerProjects');
    if (savedProjects) {
        projects = JSON.parse(savedProjects);
    }
    
    // 渲染任务列表
    renderMainTasksList();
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
    
    // 检查任务名称是否重复
    if (isTaskNameDuplicate(taskName)) {
        alert('任务名称已存在，请使用不同的名称');
        return;
    }
    
    const taskType = document.querySelector('input[name="taskType"]:checked').value;
    const taskNumber = generateTaskNumber();
    const taskId = `T${String(taskCounter++).padStart(4, '0')}`;
    
    let subtasks = {};
    
    // 根据创建方式决定初始内容
    if (taskType === 'template') {
        subtasks = createTCETemplate();
    } else if (taskType === 'blank') {
        subtasks = {}; // 空白任务
    } else if (taskType === 'image') {
        // 图片导入的任务，先创建空白，后续通过AI识别填充
        subtasks = processImageUpload();
    }
    
    const newTask = {
        id: taskId,
        name: taskName,
        number: taskNumber,
        createdAt: new Date().toISOString(),
        subtasks: subtasks
    };
    
    projects[currentProject].tasks[taskId] = newTask;
    currentTask = taskId;
    
    // 保存到localStorage
    localStorage.setItem('taskManagerProjects', JSON.stringify(projects));
    
    closeModal('createTaskModal');
    renderTask(newTask);
    renderMainTasksList(); // 更新任务列表
    
    alert(`任务创建成功！任务编号：${taskNumber}`);
}

// 创建TCE模板
function createTCETemplate() {
    return {
        'ST001': {
            name: '底层部署 6.5-11 (6天)',
            estimatedTime: 6,
            childTasks: {
                'CT001': { name: '方案确定', status: 'completed', isMilestone: true, predecessor: null },
                'CT002': { name: '设备上架', status: 'completed', isMilestone: false, predecessor: 'CT001' },
                'CT003': { name: '业务规划', status: 'completed', isMilestone: false, predecessor: 'CT001' },
                'CT004': { name: '部署/下载/App', status: 'delayed', isMilestone: true, predecessor: 'CT002' }
            }
        },
        'ST002': {
            name: '最小化aS 5.12-5.17 (6天)',
            estimatedTime: 6,
            childTasks: {
                'CT005': { name: '导入ADCOS/MCS', status: 'completed', isMilestone: false, predecessor: null },
                'CT006': { name: '部署VPC数据', status: 'completed', isMilestone: false, predecessor: 'CT005' },
                'CT007': { name: 'LVS/TCW', status: 'completed', isMilestone: true, predecessor: 'CT006' }
            }
        },
        'ST003': {
            name: '高水平aS 5.18-5.23 (6天)',
            estimatedTime: 6,
            childTasks: {
                'CT008': { name: 'CFS', status: 'not-started', isMilestone: false, predecessor: null },
                'CT009': { name: 'CLS', status: 'not-started', isMilestone: false, predecessor: 'CT008' },
                'CT010': { name: 'TKE', status: 'not-started', isMilestone: false, predecessor: 'CT009' }
            }
        },
        'ST004': {
            name: '开网 (1天)',
            estimatedTime: 1,
            childTasks: {
                'CT011': { name: '开网', status: 'not-started', isMilestone: true, predecessor: null }
            }
        },
        'ST005': {
            name: '低优先级 5.23-5.27 (5天)',
            estimatedTime: 5,
            childTasks: {
                'CT012': { name: '存储', status: 'not-started', isMilestone: false, predecessor: null },
                'CT013': { name: 'AS', status: 'not-started', isMilestone: false, predecessor: 'CT012' }
            }
        },
        'ST006': {
            name: '扫尾及维护 (7天)',
            estimatedTime: 7,
            childTasks: {
                'CT014': { name: '项目验收', status: 'not-started', isMilestone: true, predecessor: null },
                'CT015': { name: '环境交付验收', status: 'not-started', isMilestone: true, predecessor: 'CT014' }
            }
        }
    };
}

// 渲染任务
function renderTask(task) {
    const canvas = document.getElementById('taskCanvas');
    if (!canvas) return;
    
    canvas.innerHTML = '';
    
    // 添加任务标题和操作按钮
    const taskHeader = document.createElement('div');
    taskHeader.className = 'task-header-section';
    taskHeader.innerHTML = `
        <div class="task-info">
            <h2>${task.name} (${task.number || task.id})</h2>
            <p>创建时间: ${new Date(task.createdAt).toLocaleString()}</p>
        </div>
        <div class="task-actions">
            <button class="btn btn-primary btn-small" onclick="showAddSubtaskModal('${task.id}')">
                <i class="fas fa-plus"></i> 添加分任务
            </button>
        </div>
    `;
    canvas.appendChild(taskHeader);
    
    // 创建分任务行容器
    const subtasksRow = document.createElement('div');
    subtasksRow.className = 'subtasks-row';
    
    Object.keys(task.subtasks).forEach(subtaskId => {
        const subtask = task.subtasks[subtaskId];
        const div = document.createElement('div');
        
        // 计算子任务数量来决定宽度
        const childTaskCount = Object.keys(subtask.childTasks || {}).length;
        const columnClass = childTaskCount <= 1 ? 'has-one-column' : 'has-two-columns';
        div.className = `subtask-container ${columnClass}`;
        
        let childTasksHtml = '';
        Object.keys(subtask.childTasks || {}).forEach(childId => {
            const child = subtask.childTasks[childId];
            const statusClass = `status-${child.status || 'not-started'}`;
            const milestone = child.isMilestone ? '<i class="fas fa-star milestone-star"></i>' : '';
            
            childTasksHtml += `
                <div class="child-task ${statusClass}" 
                     draggable="true"
                     data-task-id="${task.id}"
                     data-subtask-id="${subtaskId}"
                     data-child-id="${childId}"
                     onclick="showEditChildTaskModal('${task.id}', '${subtaskId}', '${childId}')"
                     ondragstart="handleDragStart(event)"
                     ondragover="handleDragOver(event)"
                     ondrop="handleDrop(event)"
                     ondragend="handleDragEnd(event)">
                    <div class="child-task-header">
                        <div class="child-task-title">${child.name}</div>
                        ${milestone}
                    </div>
                    <div class="child-task-status">
                        ${getStatusText(child.status)}
                    </div>
                    ${child.estimatedTime ? `<div class="child-task-time">预计: ${child.estimatedTime}</div>` : ''}
                </div>
            `;
        });
        

        
        // 检测是否存在箭头关系
        const hasArrows = Object.values(subtask.childTasks || {}).some(child => child.predecessor);
        const gridClass = hasArrows ? 'child-tasks-grid has-arrows' : 'child-tasks-grid';
        
        div.innerHTML = `
            <div class="subtask-header">
                <div class="subtask-title">
                    <h3>${subtask.name}</h3>
                    <div class="subtask-actions">
                        <button class="btn-icon" onclick="showEditSubtaskModal('${task.id}', '${subtaskId}')" title="编辑分任务">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="deleteSubtask('${task.id}', '${subtaskId}')" title="删除分任务">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="subtask-meta">
                <span>预计时间: ${subtask.estimatedTime || 0} 天</span>
                <button class="btn-add-child-small" onclick="showAddChildTaskModal('${task.id}', '${subtaskId}')" title="添加子任务">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <div class="${gridClass}">
                ${childTasksHtml}
            </div>
        `;
        
        subtasksRow.appendChild(div);
    });
    
    canvas.appendChild(subtasksRow);
    
    // 如果没有分任务，显示添加提示
    if (Object.keys(task.subtasks).length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-subtasks';
        emptyState.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <h3>暂无分任务</h3>
                <p>点击"添加分任务"开始构建您的项目流程</p>
            </div>
        `;
        canvas.appendChild(emptyState);
    }
    
    // 延迟绘制箭头，确保DOM元素已渲染
    setTimeout(() => {
        drawRelationshipArrows(task.id);
    }, 100);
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

// 切换任务类型选项
function toggleTaskTypeOptions() {
    const taskType = document.querySelector('input[name="taskType"]:checked').value;
    const templateSelector = document.getElementById('templateSelector');
    const imageUploader = document.getElementById('imageUploader');
    
    // 隐藏所有选项
    templateSelector.style.display = 'none';
    imageUploader.style.display = 'none';
    
    // 根据选择显示对应选项
    if (taskType === 'template') {
        templateSelector.style.display = 'block';
    } else if (taskType === 'image') {
        imageUploader.style.display = 'block';
    }
    // 空白任务不显示任何额外选项
}

// 处理图片上传
function handleImageUpload(input) {
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewImg = document.getElementById('previewImg');
            const imagePreview = document.getElementById('imagePreview');
            
            previewImg.src = e.target.result;
            imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// 处理图片上传并返回识别结果
function processImageUpload() {
    const imageFile = document.getElementById('imageFile').files[0];
    if (!imageFile) {
        return {}; // 如果没有上传图片，返回空白
    }
    
    // 这里应该调用AI识别API，暂时返回示例结构
    alert('图片上传成功！AI正在识别流程结构...\n\n注意：当前为演示版本，实际使用时会调用AI识别服务');
    
    // 模拟AI识别结果，返回一个简单的流程结构
    return {
        'ST001': {
            name: '识别阶段1',
            estimatedTime: 3,
            childTasks: {
                'CT001': { name: '识别任务1', status: 'not-started', isMilestone: false },
                'CT002': { name: '识别任务2', status: 'not-started', isMilestone: false }
            }
        },
        'ST002': {
            name: '识别阶段2',
            estimatedTime: 5,
            childTasks: {
                'CT003': { name: '识别任务3', status: 'not-started', isMilestone: true }
            }
        }
    };
}

// 显示添加分任务模态框
function showAddSubtaskModal(taskId) {
    currentEditingTaskId = taskId;
    document.getElementById('addSubtaskModal').style.display = 'block';
}

// 显示编辑分任务模态框
function showEditSubtaskModal(taskId, subtaskId) {
    currentEditingTaskId = taskId;
    currentEditingSubtaskId = subtaskId;
    
    const task = projects[currentProject].tasks[taskId];
    const subtask = task.subtasks[subtaskId];
    
    document.getElementById('editSubtaskName').value = subtask.name;
    document.getElementById('editSubtaskTime').value = subtask.estimatedTime;
    document.getElementById('editSubtaskModal').style.display = 'block';
}

// 显示添加子任务模态框
function showAddChildTaskModal(taskId, subtaskId) {
    currentEditingTaskId = taskId;
    currentEditingSubtaskId = subtaskId;
    
    // 填充分任务选择器
    const task = projects[currentProject].tasks[taskId];
    const subtaskSelect = document.getElementById('childTaskSubtask');
    subtaskSelect.innerHTML = '';
    
    Object.keys(task.subtasks).forEach(stId => {
        const option = document.createElement('option');
        option.value = stId;
        option.textContent = task.subtasks[stId].name;
        option.selected = stId === subtaskId;
        subtaskSelect.appendChild(option);
    });
    
    // 填充前序任务选择器
    populatePredecessorOptions(taskId, subtaskId);
    
    document.getElementById('addChildTaskModal').style.display = 'block';
}

// 当分任务选择改变时，重新填充前序任务选项
function onSubtaskSelectionChange() {
    const selectedSubtaskId = document.getElementById('childTaskSubtask').value;
    if (selectedSubtaskId && currentEditingTaskId) {
        populatePredecessorOptions(currentEditingTaskId, selectedSubtaskId);
    }
}

// 填充前序任务选择器
function populatePredecessorOptions(taskId, subtaskId, excludeChildId = null) {
    const task = projects[currentProject].tasks[taskId];
    const subtask = task.subtasks[subtaskId];
    const predecessorSelect = document.getElementById('childTaskPredecessor');
    
    // 清空现有选项
    predecessorSelect.innerHTML = '<option value="">请选择前序任务</option>';
    
    // 添加同一分任务下的其他子任务作为选项
    if (subtask && subtask.childTasks) {
        Object.keys(subtask.childTasks).forEach(childId => {
            // 排除当前正在编辑的子任务（避免自循环）
            if (childId !== excludeChildId) {
                const childTask = subtask.childTasks[childId];
                const option = document.createElement('option');
                option.value = childId;
                option.textContent = childTask.name;
                predecessorSelect.appendChild(option);
            }
        });
    }
}

// 显示编辑子任务模态框
function showEditChildTaskModal(taskId, subtaskId, childId) {
    currentEditingTaskId = taskId;
    currentEditingSubtaskId = subtaskId;
    currentEditingChildId = childId;
    
    const task = projects[currentProject].tasks[taskId];
    const subtask = task.subtasks[subtaskId];
    const childTask = subtask.childTasks[childId];
    
    document.getElementById('editChildTaskName').value = childTask.name;
    document.getElementById('editChildTaskStatus').value = childTask.status;
    document.getElementById('editChildTaskMilestone').checked = childTask.isMilestone;
    
    // 设置关联关系
    const hasRelation = childTask.predecessor !== null && childTask.predecessor !== undefined;
    document.getElementById('editChildTaskHasRelation').checked = hasRelation;
    
    // 填充前序任务选择器
    const predecessorSelect = document.getElementById('editChildTaskPredecessor');
    predecessorSelect.innerHTML = '<option value="">无前序任务</option>';
    
    Object.keys(subtask.childTasks).forEach(otherChildId => {
        if (otherChildId !== childId) {
            const otherChild = subtask.childTasks[otherChildId];
            const option = document.createElement('option');
            option.value = otherChildId;
            option.textContent = otherChild.name;
            option.selected = childTask.predecessor === otherChildId;
            predecessorSelect.appendChild(option);
        }
    });
    
    // 显示/隐藏前序任务字段
    toggleEditRelationFields();
    
    document.getElementById('editChildTaskModal').style.display = 'block';
}

// 添加分任务
function addSubtask() {
    const subtaskName = document.getElementById('subtaskName').value.trim();
    const estimatedTime = document.getElementById('subtaskTime').value;
    
    if (!subtaskName) {
        alert('请输入分任务名称');
        return;
    }
    
    const task = projects[currentProject].tasks[currentEditingTaskId];
    if (!task) return;
    
    const subtaskId = `ST${String(Object.keys(task.subtasks).length + 1).padStart(3, '0')}`;
    
    task.subtasks[subtaskId] = {
        name: subtaskName,
        estimatedTime: parseInt(estimatedTime) || 1,
        childTasks: {}
    };
    
    renderTask(task);
    closeModal('addSubtaskModal');
    alert('分任务添加成功！');
}

// 更新分任务
function updateSubtask() {
    const subtaskName = document.getElementById('editSubtaskName').value.trim();
    const estimatedTime = document.getElementById('editSubtaskTime').value;
    
    if (!subtaskName) {
        alert('请输入分任务名称');
        return;
    }
    
    const task = projects[currentProject].tasks[currentEditingTaskId];
    const subtask = task.subtasks[currentEditingSubtaskId];
    
    subtask.name = subtaskName;
    subtask.estimatedTime = parseInt(estimatedTime) || 1;
    
    renderTask(task);
    closeModal('editSubtaskModal');
    alert('分任务更新成功！');
}

// 删除分任务
function deleteSubtask(taskId, subtaskId) {
    if (!confirm('确定要删除这个分任务吗？这将同时删除其下的所有子任务。')) return;
    
    const task = projects[currentProject].tasks[taskId];
    if (!task) return;
    
    delete task.subtasks[subtaskId];
    renderTask(task);
    alert('分任务删除成功！');
}

// 添加子任务
function addChildTask() {
    const subtaskId = document.getElementById('childTaskSubtask').value;
    const childName = document.getElementById('childTaskName').value.trim();
    const estimatedTime = document.getElementById('childTaskEstimatedTime').value;
    const hasRelation = document.getElementById('childTaskHasRelation').checked;
    const predecessor = document.getElementById('childTaskPredecessor').value;
    
    if (!childName) {
        alert('请输入子任务名称');
        return;
    }
    
    const task = projects[currentProject].tasks[currentEditingTaskId];
    const subtask = task.subtasks[subtaskId];
    if (!subtask) return;
    
    const childId = `CT${String(Object.keys(subtask.childTasks).length + 1).padStart(3, '0')}`;
    
    subtask.childTasks[childId] = {
        name: childName,
        status: 'not-started',
        isMilestone: false,
        estimatedTime: estimatedTime,
        predecessor: hasRelation ? predecessor : null
    };
    
    renderTask(task);
    closeModal('addChildTaskModal');
    alert('子任务添加成功！');
}

// 更新子任务
function updateChildTask() {
    const childName = document.getElementById('editChildTaskName').value.trim();
    const status = document.getElementById('editChildTaskStatus').value;
    const isMilestone = document.getElementById('editChildTaskMilestone').checked;
    const hasRelation = document.getElementById('editChildTaskHasRelation').checked;
    const predecessor = document.getElementById('editChildTaskPredecessor').value;
    
    if (!childName) {
        alert('请输入子任务名称');
        return;
    }
    
    const task = projects[currentProject].tasks[currentEditingTaskId];
    const subtask = task.subtasks[currentEditingSubtaskId];
    const childTask = subtask.childTasks[currentEditingChildId];
    
    childTask.name = childName;
    childTask.status = status;
    childTask.isMilestone = isMilestone;
    childTask.predecessor = hasRelation && predecessor ? predecessor : null;
    
    renderTask(task);
    closeModal('editChildTaskModal');
    alert('子任务更新成功！箭头关系已更新。');
}

// 删除子任务
function deleteChildTask() {
    if (!confirm('确定要删除这个子任务吗？')) return;
    
    const task = projects[currentProject].tasks[currentEditingTaskId];
    const subtask = task.subtasks[currentEditingSubtaskId];
    
    delete subtask.childTasks[currentEditingChildId];
    
    renderTask(task);
    closeModal('editChildTaskModal');
    alert('子任务删除成功！');
}

// 拖拽功能
let draggedElement = null;
let draggedData = null;

function handleDragStart(event) {
    draggedElement = event.target;
    draggedData = {
        taskId: event.target.dataset.taskId,
        subtaskId: event.target.dataset.subtaskId,
        childId: event.target.dataset.childId
    };
    event.target.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    
    const target = event.target.closest('.child-task');
    if (target && target !== draggedElement) {
        target.classList.add('drag-over');
    }
}

function handleDrop(event) {
    event.preventDefault();
    
    const target = event.target.closest('.child-task');
    if (target && target !== draggedElement) {
        const targetData = {
            taskId: target.dataset.taskId,
            subtaskId: target.dataset.subtaskId,
            childId: target.dataset.childId
        };
        
        // 交换子任务位置
        swapChildTasks(draggedData, targetData);
    }
    
    // 清理样式
    document.querySelectorAll('.drag-over').forEach(el => {
        el.classList.remove('drag-over');
    });
}

function handleDragEnd(event) {
    event.target.classList.remove('dragging');
    draggedElement = null;
    draggedData = null;
    
    // 重新绘制所有箭头
    setTimeout(() => {
        redrawAllArrows();
    }, 100);
}

function swapChildTasks(source, target) {
    const task = projects[currentProject].tasks[source.taskId];
    const sourceSubtask = task.subtasks[source.subtaskId];
    const targetSubtask = task.subtasks[target.subtaskId];
    
    // 如果是同一个分任务内的交换
    if (source.subtaskId === target.subtaskId) {
        const sourceChild = sourceSubtask.childTasks[source.childId];
        const targetChild = targetSubtask.childTasks[target.childId];
        
        // 交换位置
        sourceSubtask.childTasks[source.childId] = targetChild;
        targetSubtask.childTasks[target.childId] = sourceChild;
    } else {
        // 跨分任务移动
        const sourceChild = sourceSubtask.childTasks[source.childId];
        delete sourceSubtask.childTasks[source.childId];
        targetSubtask.childTasks[source.childId] = sourceChild;
    }
    
    renderTask(task);
    
    // 重新绘制箭头
    setTimeout(() => {
        redrawAllArrows();
    }, 100);
}

// 绘制关系箭头
function drawRelationshipArrows(taskId) {
    const task = projects[currentProject].tasks[taskId];
    const canvas = document.getElementById('taskCanvas');
    
    // 移除现有的箭头
    canvas.querySelectorAll('.relationship-arrow').forEach(arrow => arrow.remove());
    
    Object.keys(task.subtasks).forEach(subtaskId => {
        const subtask = task.subtasks[subtaskId];
        Object.keys(subtask.childTasks).forEach(childId => {
            const child = subtask.childTasks[childId];
            if (child.predecessor) {
                // 检查前序任务是否在同一个分任务中
                const predecessorInSameSubtask = subtask.childTasks[child.predecessor];
                if (predecessorInSameSubtask) {
                    // 只有当前序任务在同一分任务中时才绘制箭头
                    drawArrow(childId, child.predecessor, canvas, subtaskId);
                }
            }
        });
    });
}

function drawArrow(fromId, toId, container, subtaskId) {
    // 注意：fromId是当前任务，toId是前序任务
    // 箭头应该从前序任务指向当前任务
    const currentElement = container.querySelector(`[data-child-id="${fromId}"][data-subtask-id="${subtaskId}"]`);
    const predecessorElement = container.querySelector(`[data-child-id="${toId}"][data-subtask-id="${subtaskId}"]`);
    
    if (!currentElement || !predecessorElement) {
        console.log(`箭头绘制失败: 在分任务${subtaskId}中找不到元素 ${fromId} -> ${toId}`);
        return;
    }
    
    const currentRect = currentElement.getBoundingClientRect();
    const predecessorRect = predecessorElement.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    
    // 计算最佳连接点（从前序任务指向当前任务）
    const connectionPoints = calculateOptimalConnectionPoints(predecessorRect, currentRect, containerRect);
    // 箭头从前序任务（起点）指向当前任务（终点）
    const startX = connectionPoints.start.x;
    const startY = connectionPoints.start.y;
    const endX = connectionPoints.end.x;
    const endY = connectionPoints.end.y;
    
    // 获取所有其他子任务的位置，用于避障
    const obstacles = [];
    container.querySelectorAll('.child-task').forEach(task => {
        if (task.dataset.childId !== fromId && task.dataset.childId !== toId) {
            const rect = task.getBoundingClientRect();
            obstacles.push({
                left: rect.left - containerRect.left - 10,
                right: rect.right - containerRect.left + 10,
                top: rect.top - containerRect.top - 10,
                bottom: rect.bottom - containerRect.top + 10
            });
        }
    });
    
    // 计算避障路径
    const path = calculateAvoidancePath(startX, startY, endX, endY, obstacles);
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('relationship-arrow');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.pointerEvents = 'none';
    svg.style.zIndex = '1';
    
    const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathElement.setAttribute('d', path);
    pathElement.setAttribute('stroke', '#3b82f6');
    pathElement.setAttribute('stroke-width', '2');
    pathElement.setAttribute('fill', 'none');
    pathElement.setAttribute('marker-end', 'url(#arrowhead)');
    
    // 添加箭头标记
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
    marker.setAttribute('id', 'arrowhead');
    marker.setAttribute('markerWidth', '10');
    marker.setAttribute('markerHeight', '7');
    marker.setAttribute('refX', '9');
    marker.setAttribute('refY', '3.5');
    marker.setAttribute('orient', 'auto');
    
    const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    polygon.setAttribute('points', '0 0, 10 3.5, 0 7');
    polygon.setAttribute('fill', '#3b82f6');
    
    marker.appendChild(polygon);
    defs.appendChild(marker);
    svg.appendChild(defs);
    svg.appendChild(pathElement);
    
    container.appendChild(svg);
}

// 计算最短避障路径
function calculateAvoidancePath(startX, startY, endX, endY, obstacles) {
    // 对于右上方目标（从下方LVS/TCW指向上方部署VPC数据），使用特殊路径形状（向上-向右-向上）
    if (endX > startX && endY < startY) {
        const midY1 = startY - 40; // 先向上一段距离
        return `M ${startX} ${startY} L ${startX} ${midY1} L ${endX} ${midY1} L ${endX} ${endY}`;
    }
    
    // 首先检查直线路径是否可行
    if (!hasCollisionWithObstacles(startX, startY, endX, endY, obstacles)) {
        return `M ${startX} ${startY} L ${endX} ${endY}`;
    }
    
    // 生成多个可能的路径选项
    const pathOptions = [];
    
    // 优先使用简单折线路径（包含特殊的向下-向左-向下形状）
    const simplePath = generateSimplePath(startX, startY, endX, endY);
    pathOptions.push({ path: simplePath, length: calculatePathLength(simplePath), priority: 1 });
    
    // 选项1：上方绕行
    const topPath = generateTopPath(startX, startY, endX, endY, obstacles);
    if (topPath) pathOptions.push({ path: topPath, length: calculatePathLength(topPath), priority: 2 });
    
    // 选项2：下方绕行
    const bottomPath = generateBottomPath(startX, startY, endX, endY, obstacles);
    if (bottomPath) pathOptions.push({ path: bottomPath, length: calculatePathLength(bottomPath), priority: 3 });
    
    // 按优先级和长度排序
    pathOptions.sort((a, b) => a.priority - b.priority || a.length - b.length);
    return pathOptions[0].path;
}

// 生成上方绕行路径
function generateTopPath(startX, startY, endX, endY, obstacles) {
    const margin = 15;
    let minY = Math.min(startY, endY) - 40;
    
    // 检查是否有障碍物阻挡上方路径
    for (const obstacle of obstacles) {
        if (obstacle.bottom > minY && obstacle.top < minY + 20) {
            minY = obstacle.top - margin;
        }
    }
    
    // 确保路径不会太高
    if (minY < 10) return null;
    
    const path = `M ${startX} ${startY} L ${startX} ${minY} L ${endX} ${minY} L ${endX} ${endY}`;
    
    // 验证这个路径是否与障碍物碰撞
    if (hasCollisionWithObstacles(startX, minY, endX, minY, obstacles)) {
        return null;
    }
    
    return path;
}

// 生成下方绕行路径
function generateBottomPath(startX, startY, endX, endY, obstacles) {
    const margin = 15;
    let maxY = Math.max(startY, endY) + 40;
    
    // 检查是否有障碍物阻挡下方路径
    for (const obstacle of obstacles) {
        if (obstacle.top < maxY && obstacle.bottom > maxY - 20) {
            maxY = obstacle.bottom + margin;
        }
    }
    
    // 确保路径不会太低
    if (maxY > 400) return null;
    
    const path = `M ${startX} ${startY} L ${startX} ${maxY} L ${endX} ${maxY} L ${endX} ${endY}`;
    
    // 验证这个路径是否与障碍物碰撞
    if (hasCollisionWithObstacles(startX, maxY, endX, maxY, obstacles)) {
        return null;
    }
    
    return path;
}

// 生成简单折线路径 - 只使用垂直和水平线段
function generateSimplePath(startX, startY, endX, endY) {
    // 判断目标位置关系，生成合适的路径
    if (endX < startX && endY > startY) {
        // 目标在左下方，使用向下-向左-向下的路径（如红笔画的形状）
        const midY1 = startY + (endY - startY) * 0.3; // 先向下一小段
        const midY2 = endY; // 最终垂直位置
        return `M ${startX} ${startY} L ${startX} ${midY1} L ${endX} ${midY1} L ${endX} ${midY2}`;
    } else if (Math.abs(endX - startX) > Math.abs(endY - startY)) {
        // 水平距离较大，使用水平-垂直路径
        const midX = startX + (endX - startX) * 0.7;
        return `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;
    } else {
        // 垂直距离较大，使用垂直-水平路径
        const midY = startY + (endY - startY) * 0.7;
        return `M ${startX} ${startY} L ${startX} ${midY} L ${endX} ${midY} L ${endX} ${endY}`;
    }
}

// 检查路径是否与障碍物碰撞
function hasCollisionWithObstacles(x1, y1, x2, y2, obstacles) {
    for (const obstacle of obstacles) {
        if (lineIntersectsRect(x1, y1, x2, y2, obstacle)) {
            return true;
        }
    }
    return false;
}

// 计算路径长度
function calculatePathLength(pathString) {
    const commands = pathString.match(/[ML]\s*[\d.]+\s*[\d.]+/g);
    if (!commands || commands.length < 2) return 0;
    
    let totalLength = 0;
    let lastX = 0, lastY = 0;
    
    for (let i = 0; i < commands.length; i++) {
        const coords = commands[i].match(/[\d.]+/g);
        const x = parseFloat(coords[0]);
        const y = parseFloat(coords[1]);
        
        if (i > 0) {
            totalLength += Math.sqrt(Math.pow(x - lastX, 2) + Math.pow(y - lastY, 2));
        }
        
        lastX = x;
        lastY = y;
    }
    
    return totalLength;
}

// 计算最佳连接点
function calculateOptimalConnectionPoints(fromRect, toRect, containerRect) {
    // 将矩形坐标转换为相对于容器的坐标
    const from = {
        left: fromRect.left - containerRect.left,
        right: fromRect.right - containerRect.left,
        top: fromRect.top - containerRect.top,
        bottom: fromRect.bottom - containerRect.top,
        centerX: (fromRect.left + fromRect.right) / 2 - containerRect.left,
        centerY: (fromRect.top + fromRect.bottom) / 2 - containerRect.top
    };
    
    const to = {
        left: toRect.left - containerRect.left,
        right: toRect.right - containerRect.left,
        top: toRect.top - containerRect.top,
        bottom: toRect.bottom - containerRect.top,
        centerX: (toRect.left + toRect.right) / 2 - containerRect.left,
        centerY: (toRect.top + toRect.bottom) / 2 - containerRect.top
    };
    
    // 定义所有可能的连接点
    const fromPoints = [
        { x: from.right, y: from.centerY, direction: 'right' },      // 右侧中点
        { x: from.left, y: from.centerY, direction: 'left' },       // 左侧中点
        { x: from.centerX, y: from.bottom, direction: 'bottom' },   // 下方中点
        { x: from.centerX, y: from.top, direction: 'top' }         // 上方中点
    ];
    
    const toPoints = [
        { x: to.left, y: to.centerY, direction: 'left' },          // 左侧中点
        { x: to.right, y: to.centerY, direction: 'right' },        // 右侧中点
        { x: to.centerX, y: to.top, direction: 'top' },           // 上方中点
        { x: to.centerX, y: to.bottom, direction: 'bottom' }       // 下方中点
    ];
    
    let bestConnection = null;
    let shortestDistance = Infinity;
    
    // 尝试所有连接点组合，找到最短距离
    for (const fromPoint of fromPoints) {
        for (const toPoint of toPoints) {
            // 避免不合理的连接（比如右侧连到右侧）
            if (isValidConnection(fromPoint, toPoint, from, to)) {
                const distance = Math.sqrt(
                    Math.pow(toPoint.x - fromPoint.x, 2) + 
                    Math.pow(toPoint.y - fromPoint.y, 2)
                );
                
                if (distance < shortestDistance) {
                    shortestDistance = distance;
                    bestConnection = {
                        start: { x: fromPoint.x, y: fromPoint.y, direction: fromPoint.direction },
                        end: { x: toPoint.x, y: toPoint.y, direction: toPoint.direction }
                    };
                }
            }
        }
    }
    
    // 如果没有找到合适的连接，使用默认的右到左连接
    if (!bestConnection) {
        bestConnection = {
            start: { x: from.right, y: from.centerY, direction: 'right' },
            end: { x: to.left, y: to.centerY, direction: 'left' }
        };
    }
    
    return bestConnection;
}

// 检查连接是否合理
function isValidConnection(fromPoint, toPoint, fromRect, toRect) {
    // 基本的方向逻辑检查
    const dx = toRect.centerX - fromRect.centerX;
    const dy = toRect.centerY - fromRect.centerY;
    
    // 如果目标在右侧，优先使用右侧出发点和左侧到达点
    if (dx > 0 && fromPoint.direction === 'right' && toPoint.direction === 'left') {
        return true;
    }
    
    // 如果目标在左侧，优先使用左侧出发点和右侧到达点
    if (dx < 0 && fromPoint.direction === 'left' && toPoint.direction === 'right') {
        return true;
    }
    
    // 如果目标在下方，可以使用下方出发点和上方到达点
    if (dy > 0 && fromPoint.direction === 'bottom' && toPoint.direction === 'top') {
        return true;
    }
    
    // 如果目标在上方，可以使用上方出发点和下方到达点
    if (dy < 0 && fromPoint.direction === 'top' && toPoint.direction === 'bottom') {
        return true;
    }
    
    // 对于复杂情况，允许更多组合
    if (Math.abs(dx) < 50 || Math.abs(dy) < 50) {
        return true;
    }
    
    return false;
}

// 改进的线段与矩形相交检测
function lineIntersectsRect(x1, y1, x2, y2, rect) {
    // 扩展矩形边界以提供更好的避让效果
    const expandedRect = {
        left: rect.left - 5,
        right: rect.right + 5,
        top: rect.top - 5,
        bottom: rect.bottom + 5
    };
    
    // 检查线段是否穿过扩展后的矩形
    return lineSegmentIntersectsRect(x1, y1, x2, y2, expandedRect);
}

// 精确的线段与矩形相交检测
function lineSegmentIntersectsRect(x1, y1, x2, y2, rect) {
    // 如果线段的两个端点都在矩形的同一侧，则不相交
    if ((x1 < rect.left && x2 < rect.left) || 
        (x1 > rect.right && x2 > rect.right) ||
        (y1 < rect.top && y2 < rect.top) || 
        (y1 > rect.bottom && y2 > rect.bottom)) {
        return false;
    }
    
    // 检查线段是否与矩形的任何边相交
    return (
        lineIntersectsLine(x1, y1, x2, y2, rect.left, rect.top, rect.right, rect.top) ||    // 上边
        lineIntersectsLine(x1, y1, x2, y2, rect.right, rect.top, rect.right, rect.bottom) || // 右边
        lineIntersectsLine(x1, y1, x2, y2, rect.right, rect.bottom, rect.left, rect.bottom) || // 下边
        lineIntersectsLine(x1, y1, x2, y2, rect.left, rect.bottom, rect.left, rect.top)     // 左边
    );
}

// 检查两条线段是否相交
function lineIntersectsLine(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (denom === 0) return false; // 平行线
    
    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
    const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;
    
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

// 切换关联关系字段显示
function toggleRelationFields() {
    const hasRelation = document.getElementById('childTaskHasRelation').checked;
    const predecessorField = document.getElementById('predecessorField');
    
    if (hasRelation) {
        predecessorField.style.display = 'block';
    } else {
        predecessorField.style.display = 'none';
        document.getElementById('childTaskPredecessor').value = '';
    }
}

// 切换编辑关联关系字段显示
function toggleEditRelationFields() {
    const hasRelation = document.getElementById('editChildTaskHasRelation').checked;
    const predecessorField = document.getElementById('editPredecessorField');
    
    if (hasRelation) {
        predecessorField.style.display = 'block';
    } else {
        predecessorField.style.display = 'none';
        document.getElementById('editChildTaskPredecessor').value = '';
    }
}

// 检查任务名称重复
function isTaskNameDuplicate(name) {
    const tasks = projects[currentProject].tasks;
    return Object.values(tasks).some(task => task.name === name);
}

// 生成任务编号
function generateTaskNumber() {
    const taskCount = Object.keys(projects[currentProject].tasks).length;
    const projectCode = currentProject.toUpperCase().substring(0, 3);
    return `${projectCode}-${String(taskCount + 1).padStart(3, '0')}`;
}

// 更新子任务状态和时间管理
function updateChildTaskStatus(taskId, subtaskId, childId, status, completedTime = null) {
    const task = projects[currentProject].tasks[taskId];
    const subtask = task.subtasks[subtaskId];
    const child = subtask.childTasks[childId];
    
    child.status = status;
    child.completedTime = completedTime;
    
    // 如果设置了完成时间，检查是否延迟
    if (completedTime && subtask.estimatedTime) {
        const subtaskDeadline = new Date();
        subtaskDeadline.setDate(subtaskDeadline.getDate() + parseInt(subtask.estimatedTime));
        
        const completed = new Date(completedTime);
        if (completed > subtaskDeadline) {
            child.status = 'delayed';
        }
    }
    
    renderTask(task);
}

// 快速创建TCE
function quickCreateTCE() {
    document.getElementById('taskName').value = 'TCE3100ARM-1R1AZ交付';
    document.querySelector('input[value="template"]').checked = true;
    toggleTaskTypeOptions();
    showCreateTaskModal();
}

// 重新绘制所有箭头
function redrawAllArrows() {
    if (!currentTask) return;
    
    // 重新绘制当前任务的所有箭头
    drawRelationshipArrows(currentTask);
}

// 渲染主任务列表
function renderMainTasksList() {
    const container = document.getElementById('mainTasksList');
    if (!container || !currentProject) return;
    
    const tasks = projects[currentProject].tasks;
    
    if (Object.keys(tasks).length === 0) {
        container.innerHTML = '<div class="empty-message">暂无任务，点击创建任务开始</div>';
        return;
    }
    
    let tasksHtml = '';
    Object.keys(tasks).forEach(taskId => {
        const task = tasks[taskId];
        const isActive = taskId === currentTask ? 'active' : '';
        tasksHtml += `
            <div class="task-item ${isActive}" onclick="selectTask('${taskId}')">
                <div class="task-item-header">
                    <h4>${task.name}</h4>
                    <span class="task-number">${task.number || task.id}</span>
                </div>
                <div class="task-item-meta">
                    <span class="task-date">${new Date(task.createdAt).toLocaleDateString()}</span>
                    <button class="btn-icon btn-danger" onclick="event.stopPropagation(); deleteTask('${taskId}')" title="删除任务">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = tasksHtml;
}

// 选择任务
function selectTask(taskId) {
    currentTask = taskId;
    const task = projects[currentProject].tasks[taskId];
    renderTask(task);
    renderMainTasksList(); // 更新列表状态
}

// 删除任务
function deleteTask(taskId) {
    if (!confirm('确定要删除这个任务吗？此操作不可恢复。')) {
        return;
    }
    
    delete projects[currentProject].tasks[taskId];
    
    // 如果删除的是当前任务，清空画布
    if (currentTask === taskId) {
        currentTask = null;
        const canvas = document.getElementById('taskCanvas');
        canvas.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>开始创建您的第一个任务</h3>
                <p>点击上方"创建任务"按钮开始，或选择现有模板快速开始</p>
                <button class="btn btn-primary" onclick="showCreateTaskModal()">
                    <i class="fas fa-plus"></i>
                    创建新任务
                </button>
            </div>
        `;
    }
    
    renderMainTasksList();
    saveProject(); // 自动保存
}

// 保存任务
function saveProject() {
    // 保存到localStorage
    localStorage.setItem('taskManagerProjects', JSON.stringify(projects));
    
    if (currentTask) {
        alert('任务保存成功！');
    }
}

// 导出任务流程图为PNG
function exportProject() {
    if (!currentTask) {
        alert('请先创建或选择一个任务');
        return;
    }
    
    const canvas = document.getElementById('taskCanvas');
    if (!canvas) {
        alert('找不到任务画布');
        return;
    }
    
    // 使用html2canvas库将DOM转换为canvas
    html2canvas(canvas, {
        backgroundColor: '#ffffff',
        scale: 2, // 提高清晰度
        useCORS: true,
        allowTaint: true
    }).then(function(canvas) {
        // 创建下载链接
        const link = document.createElement('a');
        link.download = `${projects[currentProject].tasks[currentTask].name}_流程图_${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        alert('任务流程图导出成功！');
    }).catch(function(error) {
        console.error('导出失败:', error);
        alert('导出失败，请重试');
    });
}