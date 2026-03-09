import { Hono } from 'hono';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import { generateToken } from '@subdomain-manager/utils';

type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
};

export const adminRoutes = new Hono<{ Bindings: Bindings }>();

adminRoutes.use('/*', authMiddleware, adminMiddleware);

adminRoutes.get('/stats', async (c) => {
  const userCount = await c.env.DB.prepare('SELECT COUNT(*) as count FROM users').first();
  const domainCount = await c.env.DB.prepare('SELECT COUNT(*) as count FROM domains').first();
  const pendingCount = await c.env.DB.prepare("SELECT COUNT(*) as count FROM domains WHERE status = 'pending'").first();

  return c.json({
    users: userCount?.count || 0,
    domains: domainCount?.count || 0,
    pending: pendingCount?.count || 0,
  });
});

adminRoutes.get('/domains/pending', async (c) => {
  const domains = await c.env.DB.prepare(
    "SELECT d.*, u.username, u.email FROM domains d JOIN users u ON d.user_id = u.id WHERE d.status = 'pending' ORDER BY d.created_at DESC"
  ).all();

  return c.json(domains.results);
});

adminRoutes.post('/domains/:id/approve', async (c) => {
  const id = c.req.param('id');
  const { zoneId, recordType = 'A', recordContent = '192.0.2.1' } = await c.req.json();
  
  const domain = await c.env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  // Get Cloudflare API token
  const tokenResult = await c.env.DB.prepare("SELECT value FROM settings WHERE key = 'cf_api_token'").first();
  const token = tokenResult?.value as string;

  if (token && zoneId) {
    try {
      // Create DNS record in Cloudflare
      const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: recordType,
          name: domain.domain,
          content: recordContent,
          ttl: 3600,
          proxied: false,
        }),
      });

      const data: any = await response.json();

      if (data.success && data.result) {
        // Save DNS record info to database
        const now = new Date().toISOString();
        await c.env.DB.prepare(
          'INSERT INTO dns_records (domain_id, type, name, content, ttl, cf_record_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).bind(id, recordType, domain.domain, recordContent, 3600, data.result.id, now).run();

        // Update domain with zone_id
        await c.env.DB.prepare("UPDATE domains SET status = 'approved', zone_id = ? WHERE id = ?").bind(zoneId, id).run();

        return c.json({ success: true, dns_record: data.result });
      } else {
        return c.json({ error: 'Failed to create DNS record in Cloudflare', details: data }, 500);
      }
    } catch (error) {
      return c.json({ error: 'Failed to create DNS record', details: String(error) }, 500);
    }
  } else {
    // Approve without creating DNS record (token or zoneId not provided)
    await c.env.DB.prepare("UPDATE domains SET status = 'approved' WHERE id = ?").bind(id).run();
    return c.json({ success: true, message: 'Domain approved without DNS record creation' });
  }
});

adminRoutes.post('/domains/:id/reject', async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare("UPDATE domains SET status = 'rejected' WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

adminRoutes.get('/users', async (c) => {
  const users = await c.env.DB.prepare('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC').all();
  return c.json(users.results);
});

adminRoutes.post('/users/:id/login-as', async (c) => {
  const id = c.req.param('id');
  const user = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  const token = generateToken({ id: user.id, role: user.role }, c.env.JWT_SECRET);
  return c.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
});

// Get enabled domains
adminRoutes.get('/enabled-domains', async (c) => {
  try {
    const domains = await c.env.DB.prepare(
      'SELECT zone_id, domain_name, enabled FROM enabled_domains ORDER BY domain_name'
    ).all();
    return c.json(domains.results || []);
  } catch (error) {
    console.error('Failed to get enabled domains:', error);
    return c.json([]);
  }
});

// Update single domain status
adminRoutes.post('/enabled-domains', async (c) => {
  try {
    const { zone_id, domain_name, enabled } = await c.req.json();
    
    // 使用REPLACE INTO来简化逻辑
    await c.env.DB.prepare(
      `REPLACE INTO enabled_domains (zone_id, domain_name, enabled, created_at, updated_at) 
       VALUES (?, ?, ?, datetime('now'), datetime('now'))`
    ).bind(zone_id, domain_name, enabled ? 1 : 0).run();
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Failed to update domain status:', error);
    return c.json({ error: 'Failed to update domain status', details: String(error) }, 500);
  }
});

// Batch update domains
adminRoutes.post('/enabled-domains/batch', async (c) => {
  try {
    const { domains } = await c.req.json();
    
    for (const domain of domains) {
      await c.env.DB.prepare(
        `REPLACE INTO enabled_domains (zone_id, domain_name, enabled, created_at, updated_at) 
         VALUES (?, ?, ?, datetime('now'), datetime('now'))`
      ).bind(domain.zone_id, domain.domain_name, domain.enabled ? 1 : 0).run();
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Failed to batch update domains:', error);
    return c.json({ error: 'Failed to batch update domains', details: String(error) }, 500);
  }
});

// Get reserved prefixes
adminRoutes.get('/reserved-prefixes', async (c) => {
  try {
    const prefixes = await c.env.DB.prepare(
      'SELECT * FROM reserved_prefixes ORDER BY prefix'
    ).all();
    return c.json(prefixes.results || []);
  } catch (error) {
    console.error('Failed to get reserved prefixes:', error);
    return c.json({ error: 'Failed to get reserved prefixes', details: String(error) }, 500);
  }
});

// Add reserved prefix
adminRoutes.post('/reserved-prefixes', async (c) => {
  try {
    const { prefix, reason } = await c.req.json();
    
    if (!prefix) {
      return c.json({ error: 'Prefix is required' }, 400);
    }
    
    const result = await c.env.DB.prepare(
      'INSERT INTO reserved_prefixes (prefix, reason, created_at) VALUES (?, ?, datetime("now"))'
    ).bind(prefix.toLowerCase(), reason || '').run();
    
    return c.json({ success: true, id: result.meta.last_row_id });
  } catch (error: any) {
    if (error.message?.includes('UNIQUE constraint failed')) {
      return c.json({ error: 'This prefix is already reserved' }, 400);
    }
    console.error('Failed to add reserved prefix:', error);
    return c.json({ error: 'Failed to add reserved prefix', details: String(error) }, 500);
  }
});

// Delete reserved prefix
adminRoutes.delete('/reserved-prefixes/:id', async (c) => {
  try {
    const id = c.req.param('id');
    await c.env.DB.prepare('DELETE FROM reserved_prefixes WHERE id = ?').bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    console.error('Failed to delete reserved prefix:', error);
    return c.json({ error: 'Failed to delete reserved prefix', details: String(error) }, 500);
  }
});

// Create reserved prefixes table (migration endpoint)
adminRoutes.post('/create-reserved-prefixes-table', async (c) => {
  try {
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS reserved_prefixes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        prefix TEXT NOT NULL UNIQUE,
        reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run();
    
    return c.json({ success: true, message: 'Table created successfully' });
  } catch (error) {
    console.error('Failed to create table:', error);
    return c.json({ error: 'Failed to create table', details: String(error) }, 500);
  }
});

// Insert default reserved prefixes
adminRoutes.post('/insert-default-reserved-prefixes', async (c) => {
  try {
    const defaultPrefixes = [
      { prefix: 'www', reason: '系统保留' },
      { prefix: '@', reason: '系统保留' },
      { prefix: 'mail', reason: '系统保留' },
      { prefix: 'ftp', reason: '系统保留' },
      { prefix: 'admin', reason: '系统保留' },
      { prefix: 'administrator', reason: '系统保留' },
      { prefix: 'root', reason: '系统保留' },
      { prefix: 'api', reason: '系统保留' },
      { prefix: 'cdn', reason: '系统保留' },
      { prefix: 'static', reason: '系统保留' },
      { prefix: 'assets', reason: '系统保留' },
      { prefix: 'gov', reason: '政府保留' },
      { prefix: 'government', reason: '政府保留' }
    ];
    
    let count = 0;
    for (const item of defaultPrefixes) {
      try {
        await c.env.DB.prepare(
          'INSERT OR IGNORE INTO reserved_prefixes (prefix, reason, created_at) VALUES (?, ?, datetime("now"))'
        ).bind(item.prefix, item.reason).run();
        count++;
      } catch (err) {
        console.error(`Failed to insert ${item.prefix}:`, err);
      }
    }
    
    return c.json({ success: true, count, message: `Inserted ${count} default prefixes` });
  } catch (error) {
    console.error('Failed to insert default prefixes:', error);
    return c.json({ error: 'Failed to insert default prefixes', details: String(error) }, 500);
  }
});
