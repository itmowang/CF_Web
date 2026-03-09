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
