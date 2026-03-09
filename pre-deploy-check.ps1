# 部署前检查脚本 (PowerShell)
# 检查所有必要的工具和配置是否就绪

$ErrorActionPreference = "Continue"

Write-Host "🔍 开始部署前检查..." -ForegroundColor Cyan
Write-Host ""

$Errors = 0
$Warnings = 0

# 检查 Node.js
Write-Host "检查 Node.js... " -NoNewline
if (Get-Command node -ErrorAction SilentlyContinue) {
    $NodeVersion = node -v
    Write-Host "✓ $NodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ 未安装" -ForegroundColor Red
    $Errors++
}

# 检查 pnpm
Write-Host "检查 pnpm... " -NoNewline
if (Get-Command pnpm -ErrorAction SilentlyContinue) {
    $PnpmVersion = pnpm -v
    Write-Host "✓ v$PnpmVersion" -ForegroundColor Green
} else {
    Write-Host "✗ 未安装" -ForegroundColor Red
    Write-Host "  安装命令: npm install -g pnpm" -ForegroundColor Yellow
    $Errors++
}

# 检查 wrangler
Write-Host "检查 wrangler... " -NoNewline
if (Get-Command wrangler -ErrorAction SilentlyContinue) {
    $WranglerVersion = (wrangler --version 2>&1 | Select-Object -First 1)
    Write-Host "✓ $WranglerVersion" -ForegroundColor Green
} else {
    Write-Host "✗ 未安装" -ForegroundColor Red
    Write-Host "  安装命令: npm install -g wrangler" -ForegroundColor Yellow
    $Errors++
}

# 检查 Cloudflare 登录状态
Write-Host "检查 Cloudflare 登录... " -NoNewline
try {
    $WhoAmI = wrangler whoami 2>&1
    if ($LASTEXITCODE -eq 0) {
        $Account = ($WhoAmI | Select-String "Account Name" | ForEach-Object { $_.Line.Split(':')[1].Trim() })
        Write-Host "✓ 已登录 ($Account)" -ForegroundColor Green
    } else {
        throw
    }
} catch {
    Write-Host "✗ 未登录" -ForegroundColor Red
    Write-Host "  登录命令: wrangler login" -ForegroundColor Yellow
    $Errors++
}

# 检查 wrangler.toml
Write-Host "检查 wrangler.toml... " -NoNewline
if (Test-Path "apps/api/wrangler.toml") {
    Write-Host "✓ 存在" -ForegroundColor Green
    
    # 检查 database_id
    $Content = Get-Content "apps/api/wrangler.toml" -Raw
    if ($Content -match 'database_id\s*=\s*"([^"]+)"') {
        $DbId = $Matches[1]
        if ($DbId) {
            Write-Host "  ✓ database_id 已配置: $DbId" -ForegroundColor Green
        } else {
            Write-Host "  ⚠ database_id 为空" -ForegroundColor Yellow
            $Warnings++
        }
    } else {
        Write-Host "  ✗ 缺少 database_id" -ForegroundColor Red
        $Errors++
    }
} else {
    Write-Host "✗ 不存在" -ForegroundColor Red
    $Errors++
}

# 检查依赖是否已安装
Write-Host "检查依赖安装... " -NoNewline
if (Test-Path "node_modules") {
    Write-Host "✓ 已安装" -ForegroundColor Green
} else {
    Write-Host "⚠ 未安装" -ForegroundColor Yellow
    Write-Host "  安装命令: pnpm install" -ForegroundColor Yellow
    $Warnings++
}

# 检查本地数据库
Write-Host "检查本地数据库... " -NoNewline
$DbPath = "apps/api/.wrangler/state/v3/d1/miniflare-D1DatabaseObject"
if (Test-Path $DbPath) {
    $DbFiles = Get-ChildItem -Path $DbPath -Filter "*.sqlite" -ErrorAction SilentlyContinue
    if ($DbFiles) {
        Write-Host "✓ 存在" -ForegroundColor Green
    } else {
        Write-Host "⚠ 未找到" -ForegroundColor Yellow
        Write-Host "  初始化命令: cd apps/api; wrangler d1 execute subdomain-manager --local --file=./schema.sql" -ForegroundColor Yellow
        $Warnings++
    }
} else {
    Write-Host "⚠ 未找到" -ForegroundColor Yellow
    Write-Host "  初始化命令: cd apps/api; wrangler d1 execute subdomain-manager --local --file=./schema.sql" -ForegroundColor Yellow
    $Warnings++
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host ""

if ($Errors -eq 0 -and $Warnings -eq 0) {
    Write-Host "✅ 所有检查通过！可以开始部署。" -ForegroundColor Green
    Write-Host ""
    Write-Host "运行部署命令："
    Write-Host "  .\deploy.ps1"
    exit 0
} elseif ($Errors -eq 0) {
    Write-Host "⚠️  发现 $Warnings 个警告，但可以继续部署。" -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "❌ 发现 $Errors 个错误，请先解决后再部署。" -ForegroundColor Red
    exit 1
}
