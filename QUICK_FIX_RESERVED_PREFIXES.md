# 快速修复：创建保留前缀表

## 问题
数据库中没有 `reserved_prefixes` 表，导致添加保留前缀时报错。

## 已完成
✅ 本地数据库表已创建

## 还需要做
❌ 线上数据库表还未创建

## 解决方案（3选1）

### 方案1：使用HTML工具（最简单）
1. 打开 `create-reserved-prefixes-table.html`
2. 点击"创建表"按钮
3. 输入管理员Token（从后台登录后，F12 > Application > Local Storage > token）
4. 点击"插入默认数据"
5. 完成！

### 方案2：使用Cloudflare Dashboard
1. 访问 https://dash.cloudflare.com/
2. 进入 Workers & Pages > D1
3. 选择数据库 `subdomain-manager`
4. 点击 "Console" 标签
5. 复制粘贴以下SQL并执行：

```sql
CREATE TABLE IF NOT EXISTS reserved_prefixes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prefix TEXT NOT NULL UNIQUE,
  reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO reserved_prefixes (prefix, reason) VALUES
  ('www', '系统保留'),
  ('@', '系统保留'),
  ('mail', '系统保留'),
  ('ftp', '系统保留'),
  ('admin', '系统保留'),
  ('administrator', '系统保留'),
  ('root', '系统保留'),
  ('api', '系统保留'),
  ('cdn', '系统保留'),
  ('static', '系统保留'),
  ('assets', '系统保留'),
  ('gov', '政府保留'),
  ('government', '政府保留');
```

### 方案3：使用wrangler命令（如果认证问题解决）
```bash
cd apps/api
wrangler d1 execute subdomain-manager --remote --file=./add-reserved-prefixes-table.sql
```

## 验证
创建成功后，访问后台管理 > 保留前缀页面，应该能看到13个默认保留前缀。

## 当前状态
- 本地开发：✅ 可以正常使用
- 线上环境：❌ 需要手动创建表
