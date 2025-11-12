#!/bin/bash

# 6t产品交付任务管理器重启脚本

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== 重启6t产品交付任务管理器 ===${NC}"

# 先停止服务器
echo -e "${YELLOW}步骤1: 停止当前服务器...${NC}"
./stop_server.sh

# 等待一下
sleep 2

# 重新启动服务器
echo -e "${YELLOW}步骤2: 启动服务器...${NC}"
./start_server.sh