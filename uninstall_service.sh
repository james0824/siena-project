#!/bin/bash

# 6t产品交付任务管理器服务卸载脚本

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PLIST_FILE="com.taskmanager.6t.plist"
LAUNCHD_PATH="$HOME/Library/LaunchAgents"
SERVICE_NAME="com.taskmanager.6t"

echo -e "${BLUE}=== 6t产品交付任务管理器服务卸载器 ===${NC}"
echo ""

# 停止并卸载服务
if [ -f "$LAUNCHD_PATH/$PLIST_FILE" ]; then
    echo -e "${YELLOW}1. 停止系统服务...${NC}"
    launchctl unload "$LAUNCHD_PATH/$PLIST_FILE" 2>/dev/null
    
    echo -e "${YELLOW}2. 删除服务配置文件...${NC}"
    rm -f "$LAUNCHD_PATH/$PLIST_FILE"
    
    echo -e "${GREEN}✓ 系统服务已卸载${NC}"
else
    echo -e "${YELLOW}未找到系统服务配置文件${NC}"
fi

# 停止手动启动的服务器
echo -e "${YELLOW}3. 停止所有相关进程...${NC}"
./stop_server.sh

echo ""
echo -e "${GREEN}=== 卸载完成 ===${NC}"
echo -e "${YELLOW}注意: 以下文件和目录未被删除:${NC}"
echo -e "  - 应用程序文件 (index.html, script.js, styles.css)"
echo -e "  - 启动脚本 (start_server.sh, stop_server.sh, restart_server.sh)"
echo -e "  - 日志目录 (logs/)"
echo ""
echo -e "${YELLOW}如需完全删除，请手动删除整个项目目录${NC}"