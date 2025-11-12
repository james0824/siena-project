#!/bin/bash

# 6t产品交付任务管理器停止脚本

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== 停止6t产品交付任务管理器 ===${NC}"

# 检查PID文件是否存在
if [ -f "logs/server.pid" ]; then
    SERVER_PID=$(cat logs/server.pid)
    
    # 检查进程是否还在运行
    if ps -p $SERVER_PID > /dev/null; then
        echo -e "${YELLOW}正在停止服务器进程 (PID: $SERVER_PID)...${NC}"
        kill $SERVER_PID
        
        # 等待进程结束
        sleep 2
        
        # 检查是否成功停止
        if ! ps -p $SERVER_PID > /dev/null; then
            echo -e "${GREEN}✓ 服务器已成功停止${NC}"
            rm -f logs/server.pid
        else
            echo -e "${YELLOW}进程未响应，强制终止...${NC}"
            kill -9 $SERVER_PID
            rm -f logs/server.pid
            echo -e "${GREEN}✓ 服务器已强制停止${NC}"
        fi
    else
        echo -e "${YELLOW}服务器进程不存在或已停止${NC}"
        rm -f logs/server.pid
    fi
else
    echo -e "${YELLOW}未找到PID文件，尝试查找并停止所有相关进程...${NC}"
fi

# 确保所有相关进程都被停止
pkill -f "python3 -m http.server 8080" 2>/dev/null

echo -e "${GREEN}停止操作完成${NC}"