# 🚀 部署快速参考

## 一键部署

### Windows
```powershell
.\deploy.ps1
```

### Linux/Mac
```bash
./deploy.sh
```

---

## 部署前检查

### Windows
```powershell
.\pre-deploy-check.ps1
```

### Linux/Mac
```bash
./pre-deploy-check.sh
```

---

## 初始化数据库

```bash
cd apps/api
wrangler d1 execute subdomain-manager --remote --file=./schema.sql
wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql
wrangler d1 execute subdomain-manager --remote --file=./add-enabled-domains-table.sql
wrangler d1 execute subdomain-manager --remote --file=./add-settings-table.sql
```

---

## 配置环境变量

1. 访问 https://dash.cloudflare.com
2. Workers & Pages → subdomain-manager-api → Settings → Variables
3. 添加 `JWT_SECRET`（生成方法见下）

### 生成 JWT_SECRET

**Linux/Mac:**
```bash
openssl rand -base64 32
```

**Windows:**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

---

## 默认账户

```
邮箱: admin@example.com
密码: admin123
```

⚠️ 登录后立即修改密码！

---

## 访问地址

- **API**: https://subdomain-manager-api.your-subdomain.workers.dev
- **前台**: https://subdomain-manager-web.pages.dev
- **后台**: https://subdomain-manager-admin.pages.dev

---

## 常用命令

### 开发
```bash
pnpm run dev              # 启动所有服务
pnpm run dev:web          # 前台
pnpm run dev:admin        # 后台
pnpm run dev:api          # API
```

### 部署
```bash
pnpm run deploy           # 部署所有
pnpm run deploy:web       # 前台
pnpm run deploy:admin     # 后台
pnpm run deploy:api       # API
```

### 日志
```bash
wrangler tail subdomain-manager-api
wrangler pages deployment tail --project-name=subdomain-manager-web
```

### 数据库
```bash
# 查看表
wrangler d1 execute subdomain-manager --remote --command="SELECT name FROM sqlite_master WHERE type='table';"

# 查看用户
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM users;"

# 备份
wrangler d1 export subdomain-manager --remote --output=backup.sql
```

---

## 故障排查

### API 无法访问
```bash
wrangler tail subdomain-manager-api
wrangler deployments list --name subdomain-manager-api
```

### 前端无法连接 API
1. 检查 `.env.production` 中的 `VITE_API_URL`
2. 重新构建：`cd apps/web && pnpm run build`
3. 重新部署：`pnpm run deploy:web`

### 数据库错误
```bash
# 检查表
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM sqlite_master;"

# 重新初始化
wrangler d1 execute subdomain-manager --remote --file=./schema.sql
```

---

## 文档链接

- [README.md](./README.md) - 项目概述
- [QUICK_DEPLOY.md](./QUICK_DEPLOY.md) - 快速部署指南
- [DEPLOYMENT.md](./DEPLOYMENT.md) - 详细部署文档
- [DEPLOYMENT_WALKTHROUGH.md](./DEPLOYMENT_WALKTHROUGH.md) - 部署演练
- [DEPLOYMENT_SUMMARY.md](./DEPLOYMENT_SUMMARY.md) - 部署总结

---

## 获取帮助

- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Cloudflare Pages: https://developers.cloudflare.com/pages/
- Cloudflare D1: https://developers.cloudflare.com/d1/

---

**提示**: 将此文件保存为书签，方便快速查阅！
