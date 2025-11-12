#!/bin/bash

# 替代端口启动脚本

PORT=${1:-3000}  # 默认使用3000端口，可以通过参数指定

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== 启动替代端口服务器 ===${NC}"
echo -e "${YELLOW}使用端口: $PORT${NC}"

# 停止可能存在的服务器
echo -e "${YELLOW}停止现有服务器...${NC}"
pkill -f "python3 -m http.server" 2>/dev/null
sleep 2

# 获取IP地址
LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}')

# 启动新服务器
echo -e "${YELLOW}启动服务器在端口 $PORT...${NC}"
nohup python3 -m http.server $PORT --bind 0.0.0.0 > logs/server_$PORT.log 2>&1 &
SERVER_PID=$!

# 等待启动
sleep 3

# 检查是否成功
if ps -p $SERVER_PID > /dev/null; then
    echo -e "${GREEN}✓ 服务器启动成功！${NC}"
    echo -e "${GREEN}✓ 进程ID: $SERVER_PID${NC}"
    echo ""
    echo -e "${YELLOW}访问地址:${NC}"
    echo -e "  本机访问: ${GREEN}http://localhost:$PORT${NC}"
    echo -e "  局域网访问: ${GREEN}http://$LOCAL_IP:$PORT${NC}"
    echo ""
    echo -e "${YELLOW}测试页面:${NC}"
    echo -e "  ${GREEN}http://$LOCAL_IP:$PORT/network_test.html${NC}"
    
    # 保存PID
    echo $SERVER_PID > logs/server_$PORT.pid
else
    echo -e "${RED}✗ 服务器启动失败${NC}"
    exit 1
fi