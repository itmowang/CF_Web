# ✅ 管理员密码已修复

## 问题原因

之前使用的密码哈希不正确，导致密码验证失败。

## 已完成的修复

1. ✅ 重新生成了正确的 bcrypt 密码哈希
2. ✅ 更新了数据库中的管理员密码
3. ✅ 验证了密码可以正确验证
4. ✅ 更新了 init-admin.sql 文件

## 现在可以使用的凭据

### 管理员账户
- **邮箱**: `admin@example.com`
- **密码**: `admin123`
- **角色**: admin

## 登录步骤

### 前台登录（普通用户）
1. 访问: http://localhost:5173/
2. 使用前台注册的账户登录

### 后台登录（管理员）
1. 访问: http://localhost:3001/
2. 输入邮箱: `admin@example.com`
3. 输入密码: `admin123`
4. 点击登录

## 验证修复

### 方法 1: 使用测试页面
打开 `test-admin-login.html` 并点击"测试登录"按钮

### 方法 2: 直接登录
访问 http://localhost:3001/ 并使用管理员凭据登录

### 方法 3: 使用 API 测试
```bash
curl -X POST http://127.0.0.1:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

预期响应：
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

## 技术细节

### 旧密码哈希（不正确）
```
$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
```

### 新密码哈希（正确）
```
$2a$10$65PiBX4hz0beuOwRg5MMI.H6H5RvDAs1v1Z1wNrSalfqWNJ7be6Vq
```

### 验证方法
```javascript
const bcrypt = require('bcryptjs');
const isValid = await bcrypt.compare('admin123', hash);
// isValid: true ✓
```

## 如果仍然无法登录

### 1. 检查 API 服务是否运行
```bash
curl http://127.0.0.1:8787/
```

### 2. 检查数据库中的管理员账户
```bash
cd apps/api
wrangler d1 execute subdomain-manager --local --command="SELECT id, username, email, role FROM users WHERE email='admin@example.com'"
```

### 3. 重新设置密码
```bash
cd apps/api
wrangler d1 execute subdomain-manager --local --command="UPDATE users SET password='\$2a\$10\$65PiBX4hz0beuOwRg5MMI.H6H5RvDAs1v1Z1wNrSalfqWNJ7be6Vq' WHERE email='admin@example.com'"
```

### 4. 查看浏览器控制台
- 打开 http://localhost:3001/
- 按 F12 打开开发者工具
- 尝试登录
- 查看 Console 和 Network 标签的错误信息

### 5. 查看 API 日志
查看运行 API 服务的终端，看是否有错误信息

## 创建新管理员

如果需要创建新的管理员账户：

```bash
cd apps/api

# 生成新密码哈希
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('yourpassword', 10).then(hash => console.log(hash));"

# 使用生成的哈希创建新管理员
wrangler d1 execute subdomain-manager --local --command="INSERT INTO users (username, email, password, role, created_at) VALUES ('admin2', 'admin2@example.com', 'GENERATED_HASH_HERE', 'admin', datetime('now'))"
```

## 安全建议

### 生产环境
1. 立即修改默认密码
2. 使用强密码（至少 12 个字符，包含大小写字母、数字和特殊字符）
3. 定期更换密码
4. 限制管理员账户数量

### 修改密码
```bash
# 1. 生成新密码哈希
cd apps/api
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('your_new_strong_password', 10).then(hash => console.log(hash));"

# 2. 更新数据库
wrangler d1 execute subdomain-manager --local --command="UPDATE users SET password='NEW_HASH_HERE' WHERE email='admin@example.com'"
```

## 总结

✅ 管理员密码已修复并验证
✅ 可以使用 admin@example.com / admin123 登录
✅ 前台和后台都可以正常使用

---

**修复时间**: 2026-03-06
**状态**: ✅ 已解决
**测试**: ✅ 通过
