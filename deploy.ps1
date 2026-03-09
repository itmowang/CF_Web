# Subdomain Manager 部署脚本 (PowerShell)
# 用于部署到 Cloudflare Workers 和 Pages

$ErrorActionPreference = "Stop"

Write-Host "🚀 开始部署 Subdomain Manager..." -ForegroundColor Cyan

# 检查是否安装了必要的工具
Write-Host "📋 检查环境..." -ForegroundColor Blue

if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ pnpm 未安装，请先安装 pnpm" -ForegroundColor Red
    exit 1
}

if (-not (Get-Command wrangler -ErrorAction SilentlyContinue)) {
    Write-Host "❌ wrangler 未安装，请先安装 wrangler" -ForegroundColor Red
    Write-Host "运行: npm install -g wrangler" -ForegroundColor Yellow
    exit 1
}

# 检查是否已登录 Cloudflare
Write-Host "🔐 检查 Cloudflare 登录状态..." -ForegroundColor Blue
try {
    wrangler whoami | Out-Null
} catch {
    Write-Host "⚠️  未登录 Cloudflare，请先登录" -ForegroundColor Yellow
    wrangler login
}

# 安装依赖
Write-Host "📦 安装依赖..." -ForegroundColor Blue
pnpm install

# 构建所有项目
Write-Host "🔨 构建项目..." -ForegroundColor Blue
pnpm run build

# 部署 API (Cloudflare Workers)
Write-Host "🌐 部署 API 到 Cloudflare Workers..." -ForegroundColor Blue
Set-Location apps/api
wrangler deploy
Set-Location ../..
Write-Host "✅ API 部署完成" -ForegroundColor Green

# 获取 API URL
Write-Host "请输入你的 API URL (例如: https://subdomain-manager-api.your-subdomain.workers.dev): " -ForegroundColor Yellow
$API_URL = Read-Host

# 部署前台 (Cloudflare Pages)
Write-Host "🌐 部署前台到 Cloudflare Pages..." -ForegroundColor Blue
Set-Location apps/web

# 创建 .env.production 文件
"VITE_API_URL=$API_URL" | Out-File -FilePath .env.production -Encoding utf8

# 重新构建前台（使用生产环境 API URL）
pnpm run build

# 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=subdomain-manager-web

Set-Location ../..
Write-Host "✅ 前台部署完成" -ForegroundColor Green

# 部署后台 (Cloudflare Pages)
Write-Host "🌐 部署后台到 Cloudflare Pages..." -ForegroundColor Blue
Set-Location apps/admin

# 创建 .env.production 文件
"VITE_API_URL=$API_URL" | Out-File -FilePath .env.production -Encoding utf8

# 重新构建后台（使用生产环境 API URL）
pnpm run build

# 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=subdomain-manager-admin

Set-Location ../..
Write-Host "✅ 后台部署完成" -ForegroundColor Green

Write-Host ""
Write-Host "🎉 部署完成！" -ForegroundColor Green
Write-Host ""
Write-Host "📝 部署信息：" -ForegroundColor Blue
Write-Host "  API: $API_URL"
Write-Host "  前台: https://subdomain-manager-web.pages.dev"
Write-Host "  后台: https://subdomain-manager-admin.pages.dev"
Write-Host ""
Write-Host "⚠️  重要提示：" -ForegroundColor Yellow
Write-Host "1. 请在 Cloudflare Workers 设置中配置环境变量："
Write-Host "   - JWT_SECRET: 你的 JWT 密钥"
Write-Host "   - CF_API_TOKEN: Cloudflare API Token (可选)"
Write-Host ""
Write-Host "2. 如果这是首次部署，请初始化数据库："
Write-Host "   cd apps/api"
Write-Host "   wrangler d1 execute subdomain-manager --remote --file=./schema.sql"
Write-Host "   wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql"
Write-Host "   wrangler d1 execute subdomain-manager --remote --file=./add-enabled-domains-table.sql"
Write-Host ""
Write-Host "3. 管理员账户："
Write-Host "   邮箱: admin@example.com"
Write-Host "   密码: admin123"
Write-Host ""
