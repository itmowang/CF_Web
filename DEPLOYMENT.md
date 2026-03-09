# 部署指南

## 前置要求

1. **Cloudflare 账号** - 需要有 Cloudflare 账号并已登录
2. **Node.js 18+** - 确保已安装 Node.js 18 或更高版本
3. **pnpm** - 包管理器
4. **Wrangler CLI** - Cloudflare 命令行工具

## 快速部署

### 方法一：使用自动部署脚本（推荐）

#### Windows (PowerShell)
```powershell
.\deploy.ps1
```

#### Linux/Mac (Bash)
```bash
chmod +x deploy.sh
./deploy.sh
```

脚本会自动完成以下操作：
- ✅ 检查环境和依赖
- ✅ 构建所有项目
- ✅ 部署 API 到 Cloudflare Workers
- ✅ 部署前台到 Cloudflare Pages
- ✅ 部署后台到 Cloudflare Pages
- ✅ 自动配置 API URL

### 方法二：手动部署

#### 1. 安装依赖

```bash
pnpm install
```

#### 2. 登录 Cloudflare

```bash
wrangler login
```

#### 3. 构建项目

```bash
pnpm run build
```

#### 4. 部署 API (Cloudflare Workers)

```bash
cd apps/api
wrangler deploy
cd ../..
```

记录下 API 的 URL，格式类似：`https://subdomain-manager-api.your-subdomain.workers.dev`

#### 5. 部署前台 (Cloudflare Pages)

```bash
cd apps/web

# 创建生产环境配置
echo "VITE_API_URL=你的API_URL" > .env.production

# 重新构建
pnpm run build

# 部署
wrangler pages deploy dist --project-name=subdomain-manager-web

cd ../..
```

#### 6. 部署后台 (Cloudflare Pages)

```bash
cd apps/admin

# 创建生产环境配置
echo "VITE_API_URL=你的API_URL" > .env.production

# 重新构建
pnpm run build

# 部署
wrangler pages deploy dist --project-name=subdomain-manager-admin

cd ../..
```

## 首次部署后的配置

### 1. 配置环境变量

在 Cloudflare Workers 控制台中配置以下环境变量：

**必需：**
- `JWT_SECRET`: 你的 JWT 密钥（建议使用强随机字符串）

**可选：**
- `CF_API_TOKEN`: Cloudflare API Token（用于 DNS 管理功能）

配置方法：
1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 进入 Workers & Pages
3. 选择 `subdomain-manager-api`
4. 进入 Settings > Variables
5. 添加环境变量

### 2. 初始化生产数据库

```bash
cd apps/api

# 创建数据库表结构
wrangler d1 execute subdomain-manager --remote --file=./schema.sql

# 创建管理员账户
wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql

# 创建启用域名表
wrangler d1 execute subdomain-manager --remote --file=./add-enabled-domains-table.sql

# 创建设置表
wrangler d1 execute subdomain-manager --remote --file=./add-settings-table.sql
```

### 3. 默认管理员账户

```
邮箱: admin@example.com
密码: admin123
```

**⚠️ 重要：首次登录后请立即修改密码！**

### 4. 配置 Cloudflare API Token（可选）

如果需要使用 DNS 管理功能：

1. 访问 [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens)
2. 创建新的 API Token
3. 选择 "Edit zone DNS" 模板
4. 选择需要管理的域名
5. 复制生成的 Token
6. 在后台管理界面的 "Cloudflare 设置" 中保存 Token

## 更新部署

当代码有更新时，重新运行部署脚本即可：

```bash
# Windows
.\deploy.ps1

# Linux/Mac
./deploy.sh
```

或手动执行：

```bash
# 构建
pnpm run build

# 部署 API
cd apps/api && wrangler deploy && cd ../..

# 部署前台
cd apps/web && wrangler pages deploy dist --project-name=subdomain-manager-web && cd ../..

# 部署后台
cd apps/admin && wrangler pages deploy dist --project-name=subdomain-manager-admin && cd ../..
```

## 自定义域名

### 为 Pages 项目配置自定义域名

1. 访问 Cloudflare Dashboard
2. 进入 Workers & Pages
3. 选择对应的项目（web 或 admin）
4. 进入 Custom domains
5. 添加你的自定义域名

### 为 Workers 配置自定义域名

1. 访问 Cloudflare Dashboard
2. 进入 Workers & Pages
3. 选择 `subdomain-manager-api`
4. 进入 Triggers > Custom Domains
5. 添加你的自定义域名

## 本地开发

```bash
# 启动所有服务
pnpm run dev

# 或单独启动
pnpm run dev:web    # 前台: http://localhost:5173
pnpm run dev:admin  # 后台: http://localhost:3001
pnpm run dev:api    # API: http://localhost:8787
```

## 数据库管理

### 查看数据库内容

```bash
cd apps/api

# 查看所有表
wrangler d1 execute subdomain-manager --remote --command="SELECT name FROM sqlite_master WHERE type='table';"

# 查看用户
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM users;"

# 查看域名
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM domains;"
```

### 备份数据库

```bash
cd apps/api
wrangler d1 export subdomain-manager --remote --output=backup.sql
```

### 恢复数据库

```bash
cd apps/api
wrangler d1 execute subdomain-manager --remote --file=backup.sql
```

## 故障排查

### 1. API 无法访问

- 检查 Workers 是否部署成功
- 检查环境变量是否配置正确
- 查看 Workers 日志：`wrangler tail subdomain-manager-api`

### 2. 前端无法连接 API

- 检查 `.env.production` 中的 `VITE_API_URL` 是否正确
- 确保 API URL 使用 HTTPS
- 检查浏览器控制台的网络请求

### 3. 数据库错误

- 确保数据库已正确初始化
- 检查 `wrangler.toml` 中的 `database_id` 是否正确
- 查看数据库内容：`wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM sqlite_master;"`

### 4. 登录失败

- 确保管理员账户已创建
- 检查 JWT_SECRET 环境变量
- 尝试重新初始化管理员账户

## 监控和日志

### 查看实时日志

```bash
# API 日志
wrangler tail subdomain-manager-api

# Pages 日志
wrangler pages deployment tail --project-name=subdomain-manager-web
```

### 查看部署历史

```bash
# Workers 部署历史
wrangler deployments list --name subdomain-manager-api

# Pages 部署历史
wrangler pages deployment list --project-name=subdomain-manager-web
```

## 成本估算

Cloudflare 免费套餐包含：
- **Workers**: 100,000 请求/天
- **Pages**: 无限请求
- **D1**: 5GB 存储，500 万行读取/天

对于中小型应用，免费套餐通常足够使用。

## 安全建议

1. ✅ 修改默认管理员密码
2. ✅ 使用强随机字符串作为 JWT_SECRET
3. ✅ 定期备份数据库
4. ✅ 启用 Cloudflare 的安全功能（WAF、DDoS 防护等）
5. ✅ 限制 API Token 权限范围
6. ✅ 定期更新依赖包

## 支持

如有问题，请查看：
- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)
- [Cloudflare D1 文档](https://developers.cloudflare.com/d1/)
