#!/bin/bash

# 6t产品交付任务管理器服务安装脚本

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PLIST_FILE="com.taskmanager.6t.plist"
LAUNCHD_PATH="$HOME/Library/LaunchAgents"
SERVICE_NAME="com.taskmanager.6t"

echo -e "${BLUE}=== 6t产品交付任务管理器服务安装器 ===${NC}"
echo ""

# 创建必要目录
echo -e "${YELLOW}1. 创建必要目录...${NC}"
mkdir -p logs
mkdir -p "$LAUNCHD_PATH"

# 给脚本添加执行权限
echo -e "${YELLOW}2. 设置脚本权限...${NC}"
chmod +x start_server.sh
chmod +x stop_server.sh
chmod +x restart_server.sh

# 检查是否已经安装服务
if [ -f "$LAUNCHD_PATH/$PLIST_FILE" ]; then
    echo -e "${YELLOW}3. 发现已存在的服务，正在卸载...${NC}"
    launchctl unload "$LAUNCHD_PATH/$PLIST_FILE" 2>/dev/null
    rm -f "$LAUNCHD_PATH/$PLIST_FILE"
fi

# 复制plist文件到LaunchAgents目录
echo -e "${YELLOW}4. 安装服务配置文件...${NC}"
cp "$PLIST_FILE" "$LAUNCHD_PATH/"

# 加载服务
echo -e "${YELLOW}5. 启动服务...${NC}"
launchctl load "$LAUNCHD_PATH/$PLIST_FILE"

# 等待服务启动
sleep 3

# 检查服务状态
echo -e "${YELLOW}6. 检查服务状态...${NC}"
if launchctl list | grep -q "$SERVICE_NAME"; then
    echo -e "${GREEN}✓ 服务安装成功并已启动！${NC}"
    
    # 获取本机IP
    LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}')
    
    echo ""
    echo -e "${GREEN}=== 服务信息 ===${NC}"
    echo -e "服务名称: ${GREEN}$SERVICE_NAME${NC}"
    echo -e "本机访问: ${GREEN}http://localhost:8080${NC}"
    echo -e "局域网访问: ${GREEN}http://$LOCAL_IP:8080${NC}"
    echo ""
    echo -e "${GREEN}=== 管理命令 ===${NC}"
    echo -e "手动启动: ${YELLOW}./start_server.sh${NC}"
    echo -e "停止服务: ${YELLOW}./stop_server.sh${NC}"
    echo -e "重启服务: ${YELLOW}./restart_server.sh${NC}"
    echo -e "查看日志: ${YELLOW}tail -f logs/server.log${NC}"
    echo -e "卸载服务: ${YELLOW}./uninstall_service.sh${NC}"
    echo ""
    echo -e "${GREEN}=== 系统服务管理 ===${NC}"
    echo -e "启动系统服务: ${YELLOW}launchctl load ~/Library/LaunchAgents/$PLIST_FILE${NC}"
    echo -e "停止系统服务: ${YELLOW}launchctl unload ~/Library/LaunchAgents/$PLIST_FILE${NC}"
    echo -e "查看服务状态: ${YELLOW}launchctl list | grep $SERVICE_NAME${NC}"
    echo ""
    echo -e "${BLUE}现在服务会在开机时自动启动，并在崩溃时自动重启！${NC}"
else
    echo -e "${RED}✗ 服务安装失败${NC}"
    echo -e "${YELLOW}请检查日志文件获取更多信息${NC}"
fi