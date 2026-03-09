-- 创建enabled_domains表来存储哪些域名可以用于子域名申请
CREATE TABLE IF NOT EXISTS enabled_domains (
  zone_id TEXT PRIMARY KEY,
  domain_name TEXT NOT NULL,
  enabled INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_enabled_domains_enabled ON enabled_domains(enabled);
CREATE INDEX IF NOT EXISTS idx_enabled_domains_name ON enabled_domains(domain_name);
