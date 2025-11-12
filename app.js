// 全局变量
let tasks = [];
let currentTask = null;
let selectedCreationMethod = 'template';
let currentEditingSubTask = null;

// TCE产品交付模板
const TCE_TEMPLATE = {
    phases: [
        {
            id: 'product-deployment',
            title: '产品部署',
            layout: 'single-column',
            tasks: [
                { id: 'distribute-artifacts', name: '分发制品', status: 'not-started', showArrow: true, nextTaskId: 'product-deployment-collect-online' },
                { id: 'collect-online', name: '收集上线', status: 'not-started', showArrow: true, nextTaskId: 'product-deployment-business-test' },
                { id: 'business-test', name: '业务测试', status: 'not-started', showArrow: false },
                { id: 'document-planning', name: '文档规划', status: 'not-started', showArrow: false },
                { id: 'download-artifacts', name: '下载制品', status: 'not-started', showArrow: false },
                { id: 'domain-input', name: '领域输入', status: 'not-started', showArrow: false }
            ]
        },
        {
            id: 'yixiaoyou-iaas',
            title: '意小优IaaS',
            layout: 'double-column',
            tasks: [
                { id: 'oss-vms', name: 'OSS/VMS', status: 'not-started', showArrow: false },
                { id: 'frontend-vpc', name: '前端VPC配置', status: 'not-started', showArrow: false },
                { id: 'import-dcgosns', name: '导入DCGosNS等', status: 'not-started', showArrow: false },
                { id: 'frontend-clb-1', name: '前端CLB配置', status: 'not-started', showArrow: false },
                { id: 'frontend-clb-2', name: '前端CLB配置', status: 'not-started', showArrow: false },
                { id: 'frontend-cvn', name: '前端CVN配置', status: 'not-started', showArrow: false },
                { id: 'lcgbtow', name: 'LCGBTOW', status: 'not-started', showArrow: false },
                { id: 'underlay-config', name: 'underlay配置收集', status: 'not-started', showArrow: false },
                { id: 'frontend-vpcgw', name: '前端VPCGW', status: 'not-started', showArrow: false },
                { id: 'frontend-cbs', name: '前端CBS', status: 'not-started', showArrow: false },
                { id: 'frontend-snapshot', name: '前端snapshot', status: 'not-started', showArrow: false },
                { id: 'frontend-csp', name: '前端CSP', status: 'not-started', showArrow: false }
            ]
        },
        {
            id: 'high-priority-products',
            title: '高优产品',
            layout: 'double-column',
            tasks: [
                { id: 'cfs', name: 'CFS', status: 'not-started', showArrow: false },
                { id: 'cls', name: 'CLS', status: 'not-started', showArrow: false },
                { id: 'tke', name: 'TKE', status: 'not-started', showArrow: false },
                { id: 'vpcdns', name: 'VPCDNS', status: 'not-started', showArrow: false },
                { id: 'dcgw', name: 'DCGW', status: 'not-started', showArrow: false },
                { id: 'tsf', name: 'TSF', status: 'not-started', showArrow: false },
                { id: 'ckafka', name: 'CKAFKA', status: 'not-started', showArrow: false },
                { id: 'tdmq', name: 'TDMQ', status: 'not-started', showArrow: false },
                { id: 'tdsql', name: 'TDSQL', status: 'not-started', showArrow: false },
                { id: 'redis', name: 'Redis', status: 'not-started', showArrow: false },
                { id: 'mongodb', name: 'MongoDB', status: 'not-started', showArrow: false },
                { id: 'waf', name: 'WAF', status: 'not-started', showArrow: false },
                { id: 'cwp', name: 'CWP', status: 'not-started', showArrow: false },
                { id: 'barad', name: 'Barad', status: 'not-started', showArrow: false },
                { id: 'osp', name: 'OSP', status: 'not-started', showArrow: false },
                { id: 'infrastore', name: 'Infrastore', status: 'not-started', showArrow: false },
                { id: 'yum', name: 'YUM', status: 'not-started', showArrow: false },
                { id: 'ntp', name: 'NTP', status: 'not-started', showArrow: false },
                { id: 'cts', name: 'CTS', status: 'not-started', showArrow: false }
            ]
        },
        {
            id: 'network-opening',
            title: '开网',
            layout: 'single-column',
            tasks: [
                { id: 'open-network', name: '开网', status: 'not-started', showArrow: false },
                { id: 'network-config-check', name: '网络配置检查', status: 'not-started', showArrow: false },
                { id: 'physical-line-check', name: '物理专线检查', status: 'not-started', showArrow: false },
                { id: 'formal-ntp-check', name: '正式NTP检查', status: 'not-started', showArrow: false },
                { id: 'auto-test-check', name: '自动测试检查', status: 'not-started', showArrow: false },
                { id: 'consumption-center-check', name: '消费中心检查', status: 'not-started', showArrow: false }
            ]
        },
        {
            id: 'application-products',
            title: '应用产品',
            layout: 'double-column',
            tasks: [
                { id: 'storage', name: '存储', status: 'not-started', showArrow: false },
                { id: 'as', name: 'AS', status: 'not-started', showArrow: false },
                { id: 'computing', name: '计算', status: 'not-started', showArrow: false },
                { id: 'xgw', name: 'XGW', status: 'not-started', showArrow: false },
                { id: 'dtf', name: 'DTF', status: 'not-started', showArrow: false },
                { id: 'trace', name: 'TRACE', status: 'not-started', showArrow: false },
                { id: 'cfw', name: 'CFW', status: 'not-started', showArrow: false },
                { id: 'np3', name: 'NP3', status: 'not-started', showArrow: false },
                { id: 'cloudaudit', name: 'CloudAudit', status: 'not-started', showArrow: false },
                { id: 'vpc-line-check', name: 'VPC专线检查', status: 'not-started', showArrow: false },
                { id: 'auto-test', name: '自动测试', status: 'not-started', showArrow: false }
            ]
        },
        {
            id: 'whitescreen-maintenance',
            title: '白屏及维护',
            layout: 'single-column',
            tasks: [
                { id: 'non-tce-deployment', name: '非TCE产品部署', status: 'not-started', showArrow: false },
                { id: 'cloud-install-platform', name: '云安装平台', status: 'not-started', showArrow: false },
                { id: 'tchouse', name: 'tchouse', status: 'not-started', showArrow: false },
                { id: 'tbds', name: 'TBDS', status: 'not-started', showArrow: false },
                { id: 'network', name: '网络', status: 'not-started', showArrow: false },
                { id: 'middleware', name: '中间件', status: 'not-started', showArrow: false },
                { id: 'database', name: '数据库', status: 'not-started', showArrow: false },
                { id: 'security', name: '安全', status: 'not-started', showArrow: false },
                { id: 'platform', name: '平台', status: 'not-started', showArrow: false },
                { id: 'test', name: '测试', status: 'not-started', showArrow: false }
            ]
        }
    ]
};

// 显示创建任务模态框
function showCreateTaskModal() {
    console.log('显示创建任务模态框');
    const modal = document.getElementById('createTaskModal');
    modal.style.display = 'flex';
    modal.classList.add('show');
}

// 选择创建方式
function selectCreationMethod(method) {
    selectedCreationMethod = method;
    console.log('选择创建方式:', method);
    
    // 更新选中状态
    const optionCards = document.querySelectorAll('.option-card');
    console.log('找到选项卡数量:', optionCards.length);
    
    optionCards.forEach(card => {
        card.classList.remove('active');
    });
    
    if (method === 'template') {
        const templateCard = document.querySelector('.option-cards .option-card:first-child');
        if (templateCard) {
            templateCard.classList.add('active');
            console.log('模板卡片已激活');
        } else {
            console.log('未找到模板卡片');
        }
    } else {
        const uploadCard = document.querySelector('.option-cards .option-card:last-child');
        if (uploadCard) {
            uploadCard.classList.add('active');
            console.log('上传卡片已激活');
        }
        // 触发文件选择
        document.getElementById('imageUpload').click();
    }
}

// 处理图片上传
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
    }
    
    // 检查文件大小 (限制为5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('图片文件不能超过5MB');
        return;
    }
    
    // 显示上传状态
    const uploadArea = document.querySelector('.option-card:last-child');
    const originalContent = uploadArea.innerHTML;
    
    uploadArea.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <h4>正在处理图片...</h4>
        <p>AI正在识别流程图内容</p>
    `;
    
    // 模拟AI识别过程
    setTimeout(() => {
        // 恢复原始内容
        uploadArea.innerHTML = originalContent;
        
        // 显示识别结果
        alert('图片上传成功！AI识别功能正在开发中，将为您创建基础模板。');
        
        // 自动切换到模板方式
        selectCreationMethod('template');
    }, 2000);
}

// 创建任务
function createTask() {
    console.log('开始创建任务');
    const taskName = document.getElementById('taskName').value.trim();
    console.log('任务名称:', taskName);
    
    if (!taskName) {
        alert('请输入任务名称');
        return;
    }
    
    console.log('当前任务列表:', tasks);
    if (!isTaskNameUnique(taskName)) {
        alert('任务名称已存在，请使用其他名称');
        return;
    }
    
    let newTask;
    console.log('选择的创建方式:', selectedCreationMethod);
    
    if (selectedCreationMethod === 'template') {
        // 使用模板创建
        newTask = {
            id: generateTaskId(),
            name: taskName,
            phases: JSON.parse(JSON.stringify(TCE_TEMPLATE.phases)) // 深拷贝模板
        };
        console.log('使用模板创建任务:', newTask);
    } else {
        // 图片导入（暂时创建空任务）
        newTask = {
            id: generateTaskId(),
            name: taskName,
            phases: []
        };
        console.log('创建空白任务:', newTask);
    }
    
    // 先关闭模态框
    closeModal('createTaskModal');
    console.log('模态框已关闭');
    
    // 添加任务到列表
    tasks.push(newTask);
    console.log('任务添加后的列表:', tasks);
    
    // 保存和渲染
    saveTasks();
    console.log('任务已保存到localStorage');
    
    renderTaskList();
    console.log('任务列表已重新渲染');
    
    // 自动选择新创建的任务，显示详情
    selectTask(newTask);
    console.log('已选择新创建的任务，显示详情');
    
    // 显示成功消息（可选）
    console.log('任务创建成功！');
}

// 检查任务名称是否唯一
function isTaskNameUnique(name) {
    return !tasks.some(task => task.name === name);
}

// 生成任务ID
function generateTaskId() {
    const timestamp = Date.now().toString().slice(-5);
    const random = Math.random().toString(36).substr(2, 5);
    return `TCE-${timestamp}-${random}`;
}

// 选择任务
function selectTask(task) {
    currentTask = task;
    renderTaskCanvas();
    
    // 隐藏空状态
    document.getElementById('emptyState').style.display = 'none';
    
    // 更新任务列表选中状态
    document.querySelectorAll('.task-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const taskElement = document.querySelector(`[data-task-id="${task.id}"]`);
    if (taskElement) {
        taskElement.classList.add('active');
    }
}

// 渲染任务列表
function renderTaskList() {
    console.log('开始渲染任务列表，当前tasks:', tasks);
    const taskList = document.getElementById('taskList');
    console.log('找到taskList元素:', taskList);
    
    if (tasks.length === 0) {
        console.log('任务列表为空，显示空状态');
        taskList.innerHTML = '';
        document.getElementById('emptyState').style.display = 'block';
        return;
    }
    
    console.log('隐藏空状态，开始渲染任务');
    document.getElementById('emptyState').style.display = 'none';
    
    const taskHTML = tasks.map(task => {
        const totalTasks = task.phases.reduce((sum, phase) => sum + phase.tasks.length, 0);
        const completedTasks = task.phases.reduce((sum, phase) => 
            sum + phase.tasks.filter(t => t.status === 'completed').length, 0);
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        console.log(`渲染任务: ${task.name}, ID: ${task.id}, 进度: ${progress}%`);
        
        return `
            <div class="task-item" data-task-id="${task.id}" onclick="selectTask(tasks.find(t => t.id === '${task.id}'))">
                <div class="task-info">
                    <h4>${task.name}</h4>
                    <p>任务编号: ${task.id}</p>
                    <div class="progress-info">
                        <span>进度: ${completedTasks}/${totalTasks} (${progress}%)</span>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    console.log('生成的HTML:', taskHTML);
    taskList.innerHTML = taskHTML;
    console.log('任务列表HTML已设置完成');
}

// 渲染任务画布
function renderTaskCanvas() {
    if (!currentTask) return;
    
    const canvas = document.getElementById('taskCanvas');
    canvas.innerHTML = `
        <div class="workspace-header">
            <h2>${currentTask.name}</h2>
            <div class="workspace-actions">
                <button class="btn btn-secondary" onclick="showAddPhaseModal()">
                    <i class="fas fa-plus"></i> 添加分任务
                </button>
            </div>
        </div>
        <div class="flow-chart">
            ${currentTask.phases.map(phase => `
                <div class="phase-section ${phase.layout === 'double-column' ? 'double-column' : 'single-column'}">
                    <div class="phase-header">
                        <div class="phase-title" onclick="editPhase('${phase.id}')">${phase.title}</div>
                    </div>
                    <div class="phase-content ${phase.layout === 'double-column' ? 'double-column' : 'single-column'}">
                        ${phase.tasks.map(task => `
                            <div class="task-node ${task.status} ${task.showArrow ? 'has-arrow' : ''}" 
                                 onclick="showTaskDetail('${phase.id}', '${task.id}')"
                                 data-next-task="${task.nextTaskId || ''}">
                                <h4>${task.name}</h4>
                                <div class="status-dot"></div>
                            </div>
                        `).join('')}
                        <button class="add-subtask-btn" onclick="showAddSubTaskModal('${phase.id}')">
                            <i class="fas fa-plus"></i> 添加子任务
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// 显示任务详情
function showTaskDetail(phaseId, taskId) {
    const phase = currentTask.phases.find(p => p.id === phaseId);
    const task = phase.tasks.find(t => t.id === taskId);
    
    currentEditingSubTask = { phaseId, taskId };
    
    document.getElementById('detailTaskName').textContent = task.name;
    document.getElementById('detailPhaseName').textContent = phase.title;
    document.getElementById('detailStatus').value = task.status;
    document.getElementById('detailCompletionTime').value = task.completionTime || '';
    document.getElementById('detailShowArrow').value = task.showArrow ? 'true' : 'false';
    document.getElementById('detailNextTask').value = task.nextTaskId || '';
    
    // 填充下一个任务选项
    populateNextTaskOptions(phaseId, taskId);
    
    // 显示/隐藏下一个任务选择
    toggleNextTaskSelect();
    
    document.getElementById('taskDetailModal').classList.add('show');
}

// 切换下一个任务选择的显示
function toggleNextTaskSelect() {
    const showArrow = document.getElementById('detailShowArrow').value === 'true';
    const nextTaskRow = document.getElementById('nextTaskRow');
    nextTaskRow.style.display = showArrow ? 'flex' : 'none';
}

// 填充下一个任务选项
function populateNextTaskOptions(currentPhaseId, currentTaskId) {
    const select = document.getElementById('detailNextTask');
    select.innerHTML = '<option value="">请选择下一个任务</option>';
    
    // 遍历所有分任务和子任务
    currentTask.phases.forEach(phase => {
        phase.tasks.forEach(task => {
            // 不包括当前任务本身
            if (!(phase.id === currentPhaseId && task.id === currentTaskId)) {
                const option = document.createElement('option');
                option.value = `${phase.id}-${task.id}`;
                option.textContent = `${phase.title} - ${task.name}`;
                select.appendChild(option);
            }
        });
    });
}

// 保存任务详情
function saveTaskDetail() {
    if (!currentEditingSubTask) return;
    
    const { phaseId, taskId } = currentEditingSubTask;
    const phase = currentTask.phases.find(p => p.id === phaseId);
    const task = phase.tasks.find(t => t.id === taskId);
    
    task.status = document.getElementById('detailStatus').value;
    task.completionTime = document.getElementById('detailCompletionTime').value;
    task.showArrow = document.getElementById('detailShowArrow').value === 'true';
    task.nextTaskId = document.getElementById('detailNextTask').value;
    
    saveTasks();
    renderTaskCanvas();
    renderTaskList();
    closeModal('taskDetailModal');
    
    alert('任务详情已保存！');
}

// 删除子任务
function deleteSubTask() {
    if (!currentEditingSubTask) return;
    
    if (!confirm('确定要删除这个子任务吗？')) return;
    
    const { phaseId, taskId } = currentEditingSubTask;
    const phase = currentTask.phases.find(p => p.id === phaseId);
    const taskIndex = phase.tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex > -1) {
        phase.tasks.splice(taskIndex, 1);
        saveTasks();
        renderTaskCanvas();
        renderTaskList();
        closeModal('taskDetailModal');
        alert('子任务已删除！');
    }
}

// 显示添加分任务模态框
function showAddPhaseModal() {
    document.getElementById('addPhaseModal').style.display = 'block';
}

// 添加分任务
function addPhase() {
    const title = document.getElementById('phaseTitle').value.trim();
    const layout = document.getElementById('phaseLayout').value;
    
    if (!title) {
        alert('请输入分任务标题');
        return;
    }
    
    // 检查标题是否重复
    if (currentTask.phases.some(p => p.title === title)) {
        alert('分任务标题已存在，请使用其他标题');
        return;
    }
    
    const newPhase = {
        id: generatePhaseId(),
        title: title,
        layout: layout,
        tasks: []
    };
    
    currentTask.phases.push(newPhase);
    saveTasks();
    renderTaskCanvas();
    closeModal('addPhaseModal');
    
    alert('分任务添加成功！');
}

// 生成分任务ID
function generatePhaseId() {
    return 'phase-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
}

// 编辑分任务
function editPhase(phaseId) {
    const phase = currentTask.phases.find(p => p.id === phaseId);
    
    document.getElementById('editPhaseTitle').value = phase.title;
    document.getElementById('editPhaseLayout').value = phase.layout;
    
    // 存储当前编辑的分任务ID
    window.currentEditingPhaseId = phaseId;
    
    document.getElementById('editPhaseModal').style.display = 'block';
}

// 保存分任务编辑
function savePhaseEdit() {
    const phaseId = window.currentEditingPhaseId;
    const phase = currentTask.phases.find(p => p.id === phaseId);
    
    const newTitle = document.getElementById('editPhaseTitle').value.trim();
    const newLayout = document.getElementById('editPhaseLayout').value;
    
    if (!newTitle) {
        alert('请输入分任务标题');
        return;
    }
    
    // 检查标题是否与其他分任务重复
    if (currentTask.phases.some(p => p.id !== phaseId && p.title === newTitle)) {
        alert('分任务标题已存在，请使用其他标题');
        return;
    }
    
    phase.title = newTitle;
    phase.layout = newLayout;
    
    saveTasks();
    renderTaskCanvas();
    closeModal('editPhaseModal');
    
    alert('分任务已更新！');
}

// 删除分任务
function deletePhase() {
    const phaseId = window.currentEditingPhaseId;
    
    if (!confirm('确定要删除这个分任务吗？这将同时删除其下的所有子任务。')) return;
    
    const phaseIndex = currentTask.phases.findIndex(p => p.id === phaseId);
    if (phaseIndex > -1) {
        currentTask.phases.splice(phaseIndex, 1);
        saveTasks();
        renderTaskCanvas();
        closeModal('editPhaseModal');
        alert('分任务已删除！');
    }
}

// 显示添加子任务模态框
function showAddSubTaskModal(phaseId) {
    // 填充分任务选项
    const select = document.getElementById('subTaskPhase');
    select.innerHTML = '';
    
    currentTask.phases.forEach(phase => {
        const option = document.createElement('option');
        option.value = phase.id;
        option.textContent = phase.title;
        option.selected = phase.id === phaseId;
        select.appendChild(option);
    });
    
    document.getElementById('addSubTaskModal').style.display = 'block';
}

// 添加子任务
function addSubTask() {
    const name = document.getElementById('subTaskName').value.trim();
    const phaseId = document.getElementById('subTaskPhase').value;
    
    if (!name) {
        alert('请输入子任务名称');
        return;
    }
    
    const phase = currentTask.phases.find(p => p.id === phaseId);
    
    // 检查子任务名称是否在该分任务下重复
    if (phase.tasks.some(t => t.name === name)) {
        alert('该分任务下已存在同名子任务，请使用其他名称');
        return;
    }
    
    // 创建新子任务
    const newSubTask = {
        id: generateSubTaskId(),
        name: name,
        status: 'not-started',
        showArrow: false,
        nextTaskId: ''
    };
    
    phase.tasks.push(newSubTask);
    saveTasks();
    renderTaskCanvas();
    closeModal('addSubTaskModal');
    
    alert('子任务添加成功！');
}

// 生成子任务ID
function generateSubTaskId() {
    return 'subtask-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
}

// 关闭模态框
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
    modal.classList.remove('show');
    
    // 重置表单
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => form.reset());
    
    // 手动清空任务名称输入框
    if (modalId === 'createTaskModal') {
        const taskNameInput = document.getElementById('taskName');
        if (taskNameInput) {
            taskNameInput.value = '';
        }
        
        // 重置选择状态
        selectedCreationMethod = 'template';
        document.querySelectorAll('.option-card').forEach(card => {
            card.classList.remove('active');
        });
        const firstCard = document.querySelector('.option-cards .option-card:first-child');
        if (firstCard) {
            firstCard.classList.add('active');
        }
    }
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem('deliveryTasks', JSON.stringify(tasks));
}

// 从本地存储加载任务
function loadTasks() {
    const saved = localStorage.getItem('deliveryTasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面加载完成，开始初始化');
    
    // 清空可能损坏的localStorage数据（临时调试）
    localStorage.removeItem('deliveryTasks');
    tasks = [];
    console.log('已清空localStorage，重新开始');
    
    loadTasks();
    console.log('加载任务后，tasks数组:', tasks);
    
    renderTaskList();
    console.log('任务列表渲染完成');
    
    if (tasks.length === 0) {
        console.log('显示空状态');
        document.getElementById('emptyState').style.display = 'block';
    }
    
    // 延迟一点确保DOM完全加载
    setTimeout(() => {
        console.log('开始初始化创建方式选择');
        selectCreationMethod('template');
    }, 100);
});