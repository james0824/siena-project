# 6t产品交付任务管理器

一个现代化的产品交付流程管理工具，帮助项目经理构建、跟踪和管理不同产品的交付流程。

## 功能特性

- ✅ 创建和管理主任务
- ✅ 分任务和子任务管理
- ✅ 任务状态跟踪（未开始/部署中/已完成/已推迟）
- ✅ 里程碑设置
- ✅ 任务依赖关系管理
- ✅ 智能箭头绘制
- ✅ 拖拽功能
- ✅ TCE模板支持
- ✅ 任务导出为PNG
- ✅ 局域网访问支持

## 快速开始

### 方法一：手动启动（临时使用）

```bash
# 启动服务器
./start_server.sh

# 停止服务器
./stop_server.sh

# 重启服务器
./restart_server.sh
```

### 方法二：系统服务（长期稳定运行）

```bash
# 安装为系统服务（开机自启动）
chmod +x install_service.sh
./install_service.sh

# 卸载系统服务
./uninstall_service.sh
```

## 访问地址

- **本机访问**: http://localhost:8080
- **局域网访问**: http://[您的IP地址]:8080

## 服务管理

### 启动服务
```bash
./start_server.sh
```

### 停止服务
```bash
./stop_server.sh
```

### 重启服务
```bash
./restart_server.sh
```

### 查看日志
```bash
tail -f logs/server.log
```

### 查看服务状态
```bash
launchctl list | grep com.taskmanager.6t
```

## 系统服务管理

安装为系统服务后，可以使用以下命令：

```bash
# 启动系统服务
launchctl load ~/Library/LaunchAgents/com.taskmanager.6t.plist

# 停止系统服务
launchctl unload ~/Library/LaunchAgents/com.taskmanager.6t.plist

# 查看服务状态
launchctl list | grep com.taskmanager.6t
```

## 文件结构

```
├── index.html              # 主页面
├── script.js              # 核心逻辑
├── styles.css             # 样式文件
├── start_server.sh        # 启动脚本
├── stop_server.sh         # 停止脚本
├── restart_server.sh      # 重启脚本
├── install_service.sh     # 服务安装脚本
├── uninstall_service.sh   # 服务卸载脚本
├── com.taskmanager.6t.plist # 系统服务配置
├── logs/                  # 日志目录
│   ├── server.log        # 服务器日志
│   ├── server.pid        # 进程ID文件
│   ├── launchd.out       # 系统服务输出日志
│   └── launchd.err       # 系统服务错误日志
└── README.md             # 使用说明
```

## 使用说明

### 1. 创建任务
- 点击"创建任务"按钮
- 选择空白任务、TCE模板或图片导入
- 填写任务名称并确认

### 2. 管理分任务
- 点击"添加分任务"创建新的分任务
- 可以编辑分任务名称和预计时间
- 支持删除分任务

### 3. 管理子任务
- 在分任务右上角点击"+"按钮添加子任务
- 可以设置子任务状态、里程碑、依赖关系
- 支持拖拽重新排列子任务

### 4. 任务关系
- 勾选"存在关联关系"可以设置前序任务
- 系统会自动绘制依赖关系箭头
- 箭头会根据任务位置智能调整路径

### 5. 保存和导出
- 点击"保存任务"保存当前任务到本地存储
- 点击"导出PNG"将任务流程图导出为图片

## 技术特性

- **响应式设计**: 支持大屏幕显示，最小宽度2000px
- **本地存储**: 使用localStorage保存数据，刷新不丢失
- **智能箭头**: 自动计算最短路径，避免穿越其他任务
- **拖拽支持**: 支持子任务拖拽重排
- **状态管理**: 完整的任务状态生命周期管理

## 故障排除

### 服务器无法启动
1. 检查端口8080是否被占用
2. 查看日志文件：`tail -f logs/server.log`
3. 确保Python3已安装

### 局域网无法访问
1. 检查防火墙设置
2. 确保设备在同一局域网
3. 尝试关闭防火墙测试

### 数据丢失
- 数据保存在浏览器localStorage中
- 清除浏览器数据会导致任务丢失
- 建议定期导出重要任务

## 系统要求

- macOS 10.12 或更高版本
- Python 3.6 或更高版本
- 现代浏览器（Chrome、Safari、Firefox）

## 开发信息

- 开发时间：2025年11月11日
- 技术栈：HTML5 + CSS3 + JavaScript + Python HTTP Server
- 服务管理：macOS LaunchAgent

---

© 2025 6t产品交付任务管理器 - 让项目交付更简单高效