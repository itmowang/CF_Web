import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { isValidDomain } from '@subdomain-manager/utils';

type Bindings = {
  DB: D1Database;
};

export const domainRoutes = new Hono<{ Bindings: Bindings }>();

domainRoutes.use('/*', authMiddleware);

// Check domain availability
domainRoutes.post('/check', async (c) => {
  const { prefix, mainDomain } = await c.req.json();

  if (!prefix || !mainDomain) {
    return c.json({ error: 'Prefix and main domain are required' }, 400);
  }

  // Check if prefix is reserved
  const reserved = await c.env.DB.prepare('SELECT prefix, reason FROM reserved_prefixes WHERE prefix = ?')
    .bind(prefix.toLowerCase())
    .first();

  if (reserved) {
    return c.json({ 
      available: false, 
      domain: `${prefix}.${mainDomain}`,
      reserved: true,
      reason: reserved.reason,
      message: 'This prefix is reserved and cannot be used'
    });
  }

  const fullDomain = `${prefix}.${mainDomain}`;

  const existing = await c.env.DB.prepare('SELECT id, status FROM domains WHERE domain = ?')
    .bind(fullDomain)
    .first();

  if (existing) {
    return c.json({ 
      available: false, 
      domain: fullDomain,
      status: existing.status,
      message: 'Domain already exists'
    });
  }

  return c.json({ 
    available: true, 
    domain: fullDomain,
    message: 'Domain is available'
  });
});

domainRoutes.post('/apply', async (c) => {
  const user = c.get('user');
  const { prefix, mainDomain } = await c.req.json();

  if (!isValidDomain(prefix)) {
    return c.json({ error: 'Invalid domain prefix' }, 400);
  }

  // Check if prefix is reserved
  const reserved = await c.env.DB.prepare('SELECT prefix FROM reserved_prefixes WHERE prefix = ?')
    .bind(prefix.toLowerCase())
    .first();

  if (reserved) {
    return c.json({ error: 'This prefix is reserved and cannot be used' }, 400);
  }

  const fullDomain = `${prefix}.${mainDomain}`;

  const existing = await c.env.DB.prepare('SELECT id FROM domains WHERE domain = ?')
    .bind(fullDomain)
    .first();

  if (existing) {
    return c.json({ error: 'Domain already exists' }, 400);
  }

  const result = await c.env.DB.prepare(
    'INSERT INTO domains (user_id, domain, status, created_at) VALUES (?, ?, ?, ?)'
  )
    .bind(user.id, fullDomain, 'pending', new Date().toISOString())
    .run();

  return c.json({ id: result.meta.last_row_id, domain: fullDomain, status: 'pending' });
});

domainRoutes.get('/list', async (c) => {
  const user = c.get('user');
  const domains = await c.env.DB.prepare('SELECT * FROM domains WHERE user_id = ? ORDER BY created_at DESC')
    .bind(user.id)
    .all();

  return c.json(domains.results);
});

domainRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const domain = await c.env.DB.prepare('SELECT * FROM domains WHERE id = ? AND user_id = ?')
    .bind(id, user.id)
    .first();

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  await c.env.DB.prepare('DELETE FROM domains WHERE id = ?').bind(id).run();

  return c.json({ success: true });
});

// Get DNS records for a domain
domainRoutes.get('/:id/dns', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const domain = await c.env.DB.prepare('SELECT * FROM domains WHERE id = ? AND user_id = ?')
    .bind(id, user.id)
    .first();

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  const records = await c.env.DB.prepare('SELECT * FROM dns_records WHERE domain_id = ? ORDER BY created_at DESC')
    .bind(id)
    .all();

  return c.json(records.results);
});

// Create DNS record
domainRoutes.post('/:id/dns', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');
  const { type, content, ttl = 3600 } = await c.req.json();

  const domain = await c.env.DB.prepare('SELECT * FROM domains WHERE id = ? AND user_id = ?')
    .bind(id, user.id)
    .first();

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  if (domain.status !== 'approved') {
    return c.json({ error: 'Domain must be approved before adding DNS records' }, 400);
  }

  // Validate DNS record type
  const validTypes = ['A', 'AAAA', 'CNAME', 'TXT'];
  if (!validTypes.includes(type)) {
    return c.json({ error: 'Invalid DNS record type' }, 400);
  }

  // Check if record already exists for this domain
  const existingRecord = await c.env.DB.prepare('SELECT * FROM dns_records WHERE domain_id = ?')
    .bind(id)
    .first();

  if (existingRecord) {
    return c.json({ error: 'DNS record already exists. Please update the existing record instead.' }, 400);
  }

  // Name is always the domain itself (user cannot change it)
  const name = domain.domain;

  let cfRecordId = null;

  // If domain has zone_id, create record in Cloudflare
  if (domain.zone_id) {
    try {
      const cfToken = await c.env.DB.prepare('SELECT value FROM settings WHERE key = ?')
        .bind('cloudflare_api_token')
        .first();

      if (cfToken) {
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/zones/${domain.zone_id}/dns_records`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${cfToken.value}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type,
              name,
              content,
              ttl,
              proxied: false,
            }),
          }
        );

        const data: any = await response.json();
        if (data.success && data.result) {
          cfRecordId = data.result.id;
        } else {
          return c.json({ error: data.errors?.[0]?.message || 'Failed to create DNS record in Cloudflare' }, 400);
        }
      }
    } catch (error) {
      console.error('Failed to create Cloudflare DNS record:', error);
      return c.json({ error: 'Failed to create DNS record in Cloudflare' }, 500);
    }
  }

  const result = await c.env.DB.prepare(
    'INSERT INTO dns_records (domain_id, type, name, content, ttl, cf_record_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(id, type, name, content, ttl, cfRecordId, new Date().toISOString())
    .run();

  return c.json({
    id: result.meta.last_row_id,
    domain_id: id,
    type,
    name,
    content,
    ttl,
    cf_record_id: cfRecordId,
    created_at: new Date().toISOString(),
  });
});

// Update DNS record
domainRoutes.put('/:domainId/dns/:recordId', async (c) => {
  const user = c.get('user');
  const domainId = c.req.param('domainId');
  const recordId = c.req.param('recordId');
  const { type, content, ttl = 3600 } = await c.req.json();

  const domain = await c.env.DB.prepare('SELECT * FROM domains WHERE id = ? AND user_id = ?')
    .bind(domainId, user.id)
    .first();

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  const record = await c.env.DB.prepare('SELECT * FROM dns_records WHERE id = ? AND domain_id = ?')
    .bind(recordId, domainId)
    .first();

  if (!record) {
    return c.json({ error: 'DNS record not found' }, 404);
  }

  // Validate DNS record type
  const validTypes = ['A', 'AAAA', 'CNAME', 'TXT'];
  if (!validTypes.includes(type)) {
    return c.json({ error: 'Invalid DNS record type' }, 400);
  }

  // Name remains the same (domain name), user can only change content
  const name = domain.domain;

  // Update in Cloudflare if cf_record_id exists
  if (record.cf_record_id && domain.zone_id) {
    try {
      const cfToken = await c.env.DB.prepare('SELECT value FROM settings WHERE key = ?')
        .bind('cloudflare_api_token')
        .first();

      if (cfToken) {
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/zones/${domain.zone_id}/dns_records/${record.cf_record_id}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${cfToken.value}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type,
              name,
              content,
              ttl,
              proxied: false,
            }),
          }
        );

        const data: any = await response.json();
        if (!data.success) {
          return c.json({ error: data.errors?.[0]?.message || 'Failed to update DNS record in Cloudflare' }, 400);
        }
      }
    } catch (error) {
      console.error('Failed to update Cloudflare DNS record:', error);
      return c.json({ error: 'Failed to update DNS record in Cloudflare' }, 500);
    }
  }

  await c.env.DB.prepare(
    'UPDATE dns_records SET type = ?, content = ?, ttl = ? WHERE id = ?'
  )
    .bind(type, content, ttl, recordId)
    .run();

  return c.json({
    id: recordId,
    domain_id: domainId,
    type,
    name,
    content,
    ttl,
    cf_record_id: record.cf_record_id,
  });
});

// Delete DNS record
domainRoutes.delete('/:domainId/dns/:recordId', async (c) => {
  const user = c.get('user');
  const domainId = c.req.param('domainId');
  const recordId = c.req.param('recordId');

  const domain = await c.env.DB.prepare('SELECT * FROM domains WHERE id = ? AND user_id = ?')
    .bind(domainId, user.id)
    .first();

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  const record = await c.env.DB.prepare('SELECT * FROM dns_records WHERE id = ? AND domain_id = ?')
    .bind(recordId, domainId)
    .first();

  if (!record) {
    return c.json({ error: 'DNS record not found' }, 404);
  }

  // Delete from Cloudflare if cf_record_id exists
  if (record.cf_record_id && domain.zone_id) {
    try {
      const cfToken = await c.env.DB.prepare('SELECT value FROM settings WHERE key = ?')
        .bind('cloudflare_api_token')
        .first();

      if (cfToken) {
        await fetch(
          `https://api.cloudflare.com/client/v4/zones/${domain.zone_id}/dns_records/${record.cf_record_id}`,
          {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${cfToken.value}`,
            },
          }
        );
      }
    } catch (error) {
      console.error('Failed to delete Cloudflare DNS record:', error);
    }
  }

  await c.env.DB.prepare('DELETE FROM dns_records WHERE id = ?').bind(recordId).run();

  return c.json({ success: true });
});
