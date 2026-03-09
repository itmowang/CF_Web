# 部署演练 - 从零到上线

本文档提供了一个完整的部署演练，从安装工具到成功上线。

## 🎬 场景：首次部署

假设你是第一次部署这个项目，让我们一步步来。

---

## 第一阶段：准备环境（约 10 分钟）

### 1. 安装 Node.js

访问 https://nodejs.org/ 下载并安装 Node.js 18 或更高版本。

验证安装：
```bash
node -v
# 应该显示: v18.x.x 或更高
```

### 2. 安装 pnpm

```bash
npm install -g pnpm
```

验证安装：
```bash
pnpm -v
# 应该显示版本号
```

### 3. 安装 Wrangler

```bash
npm install -g wrangler
```

验证安装：
```bash
wrangler --version
# 应该显示版本号
```

### 4. 登录 Cloudflare

```bash
wrangler login
```

这会打开浏览器，让你登录 Cloudflare 账号并授权。

验证登录：
```bash
wrangler whoami
# 应该显示你的账号信息
```

---

## 第二阶段：准备项目（约 5 分钟）

### 1. 克隆或下载项目

如果你还没有项目代码，现在获取它。

### 2. 进入项目目录

```bash
cd subdomain-manager
```

### 3. 安装依赖

```bash
pnpm install
```

这会安装所有必要的依赖包，可能需要几分钟。

### 4. 检查配置

查看 `apps/api/wrangler.toml` 文件，确保 `database_id` 已配置：

```toml
[[ d1_databases ]]
binding = "DB"
database_name = "subdomain-manager"
database_id = "64390f2c-a439-42c0-a80c-5b9c3debfe60"
```

如果 `database_id` 不存在或为空，需要创建数据库：

```bash
cd apps/api
wrangler d1 create subdomain-manager
```

复制返回的 `database_id` 到 `wrangler.toml` 文件中。

---

## 第三阶段：部署前检查（约 2 分钟）

### 运行检查脚本

**Windows:**
```powershell
.\pre-deploy-check.ps1
```

**Linux/Mac:**
```bash
chmod +x pre-deploy-check.sh
./pre-deploy-check.sh
```

### 预期输出

```
🔍 开始部署前检查...

检查 Node.js... ✓ v18.19.0
检查 pnpm... ✓ v8.15.0
检查 wrangler... ✓ 3.22.1
检查 Cloudflare 登录... ✓ 已登录 (Your Account)
检查 wrangler.toml... ✓ 存在
  ✓ database_id 已配置: 64390f2c-a439-42c0-a80c-5b9c3debfe60
检查依赖安装... ✓ 已安装
检查本地数据库... ⚠ 未找到

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  发现 1 个警告，但可以继续部署。
```

如果有错误，按照提示解决后再继续。

---

## 第四阶段：执行部署（约 5-10 分钟）

### 运行部署脚本

**Windows:**
```powershell
.\deploy.ps1
```

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

### 部署过程

脚本会自动执行以下步骤：

1. **安装依赖** (如果还没安装)
   ```
   📦 安装依赖...
   ```

2. **构建项目**
   ```
   🔨 构建项目...
   ```
   这会构建前台、后台和 API。

3. **部署 API**
   ```
   🌐 部署 API 到 Cloudflare Workers...
   ```
   API 会被部署到 Cloudflare Workers。

4. **获取 API URL**
   ```
   API URL: https://subdomain-manager-api.your-subdomain.workers.dev
   ```
   记下这个 URL，后面会用到。

5. **部署前台**
   ```
   🌐 部署前台到 Cloudflare Pages...
   ```
   前台会被部署到 Cloudflare Pages。

6. **部署后台**
   ```
   🌐 部署后台到 Cloudflare Pages...
   ```
   后台会被部署到 Cloudflare Pages。

### 部署完成

```
🎉 部署完成！

📝 部署信息：
  API: https://subdomain-manager-api.your-subdomain.workers.dev
  前台: https://subdomain-manager-web.pages.dev
  后台: https://subdomain-manager-admin.pages.dev

⚠️  重要提示：
1. 请在 Cloudflare Workers 设置中配置环境变量
2. 如果这是首次部署，请初始化数据库
3. 管理员账户：admin@example.com / admin123
```

---

## 第五阶段：初始化数据库（约 3 分钟）

### 1. 进入 API 目录

```bash
cd apps/api
```

### 2. 创建表结构

```bash
wrangler d1 execute subdomain-manager --remote --file=./schema.sql
```

预期输出：
```
🌀 Executing on remote database subdomain-manager (64390f2c-a439-42c0-a80c-5b9c3debfe60):
🌀 To execute on your local development database, pass the --local flag to 'wrangler d1 execute'
🚣 Executed 5 commands in 0.234ms
```

### 3. 创建管理员账户

```bash
wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql
```

### 4. 创建启用域名表

```bash
wrangler d1 execute subdomain-manager --remote --file=./add-enabled-domains-table.sql
```

### 5. 创建设置表

```bash
wrangler d1 execute subdomain-manager --remote --file=./add-settings-table.sql
```

### 6. 验证数据库

```bash
wrangler d1 execute subdomain-manager --remote --command="SELECT * FROM users;"
```

应该能看到管理员账户。

---

## 第六阶段：配置环境变量（约 2 分钟）

### 1. 访问 Cloudflare Dashboard

打开浏览器，访问：https://dash.cloudflare.com

### 2. 进入 Workers 设置

1. 点击左侧菜单的 "Workers & Pages"
2. 找到并点击 "subdomain-manager-api"
3. 点击 "Settings" 标签
4. 点击 "Variables"

### 3. 添加 JWT_SECRET

1. 点击 "Add variable"
2. 名称：`JWT_SECRET`
3. 值：生成一个强随机字符串

生成方法：

**Linux/Mac:**
```bash
openssl rand -base64 32
```

**Windows (PowerShell):**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

4. 点击 "Encrypt" (可选，推荐)
5. 点击 "Save"

### 4. 重新部署 API（使环境变量生效）

```bash
cd apps/api
wrangler deploy
```

---

## 第七阶段：测试部署（约 5 分钟）

### 1. 测试后台管理

1. 访问：`https://subdomain-manager-admin.pages.dev`
2. 使用管理员账户登录：
   - 邮箱：`admin@example.com`
   - 密码：`admin123`
3. 登录成功后，立即修改密码：
   - 点击右上角的用户菜单
   - 选择 "账户设置"
   - 修改密码

### 2. 测试前台

1. 访问：`https://subdomain-manager-web.pages.dev`
2. 注册一个新用户
3. 登录并测试申请域名功能

### 3. 测试 API

使用 curl 或浏览器测试：

```bash
curl https://subdomain-manager-api.your-subdomain.workers.dev/api/health
```

应该返回健康检查信息。

### 4. 运行部署检查

```bash
cd ../..  # 回到项目根目录
chmod +x check-deployment.sh
./check-deployment.sh
```

这会显示所有服务的部署状态。

---

## 第八阶段：配置 Cloudflare API（可选，约 5 分钟）

如果你想使用 DNS 管理功能：

### 1. 创建 API Token

1. 访问：https://dash.cloudflare.com/profile/api-tokens
2. 点击 "Create Token"
3. 选择 "Edit zone DNS" 模板
4. 配置权限：
   - Zone - DNS - Edit
   - Zone - Zone - Read
5. 选择要管理的域名
6. 点击 "Continue to summary"
7. 点击 "Create Token"
8. 复制生成的 Token

### 2. 在后台配置 Token

1. 登录后台管理
2. 进入 "Cloudflare 设置"
3. 粘贴 API Token
4. 点击 "保存并验证"
5. 如果验证成功，会显示你的域名列表

### 3. 启用域名

1. 在域名列表中，找到你想启用的域名
2. 点击 "Enable for Subdomains" 开关
3. 该域名现在可以在前台申请子域名时选择

---

## 🎉 部署完成！

恭喜！你已经成功部署了整个系统。

### 现在你可以：

✅ 访问前台和后台  
✅ 管理用户和域名  
✅ 审核域名申请  
✅ 配置 DNS 记录  
✅ 集成 Cloudflare API  

### 下一步：

1. **自定义域名**（可选）
   - 为前台、后台和 API 配置自定义域名
   - 在 Cloudflare Pages/Workers 设置中添加

2. **启用安全功能**（推荐）
   - 在 Cloudflare 中启用 WAF
   - 配置 Rate Limiting
   - 启用 Bot Management

3. **设置监控**（推荐）
   - 配置 Cloudflare Analytics
   - 设置告警通知
   - 定期查看日志

4. **定期备份**（重要）
   - 每天备份数据库
   - 保存配置文件
   - 测试恢复流程

---

## 📊 时间总结

| 阶段 | 时间 | 说明 |
|------|------|------|
| 准备环境 | 10 分钟 | 安装工具和登录 |
| 准备项目 | 5 分钟 | 安装依赖和配置 |
| 部署前检查 | 2 分钟 | 验证环境 |
| 执行部署 | 5-10 分钟 | 自动部署 |
| 初始化数据库 | 3 分钟 | 创建表和数据 |
| 配置环境变量 | 2 分钟 | 设置密钥 |
| 测试部署 | 5 分钟 | 验证功能 |
| 配置 API (可选) | 5 分钟 | DNS 管理 |
| **总计** | **30-40 分钟** | 完整部署 |

---

## 🆘 遇到问题？

### 常见问题快速解决

1. **wrangler 命令找不到**
   ```bash
   npm install -g wrangler
   ```

2. **未登录 Cloudflare**
   ```bash
   wrangler login
   ```

3. **数据库 ID 不匹配**
   - 检查 `apps/api/wrangler.toml`
   - 确保 `database_id` 正确

4. **API 无法访问**
   ```bash
   wrangler tail subdomain-manager-api
   ```

5. **前端无法连接 API**
   - 检查 `.env.production`
   - 确保 `VITE_API_URL` 正确

### 获取帮助

- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md)
- 查看 [QUICK_DEPLOY.md](./QUICK_DEPLOY.md)
- 访问 [Cloudflare 文档](https://developers.cloudflare.com/)

---

## ✅ 检查清单

部署完成后，确保以下所有项目都已完成：

- [ ] 所有工具已安装（Node.js, pnpm, wrangler）
- [ ] 已登录 Cloudflare
- [ ] 项目依赖已安装
- [ ] API 已成功部署
- [ ] 前台已成功部署
- [ ] 后台已成功部署
- [ ] 数据库已初始化
- [ ] 管理员账户可以登录
- [ ] 已修改默认密码
- [ ] JWT_SECRET 已配置
- [ ] 所有功能测试通过
- [ ] (可选) Cloudflare API Token 已配置
- [ ] (可选) 自定义域名已配置

---

祝你使用愉快！🚀
