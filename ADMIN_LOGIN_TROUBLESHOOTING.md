# 后台登录问题排查

## 问题描述

前台可以正常注册和登录，但后台无法登录。

## 可能的原因

### 1. 使用了普通用户账户登录后台

**症状**: 登录时显示 "Access denied: Admin privileges required"

**原因**: 后台管理系统只允许 `role = 'admin'` 的用户登录，前台注册的用户默认 `role = 'user'`

**解决方案**: 使用管理员账户登录

### 2. 管理员账户不存在

**检查方法**:
```bash
cd apps/api
wrangler d1 execute subdomain-manager --local --command="SELECT * FROM users WHERE role='admin'"
```

**解决方案**: 重新创建管理员账户
```bash
cd apps/api
pnpm run db:admin
```

### 3. 密码错误

**检查**: 确保使用正确的密码 `admin123`

### 4. API 连接问题

**检查**: 确保 API 服务正在运行
```bash
# 检查 API 是否运行
curl http://127.0.0.1:8787/
```

## 测试步骤

### 步骤 1: 验证管理员账户存在

```bash
cd apps/api
wrangler d1 execute subdomain-manager --local --command="SELECT id, username, email, role FROM users WHERE role='admin'"
```

预期输出：
```
┌────┬──────────┬───────────────────┬───────┐
│ id │ username │ email             │ role  │
├────┼──────────┼───────────────────┼───────┤
│ 1  │ admin    │ admin@example.com │ admin │
└────┴──────────┴───────────────────┴───────┘
```

### 步骤 2: 测试 API 登录

打开 `test-admin-login.html` 文件，点击"测试登录"按钮。

预期结果：
- ✓ 登录成功
- 角色显示为 `admin`
- 显示 "✓ 是管理员账户"

### 步骤 3: 测试后台登录

1. 访问 http://localhost:3001/
2. 输入邮箱: `admin@example.com`
3. 输入密码: `admin123`
4. 点击登录

预期结果：
- 成功登录并跳转到 Dashboard

## 常见错误信息

### "Access denied: Admin privileges required"

**原因**: 使用了普通用户账户

**解决**: 使用管理员账户 `admin@example.com` / `admin123`

### "Invalid credentials"

**原因**: 邮箱或密码错误

**解决**: 
1. 确认邮箱是 `admin@example.com`
2. 确认密码是 `admin123`
3. 检查是否有多余的空格

### "Login failed"

**原因**: API 连接失败

**解决**:
1. 检查 API 服务是否运行
2. 检查浏览器控制台的网络请求
3. 确认 API 地址是 `http://127.0.0.1:8787`

## 创建新的管理员账户

如果需要创建额外的管理员账户：

### 方法 1: 使用 SQL 命令

```bash
cd apps/api

# 生成密码哈希（使用 bcrypt）
# 密码: yourpassword
# 哈希: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

wrangler d1 execute subdomain-manager --local --command="INSERT INTO users (username, email, password, role, created_at) VALUES ('admin2', 'admin2@example.com', '\$2a\$10\$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', datetime('now'))"
```

### 方法 2: 将现有用户提升为管理员

```bash
# 查看所有用户
wrangler d1 execute subdomain-manager --local --command="SELECT id, username, email, role FROM users"

# 将用户 ID 为 2 的用户提升为管理员
wrangler d1 execute subdomain-manager --local --command="UPDATE users SET role='admin' WHERE id=2"
```

## 验证修复

### 1. 检查数据库
```bash
wrangler d1 execute subdomain-manager --local --command="SELECT id, username, email, role FROM users WHERE email='admin@example.com'"
```

### 2. 测试 API 登录
使用 `test-admin-login.html` 测试

### 3. 测试后台登录
访问 http://localhost:3001/ 并登录

## 调试技巧

### 查看浏览器控制台

1. 打开后台登录页面 http://localhost:3001/
2. 按 F12 打开开发者工具
3. 切换到 Console 标签
4. 尝试登录
5. 查看是否有错误信息

### 查看网络请求

1. 在开发者工具中切换到 Network 标签
2. 尝试登录
3. 查看 `/api/auth/login` 请求
4. 检查请求和响应内容

### 查看 API 日志

查看 API 服务的终端输出，看是否有错误信息。

## 快速修复脚本

如果一切都不工作，运行以下命令重置：

```bash
# 1. 停止所有服务
# Ctrl+C 停止所有终端

# 2. 重新初始化数据库
cd apps/api
pnpm run db:init-local
pnpm run db:admin

# 3. 重启服务
cd ../..
pnpm run dev
```

## 联系支持

如果问题仍然存在，请提供：
1. 浏览器控制台的错误信息
2. API 终端的输出
3. 数据库查询结果
4. test-admin-login.html 的测试结果
