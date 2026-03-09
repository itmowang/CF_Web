# 部署总结

## 📦 已创建的部署文件

### 部署脚本
- ✅ `deploy.sh` - Linux/Mac 自动部署脚本
- ✅ `deploy.ps1` - Windows PowerShell 自动部署脚本
- ✅ `pre-deploy-check.sh` - Linux/Mac 部署前检查脚本
- ✅ `pre-deploy-check.ps1` - Windows 部署前检查脚本
- ✅ `check-deployment.sh` - 部署状态检查脚本

### 文档
- ✅ `README.md` - 项目主文档
- ✅ `QUICK_DEPLOY.md` - 快速部署指南
- ✅ `DEPLOYMENT.md` - 详细部署文档
- ✅ `DEPLOYMENT_SUMMARY.md` - 本文档

### 配置更新
- ✅ `package.json` - 添加了部署相关脚本
- ✅ `apps/web/package.json` - 添加了部署脚本
- ✅ `apps/admin/package.json` - 添加了部署脚本
- ✅ `.gitignore` - 更新了忽略规则

## 🚀 部署步骤

### 第一步：部署前检查

**Windows:**
```powershell
.\pre-deploy-check.ps1
```

**Linux/Mac:**
```bash
chmod +x pre-deploy-check.sh
./pre-deploy-check.sh
```

这个脚本会检查：
- ✅ Node.js 是否安装
- ✅ pnpm 是否安装
- ✅ wrangler 是否安装
- ✅ Cloudflare 登录状态
- ✅ wrangler.toml 配置
- ✅ 依赖安装状态
- ✅ 本地数据库状态

### 第二步：执行部署

**Windows:**
```powershell
.\deploy.ps1
```

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

部署脚本会自动：
1. 安装所有依赖
2. 构建所有项目
3. 部署 API 到 Cloudflare Workers
4. 部署前台到 Cloudflare Pages
5. 部署后台到 Cloudflare Pages
6. 自动配置 API URL

### 第三步：初始化生产数据库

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

### 第四步：配置环境变量

1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 进入 Workers & Pages
3. 选择 `subdomain-manager-api`
4. 进入 Settings > Variables
5. 添加环境变量：
   - `JWT_SECRET`: 强随机字符串（必需）
   - `CF_API_TOKEN`: Cloudflare API Token（可选）

生成 JWT_SECRET 的方法：
```bash
# Linux/Mac
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### 第五步：检查部署状态

```bash
chmod +x check-deployment.sh
./check-deployment.sh
```

这个脚本会显示：
- API 部署历史
- 前台部署历史
- 后台部署历史
- 数据库表状态
- 管理员账户状态
- 访问地址

### 第六步：测试访问

1. **访问后台管理**
   - URL: `https://subdomain-manager-admin.pages.dev`
   - 邮箱: `admin@example.com`
   - 密码: `admin123`
   - ⚠️ 登录后立即修改密码！

2. **访问前台**
   - URL: `https://subdomain-manager-web.pages.dev`
   - 注册新用户或使用管理员账户登录

3. **测试 API**
   - URL: `https://subdomain-manager-api.your-subdomain.workers.dev`
   - 测试端点: `/api/health` 或 `/api/auth/login`

## 📊 部署架构

```
┌─────────────────────────────────────────────────────────┐
│                  Cloudflare Global Network               │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │   Frontend       │  │   Admin Panel    │            │
│  │   (Pages)        │  │   (Pages)        │            │
│  │                  │  │                  │            │
│  │ subdomain-       │  │ subdomain-       │            │
│  │ manager-web      │  │ manager-admin    │            │
│  └────────┬─────────┘  └────────┬─────────┘            │
│           │                     │                       │
│           └──────────┬──────────┘                       │
│                      │                                  │
│           ┌──────────▼──────────┐                       │
│           │   API (Workers)     │                       │
│           │                     │                       │
│           │ subdomain-          │                       │
│           │ manager-api         │                       │
│           └──────────┬──────────┘                       │
│                      │                                  │
│           ┌──────────▼──────────┐                       │
│           │   D1 Database       │                       │
│           │                     │                       │
│           │ subdomain-manager   │                       │
│           └─────────────────────┘                       │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## 🔧 可用的命令

### 开发命令
```bash
pnpm run dev              # 启动所有服务
pnpm run dev:web          # 仅启动前台
pnpm run dev:admin        # 仅启动后台
pnpm run dev:api          # 仅启动 API
```

### 构建命令
```bash
pnpm run build            # 构建所有项目
pnpm run build:web        # 仅构建前台
pnpm run build:admin      # 仅构建后台
pnpm run build:api        # 仅构建 API
```

### 部署命令
```bash
pnpm run deploy           # 部署所有项目
pnpm run deploy:web       # 仅部署前台
pnpm run deploy:admin     # 仅部署后台
pnpm run deploy:api       # 仅部署 API
```

### 数据库命令
```bash
cd apps/api

# 本地数据库
wrangler d1 execute subdomain-manager --local --file=./schema.sql
wrangler d1 execute subdomain-manager --local --command="SELECT * FROM users;"

# 生产数据库
wrangler d1 execute subdomain-manager --remote --file=./schema.sql
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM users;"

# 备份数据库
wrangler d1 export subdomain-manager --remote --output=backup.sql

# 恢复数据库
wrangler d1 execute subdomain-manager --remote --file=backup.sql
```

### 日志查看
```bash
# API 日志
wrangler tail subdomain-manager-api

# 前台日志
wrangler pages deployment tail --project-name=subdomain-manager-web

# 后台日志
wrangler pages deployment tail --project-name=subdomain-manager-admin
```

## 🎯 部署清单

### 部署前
- [ ] 安装 Node.js 18+
- [ ] 安装 pnpm
- [ ] 安装 wrangler
- [ ] 登录 Cloudflare
- [ ] 检查 wrangler.toml 配置
- [ ] 运行 `pre-deploy-check.sh/ps1`

### 部署中
- [ ] 运行 `deploy.sh/ps1`
- [ ] 记录 API URL
- [ ] 等待部署完成

### 部署后
- [ ] 初始化生产数据库
- [ ] 配置环境变量（JWT_SECRET）
- [ ] 测试管理员登录
- [ ] 修改默认密码
- [ ] 配置 Cloudflare API Token（可选）
- [ ] 运行 `check-deployment.sh`
- [ ] 测试所有功能

### 可选配置
- [ ] 配置自定义域名
- [ ] 启用 Cloudflare WAF
- [ ] 配置访问策略
- [ ] 设置监控告警
- [ ] 配置备份计划

## 🔒 安全建议

1. **立即修改默认密码**
   - 首次登录后立即修改管理员密码
   - 使用强密码（至少 12 字符，包含大小写字母、数字、特殊字符）

2. **保护 JWT 密钥**
   - 使用强随机字符串作为 JWT_SECRET
   - 不要在代码中硬编码
   - 定期轮换密钥

3. **限制 API Token 权限**
   - 只授予必要的权限
   - 使用 Zone-specific token
   - 定期审查和轮换

4. **启用 Cloudflare 安全功能**
   - WAF (Web Application Firewall)
   - DDoS 防护
   - Rate Limiting
   - Bot Management

5. **定期备份**
   - 每天备份数据库
   - 保存多个版本
   - 测试恢复流程

6. **监控和日志**
   - 定期查看访问日志
   - 设置异常告警
   - 监控资源使用

## 💰 成本估算

### Cloudflare 免费套餐
- **Workers**: 100,000 请求/天
- **Pages**: 无限请求，500 次构建/月
- **D1**: 5GB 存储，500 万行读取/天，100 万行写入/天

### 预估使用量（中小型应用）
- **日均请求**: ~10,000 次
- **数据库大小**: ~100MB
- **日均读取**: ~50,000 行
- **日均写入**: ~5,000 行

**结论**: 免费套餐完全够用！

### 升级到付费套餐的情况
- 日均请求超过 100,000 次
- 需要更多构建次数
- 需要更大的数据库存储
- 需要更高的读写限制

## 📈 性能优化

1. **启用缓存**
   - 静态资源使用 CDN 缓存
   - API 响应使用适当的缓存策略

2. **优化数据库查询**
   - 添加必要的索引
   - 避免 N+1 查询
   - 使用分页

3. **压缩资源**
   - 启用 Gzip/Brotli 压缩
   - 优化图片大小
   - 代码分割和懒加载

4. **监控性能**
   - 使用 Cloudflare Analytics
   - 监控响应时间
   - 追踪错误率

## 🆘 故障排查

### 问题 1: 部署失败
```bash
# 检查登录状态
wrangler whoami

# 检查配置
cat apps/api/wrangler.toml

# 查看详细错误
wrangler deploy --verbose
```

### 问题 2: API 无法访问
```bash
# 查看日志
wrangler tail subdomain-manager-api

# 检查部署状态
wrangler deployments list --name subdomain-manager-api

# 测试 API
curl https://your-api-url.workers.dev/api/health
```

### 问题 3: 数据库错误
```bash
# 检查表结构
wrangler d1 execute subdomain-manager --remote --command="SELECT name FROM sqlite_master WHERE type='table';"

# 检查数据
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM users LIMIT 5;"

# 重新初始化
wrangler d1 execute subdomain-manager --remote --file=./schema.sql
```

### 问题 4: 前端无法连接 API
1. 检查 `.env.production` 中的 `VITE_API_URL`
2. 确保 API URL 使用 HTTPS
3. 检查浏览器控制台的网络请求
4. 验证 CORS 配置

## 📞 获取帮助

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)
- [Cloudflare D1 文档](https://developers.cloudflare.com/d1/)
- [Wrangler CLI 文档](https://developers.cloudflare.com/workers/wrangler/)
- [Hono 框架文档](https://hono.dev/)

## ✅ 部署完成

恭喜！你已经成功部署了 Subdomain Manager 系统。

现在你可以：
- ✅ 访问前台和后台
- ✅ 管理用户和域名
- ✅ 配置 DNS 记录
- ✅ 集成 Cloudflare API

享受你的新系统吧！🎉
