# 数据库配置完成 ✅

## 当前配置

系统现在使用 **Cloudflare D1 正式数据库**，不再使用 Mock 数据。

### 数据库信息

- **数据库名称**: subdomain-manager
- **数据库 ID**: 64390f2c-a439-42c0-a80c-5b9c3debfe60
- **区域**: APAC
- **状态**: ✅ 已初始化

### 默认管理员账户

- **邮箱**: admin@example.com
- **密码**: admin123
- **角色**: admin

## 数据库表结构

### users 表
- id (主键)
- username (唯一)
- email (唯一)
- password (bcrypt 加密)
- role (user/admin)
- created_at

### domains 表
- id (主键)
- user_id (外键)
- domain (唯一)
- status (pending/approved/rejected)
- zone_id
- created_at

### dns_records 表
- id (主键)
- domain_id (外键)
- type (A/AAAA/CNAME/TXT)
- name
- content
- ttl
- cf_record_id
- created_at

## 可用命令

```bash
# 开发模式（使用本地 D1 数据库）
pnpm run dev:api

# 初始化本地数据库
pnpm --filter @subdomain-manager/api db:init-local

# 初始化远程数据库
pnpm --filter @subdomain-manager/api db:init-remote

# 创建管理员账户（本地）
pnpm --filter @subdomain-manager/api db:admin

# 部署到生产环境
pnpm --filter @subdomain-manager/api deploy
```

## 数据持久化

### 本地开发
- 数据存储在 `.wrangler/state/v3/d1` 目录
- 重启服务后数据保留
- 可以随时重新初始化

### 生产环境
- 数据存储在 Cloudflare D1 云端
- 完全持久化
- 自动备份

## 数据库操作

### 查询数据
```bash
# 本地数据库
wrangler d1 execute subdomain-manager --local --command="SELECT * FROM users"

# 远程数据库
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM users"
```

### 执行 SQL 文件
```bash
# 本地
wrangler d1 execute subdomain-manager --local --file=./your-file.sql

# 远程
wrangler d1 execute subdomain-manager --remote --file=./your-file.sql
```

## 迁移说明

从 Mock 数据库迁移到 D1：

1. ✅ 创建 D1 数据库
2. ✅ 更新 wrangler.toml 配置
3. ✅ 初始化数据库表结构
4. ✅ 创建默认管理员账户
5. ✅ 重启 API 服务

## 注意事项

1. **本地开发**: 使用本地 D1 数据库，数据在 `.wrangler` 目录
2. **生产部署**: 使用远程 D1 数据库，需要先初始化远程数据库
3. **数据同步**: 本地和远程数据库是独立的，不会自动同步
4. **备份**: 建议定期导出重要数据

## 下一步

### 部署到生产环境

1. 确保远程数据库已初始化：
```bash
cd apps/api
pnpm run db:init-remote
```

2. 部署 API：
```bash
pnpm run deploy
```

3. 配置环境变量：
- 在 Cloudflare Dashboard 设置 JWT_SECRET
- 配置 CF_API_TOKEN（如需 Cloudflare DNS 集成）

### 添加更多管理员

创建 SQL 文件并执行：
```sql
INSERT INTO users (username, email, password, role, created_at) 
VALUES ('newadmin', 'newadmin@example.com', 'hashed_password', 'admin', datetime('now'));
```

## 故障排除

### 数据库连接失败
- 检查 wrangler.toml 中的 database_id
- 确保已登录 Cloudflare: `wrangler login`

### 管理员无法登录
- 确保已执行 init-admin.sql
- 检查密码哈希是否正确

### 数据丢失
- 本地开发数据在 `.wrangler` 目录
- 不要删除此目录
- 可以重新运行初始化脚本

## 当前状态

✅ D1 数据库已创建并配置
✅ 数据表结构已初始化
✅ 默认管理员账户已创建
✅ API 服务已连接到 D1 数据库
✅ 本地开发环境就绪

**系统现在使用真实的持久化数据库！**
