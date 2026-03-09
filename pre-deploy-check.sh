#!/bin/bash

# 部署前检查脚本
# 检查所有必要的工具和配置是否就绪

set -e

echo "🔍 开始部署前检查..."
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# 检查 Node.js
echo -n "检查 Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} $NODE_VERSION"
else
    echo -e "${RED}✗ 未安装${NC}"
    ERRORS=$((ERRORS + 1))
fi

# 检查 pnpm
echo -n "检查 pnpm... "
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm -v)
    echo -e "${GREEN}✓${NC} v$PNPM_VERSION"
else
    echo -e "${RED}✗ 未安装${NC}"
    echo "  安装命令: npm install -g pnpm"
    ERRORS=$((ERRORS + 1))
fi

# 检查 wrangler
echo -n "检查 wrangler... "
if command -v wrangler &> /dev/null; then
    WRANGLER_VERSION=$(wrangler --version 2>&1 | head -n 1)
    echo -e "${GREEN}✓${NC} $WRANGLER_VERSION"
else
    echo -e "${RED}✗ 未安装${NC}"
    echo "  安装命令: npm install -g wrangler"
    ERRORS=$((ERRORS + 1))
fi

# 检查 Cloudflare 登录状态
echo -n "检查 Cloudflare 登录... "
if wrangler whoami &> /dev/null; then
    ACCOUNT=$(wrangler whoami 2>&1 | grep "Account Name" | cut -d: -f2 | xargs)
    echo -e "${GREEN}✓${NC} 已登录 ($ACCOUNT)"
else
    echo -e "${RED}✗ 未登录${NC}"
    echo "  登录命令: wrangler login"
    ERRORS=$((ERRORS + 1))
fi

# 检查 wrangler.toml
echo -n "检查 wrangler.toml... "
if [ -f "apps/api/wrangler.toml" ]; then
    echo -e "${GREEN}✓${NC} 存在"
    
    # 检查 database_id
    if grep -q "database_id" apps/api/wrangler.toml; then
        DB_ID=$(grep "database_id" apps/api/wrangler.toml | cut -d'"' -f2)
        if [ "$DB_ID" != "" ]; then
            echo -e "  ${GREEN}✓${NC} database_id 已配置: $DB_ID"
        else
            echo -e "  ${YELLOW}⚠${NC} database_id 为空"
            WARNINGS=$((WARNINGS + 1))
        fi
    else
        echo -e "  ${RED}✗${NC} 缺少 database_id"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${RED}✗ 不存在${NC}"
    ERRORS=$((ERRORS + 1))
fi

# 检查依赖是否已安装
echo -n "检查依赖安装... "
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} 已安装"
else
    echo -e "${YELLOW}⚠${NC} 未安装"
    echo "  安装命令: pnpm install"
    WARNINGS=$((WARNINGS + 1))
fi

# 检查数据库文件（本地开发）
echo -n "检查本地数据库... "
if [ -f "apps/api/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/"*.sqlite ]; then
    echo -e "${GREEN}✓${NC} 存在"
else
    echo -e "${YELLOW}⚠${NC} 未找到"
    echo "  初始化命令: cd apps/api && wrangler d1 execute subdomain-manager --local --file=./schema.sql"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✅ 所有检查通过！可以开始部署。${NC}"
    echo ""
    echo "运行部署命令："
    echo "  ./deploy.sh"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  发现 $WARNINGS 个警告，但可以继续部署。${NC}"
    exit 0
else
    echo -e "${RED}❌ 发现 $ERRORS 个错误，请先解决后再部署。${NC}"
    exit 1
fi
