# Reserved Prefixes Migration

## Important: Run this migration manually

The database migration for reserved prefixes needs to be run manually due to authentication issues.

## Steps:

1. Go to Cloudflare Dashboard: https://dash.cloudflare.com/
2. Navigate to Workers & Pages > D1
3. Select your database: `subdomain-manager`
4. Go to the "Console" tab
5. Copy and paste the SQL below and click "Execute"

## SQL to Execute:

```sql
-- 创建保留前缀表
CREATE TABLE IF NOT EXISTS reserved_prefixes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prefix TEXT NOT NULL UNIQUE,
  reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 插入默认保留前缀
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

## Verify:

After running the migration, verify it worked by running:

```sql
SELECT * FROM reserved_prefixes;
```

You should see 13 default reserved prefixes.
