#!/bin/bash

# Subdomain Manager 部署脚本
# 用于部署到 Cloudflare Workers 和 Pages

set -e

echo "🚀 开始部署 Subdomain Manager..."

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查是否安装了必要的工具
echo -e "${BLUE}📋 检查环境...${NC}"

if ! command -v pnpm &> /dev/null; then
    echo -e "${RED}❌ pnpm 未安装，请先安装 pnpm${NC}"
    exit 1
fi

if ! command -v wrangler &> /dev/null; then
    echo -e "${RED}❌ wrangler 未安装，请先安装 wrangler${NC}"
    echo "运行: npm install -g wrangler"
    exit 1
fi

# 检查是否已登录 Cloudflare
echo -e "${BLUE}🔐 检查 Cloudflare 登录状态...${NC}"
if ! wrangler whoami &> /dev/null; then
    echo -e "${YELLOW}⚠️  未登录 Cloudflare，请先登录${NC}"
    wrangler login
fi

# 安装依赖
echo -e "${BLUE}📦 安装依赖...${NC}"
pnpm install

# 构建所有项目
echo -e "${BLUE}🔨 构建项目...${NC}"
pnpm run build

# 部署 API (Cloudflare Workers)
echo -e "${BLUE}🌐 部署 API 到 Cloudflare Workers...${NC}"
cd apps/api
wrangler deploy
cd ../..
echo -e "${GREEN}✅ API 部署完成${NC}"

# 获取 API URL
API_URL=$(wrangler deployments list --name subdomain-manager-api 2>/dev/null | grep -oP 'https://[^\s]+' | head -1 || echo "")
if [ -z "$API_URL" ]; then
    echo -e "${YELLOW}⚠️  无法自动获取 API URL，请手动配置${NC}"
    read -p "请输入你的 API URL: " API_URL
fi

echo -e "${GREEN}API URL: $API_URL${NC}"

# 部署前台 (Cloudflare Pages)
echo -e "${BLUE}🌐 部署前台到 Cloudflare Pages...${NC}"
cd apps/web

# 创建 .env.production 文件
echo "VITE_API_URL=$API_URL" > .env.production

# 重新构建前台（使用生产环境 API URL）
pnpm run build

# 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=subdomain-manager-web

cd ../..
echo -e "${GREEN}✅ 前台部署完成${NC}"

# 部署后台 (Cloudflare Pages)
echo -e "${BLUE}🌐 部署后台到 Cloudflare Pages...${NC}"
cd apps/admin

# 创建 .env.production 文件
echo "VITE_API_URL=$API_URL" > .env.production

# 重新构建后台（使用生产环境 API URL）
pnpm run build

# 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=subdomain-manager-admin

cd ../..
echo -e "${GREEN}✅ 后台部署完成${NC}"

echo ""
echo -e "${GREEN}🎉 部署完成！${NC}"
echo ""
echo -e "${BLUE}📝 部署信息：${NC}"
echo -e "  API: $API_URL"
echo -e "  前台: https://subdomain-manager-web.pages.dev"
echo -e "  后台: https://subdomain-manager-admin.pages.dev"
echo ""
echo -e "${YELLOW}⚠️  重要提示：${NC}"
echo "1. 请在 Cloudflare Workers 设置中配置环境变量："
echo "   - JWT_SECRET: 你的 JWT 密钥"
echo "   - CF_API_TOKEN: Cloudflare API Token (可选)"
echo ""
echo "2. 如果这是首次部署，请初始化数据库："
echo "   cd apps/api"
echo "   wrangler d1 execute subdomain-manager --remote --file=./schema.sql"
echo "   wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql"
echo "   wrangler d1 execute subdomain-manager --remote --file=./add-enabled-domains-table.sql"
echo ""
echo "3. 管理员账户："
echo "   邮箱: admin@example.com"
echo "   密码: admin123"
echo ""
