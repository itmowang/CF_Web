# 域名管理指南 - Domain Management Guide

## 🎯 功能说明

管理员可以在后台选择哪些Cloudflare域名可以用于用户申请子域名。只有启用的域名才会在前台显示。

## 📋 完整设置流程

### 步骤1：创建数据库表

首先需要创建`enabled_domains`表来存储域名启用状态：

```bash
cd apps/api

# 执行SQL创建表
npx wrangler d1 execute subdomain-manager --local --file=./add-enabled-domains-table.sql
```

### 步骤2：配置Cloudflare API Token

1. 登录管理后台：http://localhost:3001
   - 用户名：`admin@example.com`
   - 密码：`admin123`

2. 进入 **Cloudflare配置** 页面

3. 输入你的Cloudflare API Token并保存

4. 系统会自动加载你的域名列表

### 步骤3：启用域名

在Cloudflare配置页面：

1. 查看 **Available Zones** 列表
2. 每个域名旁边有一个开关按钮
3. 点击开关启用/禁用域名
4. 启用的域名会显示绿色 "Enabled"
5. 禁用的域名会显示灰色 "Disabled"
6. 点击 **"Save All Settings"** 保存配置

### 步骤4：验证前台显示

1. 访问前台：http://localhost:5173
2. 进入 **"申请域名"** 页面
3. 查看 **"主域名"** 下拉框
4. 应该只显示你启用的域名

## 🎨 界面说明

### 后台管理界面

```
┌─────────────────────────────────────────────────┐
│ Available Zones                      [Refresh]  │
├─────────────────────────────────────────────────┤
│ ℹ️ Toggle the switch to enable/disable domains │
├─────────────────────────────────────────────────┤
│ Domain          Status   Enable    Zone ID      │
├─────────────────────────────────────────────────┤
│ 🌐 example.com  Active   [✓ ON]   abc123...    │
│ 🌐 mysite.net   Active   [  OFF]  xyz789...    │
│ 🌐 test.com     Active   [✓ ON]   def456...    │
├─────────────────────────────────────────────────┤
│ 2 of 3 domains enabled    [Save All Settings]  │
└─────────────────────────────────────────────────┘
```

### 前台用户界面

```
┌─────────────────────────────────────┐
│ 主域名                               │
├─────────────────────────────────────┤
│ 🌐 example.com          ▼           │
│    example.com                      │
│    test.com                         │
└─────────────────────────────────────┘
2 domains available from Cloudflare
```

## 🔄 工作流程

```
管理员配置
    ↓
1. 配置Cloudflare API Token
    ↓
2. 系统自动加载所有域名
    ↓
3. 管理员选择启用哪些域名
    ↓
4. 保存配置到数据库
    ↓
前台用户访问
    ↓
5. 系统获取所有Cloudflare域名
    ↓
6. 过滤出启用的域名
    ↓
7. 只显示启用的域名给用户
    ↓
8. 用户选择并提交申请
```

## 📊 数据库结构

### enabled_domains 表

| 字段 | 类型 | 说明 |
|------|------|------|
| zone_id | TEXT | Cloudflare Zone ID (主键) |
| domain_name | TEXT | 域名 (如 example.com) |
| enabled | INTEGER | 是否启用 (1=启用, 0=禁用) |
| created_at | TEXT | 创建时间 |
| updated_at | TEXT | 更新时间 |

### 示例数据

```sql
INSERT INTO enabled_domains (zone_id, domain_name, enabled) VALUES
('abc123def456', 'example.com', 1),
('xyz789uvw012', 'mysite.net', 0),
('def456ghi789', 'test.com', 1);
```

## 🔌 API端点

### 1. 获取启用的域名列表

```http
GET /api/admin/enabled-domains
```

**响应示例：**
```json
[
  {
    "zone_id": "abc123def456",
    "domain_name": "example.com",
    "enabled": 1
  },
  {
    "zone_id": "xyz789uvw012",
    "domain_name": "mysite.net",
    "enabled": 0
  }
]
```

### 2. 更新单个域名状态

```http
POST /api/admin/enabled-domains
Content-Type: application/json

{
  "zone_id": "abc123def456",
  "domain_name": "example.com",
  "enabled": true
}
```

### 3. 批量更新域名状态

```http
POST /api/admin/enabled-domains/batch
Content-Type: application/json

{
  "domains": [
    {
      "zone_id": "abc123def456",
      "domain_name": "example.com",
      "enabled": true
    },
    {
      "zone_id": "xyz789uvw012",
      "domain_name": "mysite.net",
      "enabled": false
    }
  ]
}
```

## 💡 使用场景

### 场景1：只开放特定域名

如果你有多个域名，但只想让用户在某些域名下创建子域名：

1. 在后台只启用需要的域名
2. 其他域名保持禁用状态
3. 用户只能看到启用的域名

### 场景2：临时关闭某个域名

如果某个域名需要维护或暂时不可用：

1. 在后台关闭该域名的开关
2. 保存设置
3. 用户立即无法选择该域名

### 场景3：逐步开放域名

如果你想逐步开放域名给用户：

1. 初期只启用1-2个域名
2. 观察使用情况
3. 逐步启用更多域名

## 🔧 故障排查

### 问题1：前台显示测试域名而不是真实域名

**可能原因：**
- 没有启用任何域名
- API Token未配置
- 数据库表未创建

**解决方法：**
1. 检查数据库是否有`enabled_domains`表
2. 检查是否配置了Cloudflare API Token
3. 在后台至少启用一个域名

### 问题2：后台看不到域名列表

**可能原因：**
- Cloudflare API Token未配置
- Token权限不足
- Cloudflare账户中没有域名

**解决方法：**
1. 配置正确的API Token
2. 确认Token有`Zone:Read`权限
3. 确认Cloudflare账户中有域名

### 问题3：开关切换后没有保存

**可能原因：**
- 没有点击"Save All Settings"按钮
- 网络请求失败
- 数据库写入失败

**解决方法：**
1. 切换开关后记得点击保存按钮
2. 检查浏览器控制台的错误信息
3. 检查API服务是否正常运行

### 问题4：前台域名数量不对

**可能原因：**
- 缓存问题
- 数据同步延迟

**解决方法：**
1. 刷新前台页面
2. 清除浏览器缓存
3. 检查后台的启用状态

## 🎯 最佳实践

### 1. 域名命名规范

建议为不同用途的域名设置清晰的命名：
- `app.example.com` - 应用子域名
- `dev.example.com` - 开发环境
- `test.example.com` - 测试环境

### 2. 定期审查

定期检查启用的域名列表：
- 移除不再使用的域名
- 添加新的域名
- 更新域名状态

### 3. 文档记录

记录每个域名的用途：
- 哪些域名用于生产环境
- 哪些域名用于测试
- 域名的负责人

### 4. 权限控制

只有管理员可以：
- 启用/禁用域名
- 配置Cloudflare API
- 查看所有域名列表

## 📈 监控建议

### 1. 域名使用统计

定期查看：
- 每个域名下的子域名数量
- 最受欢迎的域名
- 域名使用趋势

### 2. 性能监控

监控：
- API响应时间
- 域名加载速度
- 错误率

### 3. 安全审计

定期检查：
- 启用的域名列表
- API Token权限
- 异常访问记录

## 🔐 安全考虑

### 1. API Token安全

- 使用最小权限原则
- 定期更换Token
- 不要分享Token

### 2. 域名访问控制

- 只启用必要的域名
- 定期审查启用列表
- 记录所有变更

### 3. 数据保护

- 定期备份数据库
- 加密敏感信息
- 限制管理员权限

## 📚 相关文档

- `CLOUDFLARE_API_TOKEN_SETUP.md` - API Token配置指南
- `CLOUDFLARE_INTEGRATION.md` - Cloudflare集成文档
- `DYNAMIC_DOMAIN_LOADING.md` - 动态域名加载说明

## 🎉 总结

通过这个功能，管理员可以：
- ✅ 灵活控制哪些域名可用于子域名申请
- ✅ 实时启用/禁用域名
- ✅ 提供更好的用户体验
- ✅ 更安全的域名管理

用户可以：
- ✅ 只看到可用的域名
- ✅ 避免选择不可用的域名
- ✅ 更快的域名加载速度

现在你可以完全控制哪些域名对用户可见了！🚀
