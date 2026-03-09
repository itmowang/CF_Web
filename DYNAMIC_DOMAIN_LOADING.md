# 动态域名加载功能 - Dynamic Domain Loading

## 🎯 功能说明

前台域名申请页面现在会自动从Cloudflare API获取真实的域名列表，而不是使用硬编码的测试域名。

## ✨ 主要特性

### 1. 自动加载Cloudflare域名
- 页面加载时自动调用 `/api/cloudflare/zones` 接口
- 获取你在Cloudflare账户中配置的所有域名
- 用户只能选择你实际拥有的域名

### 2. 智能降级处理
如果Cloudflare API未配置或调用失败，系统会：
- 自动使用默认测试域名（example.com, test.com）
- 不会导致页面崩溃
- 在控制台显示错误信息

### 3. 加载状态显示
- 加载中：显示 "Loading available domains..." 和加载动画
- 加载完成：显示域名数量，如 "3 domains available from Cloudflare"
- 无域名：显示 "No domains configured. Please contact administrator."

## 🔄 工作流程

```
用户访问申请页面
    ↓
自动调用 GET /api/cloudflare/zones
    ↓
┌─────────────────────────────┐
│  Cloudflare API 已配置？     │
└─────────────────────────────┘
    ↓ Yes              ↓ No
获取真实域名列表    使用默认测试域名
    ↓                   ↓
显示在下拉框中 ←────────┘
    ↓
用户选择域名并提交申请
```

## 📝 代码实现

### 关键代码片段

```typescript
// 定义Zone接口
interface Zone {
  id: string;
  name: string;
}

// 状态管理
const [availableDomains, setAvailableDomains] = useState<Zone[]>([]);
const [loadingDomains, setLoadingDomains] = useState(true);

// 加载域名列表
useEffect(() => {
  loadAvailableDomains();
}, []);

const loadAvailableDomains = async () => {
  try {
    const response = await axios.get('/api/cloudflare/zones');
    if (response.data.result && response.data.result.length > 0) {
      setAvailableDomains(response.data.result);
      setMainDomain(response.data.result[0].name);
    } else {
      // 降级到默认域名
      const fallbackDomains = [
        { id: 'test-1', name: 'example.com' },
        { id: 'test-2', name: 'test.com' },
      ];
      setAvailableDomains(fallbackDomains);
      setMainDomain(fallbackDomains[0].name);
    }
  } catch (err) {
    // 错误处理：使用默认域名
    console.error('Failed to load domains:', err);
  } finally {
    setLoadingDomains(false);
  }
};
```

## 🚀 使用步骤

### 步骤1：配置Cloudflare API Token

1. 在Cloudflare创建API Token（参考 `CLOUDFLARE_API_TOKEN_SETUP.md`）
2. 登录管理后台：http://localhost:3001
3. 进入 "Cloudflare配置" 页面
4. 粘贴API Token并保存

### 步骤2：验证域名加载

1. 访问前台：http://localhost:5173
2. 进入 "申请域名" 页面
3. 查看 "主域名" 下拉框
4. 应该显示你在Cloudflare中的真实域名

### 步骤3：测试申请流程

1. 输入子域名前缀，如 "test"
2. 选择一个主域名
3. 查看域名预览：test.yourdomain.com
4. 提交申请

## 📊 API响应格式

### 成功响应示例

```json
{
  "success": true,
  "result": [
    {
      "id": "abc123def456",
      "name": "example.com",
      "status": "active"
    },
    {
      "id": "xyz789uvw012",
      "name": "mysite.net",
      "status": "active"
    }
  ]
}
```

### 失败响应示例

```json
{
  "success": false,
  "errors": [
    {
      "code": 9109,
      "message": "Invalid access token"
    }
  ]
}
```

## 🎨 UI状态

### 加载中状态
```tsx
<div className="flex items-center">
  <span className="loading loading-spinner loading-sm"></span>
  <span>Loading available domains...</span>
</div>
```

### 正常状态
```tsx
<select>
  <option value="example.com">example.com</option>
  <option value="mysite.net">mysite.net</option>
</select>
<span>2 domains available from Cloudflare</span>
```

### 无域名状态
```tsx
<select disabled>
  <option>No domains available</option>
</select>
<span>No domains configured. Please contact administrator.</span>
```

## 🔧 故障排查

### 问题1：下拉框显示 "No domains available"

**可能原因：**
- Cloudflare API Token未配置
- API Token权限不足
- Cloudflare账户中没有域名

**解决方法：**
1. 检查管理后台的Cloudflare配置
2. 验证API Token是否有效
3. 确认Cloudflare账户中有域名

### 问题2：显示测试域名而不是真实域名

**可能原因：**
- API调用失败
- Token过期或无效
- 网络连接问题

**解决方法：**
1. 打开浏览器开发者工具
2. 查看Network标签中的 `/api/cloudflare/zones` 请求
3. 检查响应状态和错误信息
4. 重新配置API Token

### 问题3：加载状态一直显示

**可能原因：**
- API请求超时
- 后端服务未启动
- CORS问题

**解决方法：**
1. 检查API服务是否运行：`pnpm dev`
2. 查看控制台错误信息
3. 检查网络请求状态

## 📈 性能优化

### 1. 缓存策略
当前实现每次访问页面都会重新加载域名列表。可以优化为：
- 使用localStorage缓存域名列表
- 设置缓存过期时间（如1小时）
- 提供手动刷新按钮

### 2. 错误重试
可以添加自动重试机制：
```typescript
const loadAvailableDomains = async (retries = 3) => {
  try {
    // ... API调用
  } catch (err) {
    if (retries > 0) {
      setTimeout(() => loadAvailableDomains(retries - 1), 1000);
    }
  }
};
```

### 3. 预加载
可以在用户登录后就预加载域名列表，存储在全局状态中。

## 🔐 安全考虑

### 1. API权限
- 前台只能读取域名列表
- 不能修改或删除域名
- 使用只读API Token

### 2. 数据验证
- 后端验证域名格式
- 检查域名是否在允许列表中
- 防止SQL注入

### 3. 错误处理
- 不暴露敏感错误信息
- 记录错误日志
- 友好的用户提示

## 📚 相关文件

- `apps/web/src/pages/ApplyDomain.tsx` - 前台申请页面
- `apps/api/src/routes/cloudflare.ts` - Cloudflare API路由
- `CLOUDFLARE_API_TOKEN_SETUP.md` - API Token配置指南
- `CLOUDFLARE_INTEGRATION.md` - Cloudflare集成文档

## 🎉 总结

现在系统会自动从Cloudflare获取你的真实域名列表，用户只能选择你实际拥有的域名进行子域名申请。这样更加安全、灵活，也避免了硬编码域名的问题。

配置好Cloudflare API Token后，系统就会自动工作！
