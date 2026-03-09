# 🔐 如何登录后台管理系统

## 管理员账户信息

### 默认管理员账户
- **邮箱**: `admin@example.com`
- **密码**: `admin123`
- **角色**: admin

## 登录步骤

### 1. 访问后台登录页面
打开浏览器访问: http://localhost:3001/

### 2. 输入管理员凭据
- 在"邮箱"字段输入: `admin@example.com`
- 在"密码"字段输入: `admin123`

### 3. 点击登录按钮
点击"登录"按钮，系统会验证你的凭据

### 4. 成功登录
如果凭据正确，你将被重定向到管理员 Dashboard

## 重要说明

### ⚠️ 普通用户无法登录后台

前台注册的用户默认角色是 `user`，无法登录后台管理系统。

**错误信息**: "Access denied: Admin privileges required"

**解决方案**: 使用管理员账户登录

### ✅ 如何区分账户类型

| 账户类型 | 注册方式 | 角色 | 可访问 |
|---------|---------|------|--------|
| 普通用户 | 前台注册 | user | 前台系统 (http://localhost:5173/) |
| 管理员 | 数据库创建 | admin | 后台系统 (http://localhost:3001/) |

## 测试登录

### 方法 1: 直接登录
1. 访问 http://localhost:3001/
2. 输入 `admin@example.com` / `admin123`
3. 点击登录

### 方法 2: 使用测试页面
1. 打开项目根目录的 `test-admin-login.html`
2. 点击"测试登录"按钮
3. 查看结果

## 常见问题

### Q: 我用前台注册的账户无法登录后台？
**A**: 这是正常的。前台注册的账户是普通用户（role=user），只能访问前台系统。后台需要管理员账户（role=admin）。

### Q: 忘记管理员密码怎么办？
**A**: 运行以下命令重置：
```bash
cd apps/api
pnpm run db:admin
```

### Q: 如何创建更多管理员账户？
**A**: 使用以下命令：
```bash
cd apps/api
wrangler d1 execute subdomain-manager --local --command="INSERT INTO users (username, email, password, role, created_at) VALUES ('newadmin', 'newadmin@example.com', '\$2a\$10\$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', datetime('now'))"
```
密码将是 `admin123`

### Q: 如何将现有用户提升为管理员？
**A**: 
1. 查看用户 ID:
```bash
wrangler d1 execute subdomain-manager --local --command="SELECT id, username, email, role FROM users"
```

2. 更新用户角色（假设 ID 是 2）:
```bash
wrangler d1 execute subdomain-manager --local --command="UPDATE users SET role='admin' WHERE id=2"
```

## 验证管理员账户

运行以下命令查看所有管理员账户：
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

## 登录后可以做什么

成功登录后台后，你可以：

1. **查看 Dashboard**
   - 查看用户统计
   - 查看域名统计
   - 查看待审核数量

2. **审核域名申请**
   - 查看所有待审核的域名申请
   - 批准或拒绝申请

3. **管理用户**
   - 查看所有注册用户
   - 代理登录用户账户

4. **Cloudflare 设置**
   - 查看 Zone 列表
   - 配置 DNS 设置

## 安全建议

1. **修改默认密码**
   - 生产环境请立即修改默认管理员密码

2. **限制管理员数量**
   - 只给需要的人员管理员权限

3. **定期审查**
   - 定期检查管理员账户列表

4. **使用强密码**
   - 管理员密码应该更复杂

## 快速参考

```bash
# 查看所有管理员
wrangler d1 execute subdomain-manager --local --command="SELECT * FROM users WHERE role='admin'"

# 重置管理员密码
cd apps/api
pnpm run db:admin

# 提升用户为管理员
wrangler d1 execute subdomain-manager --local --command="UPDATE users SET role='admin' WHERE email='user@example.com'"
```

---

**记住**: 
- 前台地址: http://localhost:5173/ (普通用户)
- 后台地址: http://localhost:3001/ (管理员)
- 管理员账户: admin@example.com / admin123
