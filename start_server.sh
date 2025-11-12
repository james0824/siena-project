#!/bin/bash

# 6t产品交付任务管理器启动脚本
# 作者：AI助手
# 日期：2025/11/11

# 设置工作目录
WORK_DIR="/Users/sienaxu/Terminal Assistant Agent/20251110103652"
PORT=8080
HOST="0.0.0.0"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== 6t产品交付任务管理器 ===${NC}"
echo -e "${YELLOW}启动时间: $(date)${NC}"

# 检查工作目录是否存在
if [ ! -d "$WORK_DIR" ]; then
    echo -e "${RED}错误: 工作目录不存在 $WORK_DIR${NC}"
    exit 1
fi

# 进入工作目录
cd "$WORK_DIR"

# 检查必要文件是否存在
if [ ! -f "index.html" ]; then
    echo -e "${RED}错误: index.html 文件不存在${NC}"
    exit 1
fi

# 获取本机IP地址
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}')

# 杀死可能存在的旧进程
echo -e "${YELLOW}正在检查并关闭旧的服务器进程...${NC}"
pkill -f "python3 -m http.server $PORT" 2>/dev/null

# 等待进程完全关闭
sleep 2

# 启动HTTP服务器
echo -e "${YELLOW}正在启动HTTP服务器...${NC}"
echo -e "${GREEN}工作目录: $WORK_DIR${NC}"
echo -e "${GREEN}监听端口: $PORT${NC}"
echo -e "${GREEN}绑定地址: $HOST${NC}"

# 创建日志目录
mkdir -p logs

# 启动服务器并记录日志
nohup python3 -m http.server $PORT --bind $HOST > logs/server.log 2>&1 &
SERVER_PID=$!

# 等待服务器启动
sleep 3

# 检查服务器是否成功启动
if ps -p $SERVER_PID > /dev/null; then
    echo -e "${GREEN}✓ 服务器启动成功！${NC}"
    echo -e "${GREEN}✓ 进程ID: $SERVER_PID${NC}"
    echo ""
    echo -e "${YELLOW}访问地址:${NC}"
    echo -e "  本机访问: ${GREEN}http://localhost:$PORT${NC}"
    echo -e "  局域网访问: ${GREEN}http://$LOCAL_IP:$PORT${NC}"
    echo ""
    echo -e "${YELLOW}管理命令:${NC}"
    echo -e "  查看日志: ${GREEN}tail -f logs/server.log${NC}"
    echo -e "  停止服务: ${GREEN}./stop_server.sh${NC}"
    echo -e "  重启服务: ${GREEN}./restart_server.sh${NC}"
    echo ""
    echo -e "${GREEN}服务器正在后台运行，即使关闭终端也会继续运行${NC}"
    
    # 保存PID到文件
    echo $SERVER_PID > logs/server.pid
else
    echo -e "${RED}✗ 服务器启动失败${NC}"
    echo -e "${YELLOW}请检查日志文件: logs/server.log${NC}"
    exit 1
fi