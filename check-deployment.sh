#!/bin/bash

# 部署状态检查脚本
# 检查所有服务的部署状态和健康状况

set -e

echo "🔍 检查部署状态..."
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查 API 部署状态
echo -e "${BLUE}━━━ API (Workers) ━━━${NC}"
echo ""
wrangler deployments list --name subdomain-manager-api 2>/dev/null || echo -e "${YELLOW}⚠ 未找到部署记录${NC}"
echo ""

# 检查前台部署状态
echo -e "${BLUE}━━━ 前台 (Pages) ━━━${NC}"
echo ""
wrangler pages deployment list --project-name=subdomain-manager-web 2>/dev/null || echo -e "${YELLOW}⚠ 未找到部署记录${NC}"
echo ""

# 检查后台部署状态
echo -e "${BLUE}━━━ 后台 (Pages) ━━━${NC}"
echo ""
wrangler pages deployment list --project-name=subdomain-manager-admin 2>/dev/null || echo -e "${YELLOW}⚠ 未找到部署记录${NC}"
echo ""

# 检查数据库
echo -e "${BLUE}━━━ 数据库 (D1) ━━━${NC}"
echo ""
echo "数据库名称: subdomain-manager"
echo ""

# 检查表是否存在
echo "检查数据库表..."
TABLES=$(wrangler d1 execute subdomain-manager --remote --command="SELECT name FROM sqlite_master WHERE type='table';" 2>/dev/null | grep -v "^┌\|^│\|^└\|^─" | grep -v "name" | xargs)

if [ -n "$TABLES" ]; then
    echo -e "${GREEN}✓${NC} 找到以下表: $TABLES"
else
    echo -e "${RED}✗${NC} 未找到任何表，请初始化数据库"
fi
echo ""

# 检查管理员账户
echo "检查管理员账户..."
ADMIN_COUNT=$(wrangler d1 execute subdomain-manager --remote --command="SELECT COUNT(*) as count FROM users WHERE role='admin';" 2>/dev/null | grep -oP '\d+' | tail -1)

if [ "$ADMIN_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✓${NC} 找到 $ADMIN_COUNT 个管理员账户"
else
    echo -e "${RED}✗${NC} 未找到管理员账户，请运行初始化脚本"
fi
echo ""

# 显示 URL
echo -e "${BLUE}━━━ 访问地址 ━━━${NC}"
echo ""
echo "API: https://subdomain-manager-api.your-subdomain.workers.dev"
echo "前台: https://subdomain-manager-web.pages.dev"
echo "后台: https://subdomain-manager-admin.pages.dev"
echo ""
echo -e "${YELLOW}注意: 请将上述 URL 替换为你的实际部署地址${NC}"
echo ""

# 提示后续步骤
echo -e "${BLUE}━━━ 后续步骤 ━━━${NC}"
echo ""
echo "1. 配置环境变量（如果还未配置）："
echo "   - 访问 Cloudflare Dashboard"
echo "   - 进入 Workers & Pages > subdomain-manager-api > Settings > Variables"
echo "   - 添加 JWT_SECRET"
echo ""
echo "2. 测试管理员登录："
echo "   - 访问后台管理地址"
echo "   - 使用 admin@example.com / admin123 登录"
echo "   - 登录后立即修改密码"
echo ""
echo "3. 配置 Cloudflare API Token（可选）："
echo "   - 在后台管理界面的 Cloudflare 设置中配置"
echo ""
