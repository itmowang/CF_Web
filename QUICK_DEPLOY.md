# 快速部署指南

## 🚀 一键部署

### Windows 用户

```powershell
# 1. 确保已安装 wrangler
npm install -g wrangler

# 2. 登录 Cloudflare
wrangler login

# 3. 运行部署脚本
.\deploy.ps1
```

### Linux/Mac 用户

```bash
# 1. 确保已安装 wrangler
npm install -g wrangler

# 2. 登录 Cloudflare
wrangler login

# 3. 运行部署脚本
chmod +x deploy.sh
./deploy.sh
```

## 📋 部署检查清单

### 部署前

- [ ] 已安装 Node.js 18+
- [ ] 已安装 pnpm (`npm install -g pnpm`)
- [ ] 已安装 wrangler (`npm install -g wrangler`)
- [ ] 已登录 Cloudflare (`wrangler login`)
- [ ] 已创建 D1 数据库（如果是首次部署）

### 部署后

- [ ] 配置 Workers 环境变量（JWT_SECRET）
- [ ] 初始化生产数据库
- [ ] 测试管理员登录
- [ ] 配置 Cloudflare API Token（可选）
- [ ] 修改默认管理员密码

## 🔧 首次部署配置

### 1. 创建 D1 数据库（仅首次）

如果还没有创建数据库：

```bash
cd apps/api
wrangler d1 create subdomain-manager
```

复制返回的 `database_id` 到 `apps/api/wrangler.toml` 文件中。

### 2. 初始化数据库

```bash
cd apps/api

# 创建表结构
wrangler d1 execute subdomain-manager --remote --file=./schema.sql

# 创建管理员账户
wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql

# 创建启用域名表
wrangler d1 execute subdomain-manager --remote --file=./add-enabled-domains-table.sql

# 创建设置表
wrangler d1 execute subdomain-manager --remote --file=./add-settings-table.sql
```

### 3. 配置环境变量

访问 [Cloudflare Dashboard](https://dash.cloudflare.com) → Workers & Pages → subdomain-manager-api → Settings → Variables

添加：
- `JWT_SECRET`: 生成一个强随机字符串（例如：使用 `openssl rand -base64 32`）

### 4. 测试部署

访问你的部署 URL：
- 前台：`https://subdomain-manager-web.pages.dev`
- 后台：`https://subdomain-manager-admin.pages.dev`

使用默认管理员账户登录：
- 邮箱：`admin@example.com`
- 密码：`admin123`

**⚠️ 登录后立即修改密码！**

## 🔄 更新部署

当代码有更新时：

```bash
# Windows
.\deploy.ps1

# Linux/Mac
./deploy.sh
```

或使用 pnpm 命令：

```bash
pnpm run deploy
```

## 🐛 常见问题

### 问题 1: wrangler 命令找不到

```bash
npm install -g wrangler
```

### 问题 2: 未登录 Cloudflare

```bash
wrangler login
```

### 问题 3: 数据库 ID 不匹配

检查 `apps/api/wrangler.toml` 中的 `database_id` 是否正确。

### 问题 4: API 无法访问

1. 检查 Workers 是否部署成功
2. 查看日志：`wrangler tail subdomain-manager-api`
3. 检查环境变量是否配置

### 问题 5: 前端无法连接 API

1. 确保 `.env.production` 文件中的 `VITE_API_URL` 正确
2. 重新构建前端：`cd apps/web && pnpm run build`
3. 重新部署：`pnpm run deploy`

## 📊 部署架构

```
┌─────────────────────────────────────────────────────────┐
│                    Cloudflare Network                    │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Frontend   │  │    Admin     │  │     API      │  │
│  │   (Pages)    │  │   (Pages)    │  │  (Workers)   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                  │                  │          │
│         └──────────────────┴──────────────────┘          │
│                            │                             │
│                    ┌───────▼────────┐                    │
│                    │   D1 Database  │                    │
│                    └────────────────┘                    │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## 🔐 安全建议

1. **修改默认密码**：首次登录后立即修改管理员密码
2. **强 JWT 密钥**：使用至少 32 字符的随机字符串
3. **定期备份**：定期备份 D1 数据库
4. **限制权限**：API Token 只授予必要的权限
5. **启用 WAF**：在 Cloudflare 中启用 Web Application Firewall

## 📈 监控

### 查看实时日志

```bash
# API 日志
wrangler tail subdomain-manager-api

# 前台日志
wrangler pages deployment tail --project-name=subdomain-manager-web

# 后台日志
wrangler pages deployment tail --project-name=subdomain-manager-admin
```

### 查看部署状态

```bash
# Workers 部署
wrangler deployments list --name subdomain-manager-api

# Pages 部署
wrangler pages deployment list --project-name=subdomain-manager-web
```

## 💰 成本

Cloudflare 免费套餐：
- Workers: 100,000 请求/天
- Pages: 无限请求
- D1: 5GB 存储，500 万行读取/天

对于中小型应用完全免费！

## 📞 获取帮助

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)
- [Cloudflare D1 文档](https://developers.cloudflare.com/d1/)
- [Wrangler CLI 文档](https://developers.cloudflare.com/workers/wrangler/)
