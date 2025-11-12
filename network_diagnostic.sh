#!/bin/bash

# 网络诊断脚本 - 帮助解决局域网访问问题

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== 6t任务管理器网络诊断工具 ===${NC}"
echo ""

# 1. 检查服务器状态
echo -e "${YELLOW}1. 检查服务器状态...${NC}"
if lsof -i:8080 > /dev/null 2>&1; then
    echo -e "${GREEN}✓ 服务器正在运行在端口8080${NC}"
    SERVER_PID=$(lsof -ti:8080)
    echo -e "  进程ID: $SERVER_PID"
else
    echo -e "${RED}✗ 服务器未运行${NC}"
    echo -e "${YELLOW}  正在启动服务器...${NC}"
    nohup python3 -m http.server 8080 --bind 0.0.0.0 > logs/server.log 2>&1 &
    sleep 2
    if lsof -i:8080 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 服务器启动成功${NC}"
    else
        echo -e "${RED}✗ 服务器启动失败${NC}"
        exit 1
    fi
fi

echo ""

# 2. 获取网络信息
echo -e "${YELLOW}2. 获取网络信息...${NC}"
LOCAL_IPS=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}')

if [ -z "$LOCAL_IPS" ]; then
    echo -e "${RED}✗ 未找到有效的网络接口${NC}"
    exit 1
fi

echo -e "${GREEN}✓ 找到以下IP地址:${NC}"
for ip in $LOCAL_IPS; do
    echo -e "  - $ip"
done

# 选择主要IP
MAIN_IP=$(echo $LOCAL_IPS | awk '{print $1}')
echo -e "${GREEN}主要IP地址: $MAIN_IP${NC}"

echo ""

# 3. 测试本地访问
echo -e "${YELLOW}3. 测试本地访问...${NC}"
if curl -s http://localhost:8080 > /dev/null; then
    echo -e "${GREEN}✓ 本地访问正常${NC}"
else
    echo -e "${RED}✗ 本地访问失败${NC}"
fi

echo ""

# 4. 检查防火墙状态
echo -e "${YELLOW}4. 检查防火墙状态...${NC}"
FIREWALL_STATUS=$(/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate 2>/dev/null)
if echo "$FIREWALL_STATUS" | grep -q "enabled"; then
    echo -e "${YELLOW}⚠ 防火墙已启用，可能阻止局域网访问${NC}"
    echo -e "${YELLOW}  建议临时关闭防火墙测试: 系统偏好设置 > 安全性与隐私 > 防火墙${NC}"
else
    echo -e "${GREEN}✓ 防火墙已关闭或允许连接${NC}"
fi

echo ""

# 5. 生成访问信息
echo -e "${YELLOW}5. 访问信息${NC}"
echo -e "${GREEN}=== 访问地址 ===${NC}"
echo -e "本机访问: ${GREEN}http://localhost:8080${NC}"
for ip in $LOCAL_IPS; do
    echo -e "局域网访问: ${GREEN}http://$ip:8080${NC}"
done

echo ""

# 6. 提供解决方案
echo -e "${YELLOW}6. 如果局域网无法访问，请尝试以下解决方案:${NC}"
echo ""
echo -e "${BLUE}方案1: 检查防火墙设置${NC}"
echo -e "  1. 打开 系统偏好设置 > 安全性与隐私 > 防火墙"
echo -e "  2. 点击左下角锁图标解锁"
echo -e "  3. 关闭防火墙或添加Python到允许列表"
echo ""
echo -e "${BLUE}方案2: 检查网络设置${NC}"
echo -e "  1. 确保所有设备连接到同一WiFi网络"
echo -e "  2. 检查路由器是否启用了AP隔离"
echo -e "  3. 尝试重启路由器"
echo ""
echo -e "${BLUE}方案3: 使用替代端口${NC}"
echo -e "  如果8080端口被阻止，可以尝试其他端口:"
echo -e "  ./start_server_alt_port.sh 3000"
echo ""
echo -e "${BLUE}方案4: 手机热点测试${NC}"
echo -e "  1. 开启手机热点"
echo -e "  2. 让电脑和其他设备都连接手机热点"
echo -e "  3. 测试是否可以访问"

echo ""

# 7. 创建测试页面
echo -e "${YELLOW}7. 创建网络测试页面...${NC}"
cat > network_test.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>网络连接测试</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .success { color: green; font-size: 24px; }
        .info { color: blue; margin: 20px 0; }
    </style>
</head>
<body>
    <h1 class="success">✓ 网络连接成功！</h1>
    <p class="info">如果您能看到这个页面，说明局域网访问正常工作</p>
    <p>当前时间: <span id="time"></span></p>
    <script>
        document.getElementById('time').textContent = new Date().toLocaleString();
        setInterval(() => {
            document.getElementById('time').textContent = new Date().toLocaleString();
        }, 1000);
    </script>
    <p><a href="index.html">返回任务管理器</a></p>
</body>
</html>
EOF

echo -e "${GREEN}✓ 测试页面已创建: network_test.html${NC}"
echo ""

# 8. 最终测试建议
echo -e "${YELLOW}8. 测试建议${NC}"
echo -e "请让局域网内的其他设备访问以下测试地址:"
for ip in $LOCAL_IPS; do
    echo -e "  ${GREEN}http://$ip:8080/network_test.html${NC}"
done
echo ""
echo -e "如果测试页面可以访问，但主应用无法访问，请检查应用文件是否完整"

echo ""
echo -e "${BLUE}诊断完成！${NC}"