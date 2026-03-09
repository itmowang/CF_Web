# Cloudflare API 令牌配置指南

## 📋 目录
1. [创建API令牌](#创建api令牌)
2. [所需权限](#所需权限)
3. [配置步骤](#配置步骤)
4. [在系统中使用](#在系统中使用)
5. [常见问题](#常见问题)

---

## 🔑 创建API令牌

### 步骤1：登录Cloudflare Dashboard

1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 使用你的账号登录

### 步骤2：进入API令牌页面

1. 点击右上角的 **个人头像/账户图标**
2. 选择 **"My Profile"** (我的个人资料)
3. 在左侧菜单中选择 **"API Tokens"** (API令牌)
4. 或直接访问：https://dash.cloudflare.com/profile/api-tokens

### 步骤3：创建新令牌

1. 点击 **"Create Token"** (创建令牌) 按钮
2. 选择 **"Create Custom Token"** (创建自定义令牌)
   - 或使用模板 **"Edit zone DNS"** 然后修改权限

---

## 🔐 所需权限

### 必需权限配置

为了让子域名管理系统正常工作，你需要配置以下权限：

#### 1. Zone 权限
```
Zone - DNS - Edit
Zone - Zone - Read
```

#### 2. Account 权限（可选，用于列出所有zones）
```
Account - Zone - Read
```

### 详细权限说明

| 权限类型 | 权限级别 | 用途 | 是否必需 |
|---------|---------|------|---------|
| **Zone - DNS** | Edit | 创建、修改、删除DNS记录 | ✅ 必需 |
| **Zone - Zone** | Read | 读取Zone信息和设置 | ✅ 必需 |
| **Account - Zone** | Read | 列出账户下所有Zones | ⚠️ 推荐 |

---

## 📝 配置步骤（详细图文）

### 完整配置流程

#### 1. Token名称
```
Token name: Subdomain Manager API Token
```
建议使用描述性名称，方便日后管理

#### 2. 权限配置

**Zone Permissions (区域权限):**
- **Permission 1:**
  - Resource: `Zone`
  - Permission: `DNS`
  - Access: `Edit` ✅

- **Permission 2:**
  - Resource: `Zone`
  - Permission: `Zone`
  - Access: `Read` ✅

**Account Permissions (账户权限 - 可选):**
- **Permission 3:**
  - Resource: `Account`
  - Permission: `Zone`
  - Access: `Read` ✅

#### 3. Zone Resources (区域资源)

选择令牌可以访问的区域：

**选项A：所有区域（推荐）**
```
Zone Resources: Include - All zones
```

**选项B：特定区域**
```
Zone Resources: Include - Specific zone
然后选择你的域名，例如：example.com
```

#### 4. Client IP Address Filtering (可选)

如果你的服务器有固定IP，可以限制：
```
Client IP Address Filtering: 
- Is in: 203.0.113.0/24
```

如果没有固定IP，留空即可。

#### 5. TTL (令牌有效期)

**选项A：永久有效（推荐用于生产环境）**
```
TTL: No expiration
```

**选项B：设置过期时间**
```
TTL: Start date - End date
例如：2024-01-01 to 2025-01-01
```

#### 6. 创建并保存

1. 点击 **"Continue to summary"** (继续到摘要)
2. 检查配置是否正确
3. 点击 **"Create Token"** (创建令牌)
4. **⚠️ 重要：立即复制并保存令牌！**
   - 令牌只会显示一次
   - 格式类似：`abcdef1234567890abcdef1234567890abcdef12`

---

## 🚀 在系统中使用

### 方法1：通过管理后台配置

1. 登录管理后台：http://localhost:3001
   - 用户名：`admin@example.com`
   - 密码：`admin123`

2. 进入 **Cloudflare配置** 页面

3. 在 **"API Token"** 输入框中粘贴你的令牌

4. 点击 **"保存并验证"** 按钮

5. 系统会自动验证令牌是否有效

### 方法2：直接在数据库中配置

如果需要直接配置，可以执行SQL：

```sql
-- 插入或更新Cloudflare API Token
INSERT INTO settings (key, value) 
VALUES ('cloudflare_api_token', 'your-token-here')
ON CONFLICT(key) DO UPDATE SET value = excluded.value;
```

执行命令：
```bash
cd apps/api
npx wrangler d1 execute subdomain-manager --local --command="INSERT INTO settings (key, value) VALUES ('cloudflare_api_token', 'your-actual-token-here') ON CONFLICT(key) DO UPDATE SET value = excluded.value;"
```

---

## 🔍 验证令牌

### 使用curl测试

```bash
# 测试令牌是否有效
curl -X GET "https://api.cloudflare.com/client/v4/user/tokens/verify" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

成功响应示例：
```json
{
  "success": true,
  "errors": [],
  "messages": [],
  "result": {
    "id": "token_id",
    "status": "active"
  }
}
```

### 测试列出Zones

```bash
# 列出所有可访问的zones
curl -X GET "https://api.cloudflare.com/client/v4/zones" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

---

## 📊 令牌配置示例

### 最小权限配置（仅管理单个域名）

```yaml
Token Name: Subdomain Manager - example.com
Permissions:
  - Zone.DNS.Edit (example.com)
  - Zone.Zone.Read (example.com)
Zone Resources:
  - Include: Specific zone (example.com)
Client IP: (留空)
TTL: No expiration
```

### 推荐配置（管理多个域名）

```yaml
Token Name: Subdomain Manager - All Domains
Permissions:
  - Zone.DNS.Edit (All zones)
  - Zone.Zone.Read (All zones)
  - Account.Zone.Read (All accounts)
Zone Resources:
  - Include: All zones
Client IP: (留空或指定服务器IP)
TTL: No expiration
```

### 高安全配置（限制IP和时间）

```yaml
Token Name: Subdomain Manager - Restricted
Permissions:
  - Zone.DNS.Edit (All zones)
  - Zone.Zone.Read (All zones)
Zone Resources:
  - Include: All zones
Client IP: 203.0.113.10 (你的服务器IP)
TTL: 1 year (定期更换)
```

---

## ❓ 常见问题

### Q1: 令牌创建后忘记保存怎么办？

**A:** 令牌只显示一次，如果忘记保存：
1. 删除旧令牌
2. 重新创建新令牌
3. 这次一定要立即保存！

### Q2: 提示"Invalid API Token"错误？

**A:** 检查以下几点：
1. 令牌是否完整复制（没有多余空格）
2. 令牌是否已过期
3. 令牌权限是否正确配置
4. 是否在Cloudflare中禁用或删除了令牌

### Q3: 可以使用Global API Key吗？

**A:** 不推荐！原因：
- Global API Key权限过大，不安全
- API Token可以精确控制权限
- API Token可以随时撤销
- 本系统设计使用API Token

如果一定要用Global API Key，需要修改代码。

### Q4: 令牌需要多久更换一次？

**A:** 建议：
- 生产环境：每6-12个月更换一次
- 测试环境：可以设置永久有效
- 如果怀疑泄露：立即更换

### Q5: 一个账户可以创建多少个令牌？

**A:** Cloudflare允许每个账户创建多个令牌，通常没有硬性限制。建议：
- 为不同应用创建不同令牌
- 定期清理不用的令牌
- 使用描述性名称便于管理

### Q6: 令牌权限不够会怎样？

**A:** 系统会出现以下错误：
- 无法列出Zones → 需要 `Zone.Zone.Read`
- 无法创建DNS记录 → 需要 `Zone.DNS.Edit`
- 无法验证令牌 → 令牌可能无效或过期

### Q7: 如何撤销令牌？

**A:** 
1. 进入 Cloudflare Dashboard
2. My Profile → API Tokens
3. 找到对应令牌
4. 点击 **"Roll"** (重新生成) 或 **"Delete"** (删除)

---

## 🔒 安全最佳实践

### 1. 令牌存储
- ✅ 存储在环境变量或数据库中
- ✅ 不要提交到Git仓库
- ✅ 使用加密存储
- ❌ 不要硬编码在代码中
- ❌ 不要分享给他人

### 2. 权限控制
- ✅ 使用最小权限原则
- ✅ 只授予必需的权限
- ✅ 限制Zone范围
- ✅ 设置IP白名单（如果可能）

### 3. 定期维护
- ✅ 定期检查令牌使用情况
- ✅ 删除不用的令牌
- ✅ 定期更换令牌
- ✅ 监控异常API调用

### 4. 泄露应对
如果令牌泄露：
1. 立即在Cloudflare中撤销令牌
2. 创建新令牌
3. 更新系统配置
4. 检查是否有异常DNS记录
5. 审查访问日志

---

## 📚 相关文档

- [Cloudflare API 官方文档](https://developers.cloudflare.com/api/)
- [API Token 权限说明](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [DNS API 参考](https://developers.cloudflare.com/api/operations/dns-records-for-a-zone-list-dns-records)

---

## 🎯 快速检查清单

配置完成后，确认以下项目：

- [ ] 已创建API Token
- [ ] 已配置 `Zone.DNS.Edit` 权限
- [ ] 已配置 `Zone.Zone.Read` 权限
- [ ] 已选择正确的Zone范围
- [ ] 已保存令牌到安全位置
- [ ] 已在管理后台配置令牌
- [ ] 已验证令牌有效性
- [ ] 可以成功列出Zones
- [ ] 可以创建测试DNS记录

---

## 💡 提示

1. **首次配置**：建议先用测试域名验证功能
2. **生产环境**：配置完成后测试所有功能
3. **备份令牌**：保存在密码管理器中
4. **文档记录**：记录令牌创建时间和用途

---

**需要帮助？** 查看 `CLOUDFLARE_INTEGRATION.md` 了解系统集成详情。
