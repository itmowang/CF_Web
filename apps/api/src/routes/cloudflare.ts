import { Hono } from 'hono';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
};

export const cloudflareRoutes = new Hono<{ Bindings: Bindings }>();

// Public endpoint - Get enabled domains (no auth required)
cloudflareRoutes.get('/enabled-domains', async (c) => {
  try {
    const domains = await c.env.DB.prepare(
      'SELECT zone_id, domain_name FROM enabled_domains WHERE enabled = 1 ORDER BY domain_name'
    ).all();
    return c.json(domains.results || []);
  } catch (error) {
    console.error('Failed to get enabled domains:', error);
    return c.json([]);
  }
});

cloudflareRoutes.use('/*', authMiddleware, adminMiddleware);

// Get Cloudflare API token from settings
async function getApiToken(db: D1Database): Promise<string | null> {
  const result = await db.prepare("SELECT value FROM settings WHERE key = 'cf_api_token'").first();
  return result?.value as string || null;
}

// Save Cloudflare API token
cloudflareRoutes.post('/token', async (c) => {
  const { token } = await c.req.json();
  
  if (!token) {
    return c.json({ error: 'Token is required' }, 400);
  }

  // Verify token by making a test API call
  try {
    const response = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data: any = await response.json();
    
    if (!data.success) {
      return c.json({ error: 'Invalid Cloudflare API token' }, 400);
    }

    // Save token to database
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      "INSERT INTO settings (key, value, updated_at) VALUES ('cf_api_token', ?, ?) ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = ?"
    ).bind(token, now, token, now).run();

    return c.json({ success: true, message: 'Token saved successfully' });
  } catch (error) {
    return c.json({ error: 'Failed to verify token' }, 500);
  }
});

// Get token status (without exposing the actual token)
cloudflareRoutes.get('/token/status', async (c) => {
  const token = await getApiToken(c.env.DB);
  return c.json({ configured: !!token });
});

// Get Cloudflare zones
cloudflareRoutes.get('/zones', async (c) => {
  const token = await getApiToken(c.env.DB);
  
  if (!token) {
    return c.json({ error: 'Cloudflare API token not configured' }, 400);
  }

  try {
    const response = await fetch('https://api.cloudflare.com/client/v4/zones', {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    return c.json({ error: 'Failed to fetch zones' }, 500);
  }
});

// Get DNS records for a zone
cloudflareRoutes.get('/zones/:zoneId/dns', async (c) => {
  const token = await getApiToken(c.env.DB);
  const zoneId = c.req.param('zoneId');
  
  if (!token) {
    return c.json({ error: 'Cloudflare API token not configured' }, 400);
  }

  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    return c.json({ error: 'Failed to fetch DNS records' }, 500);
  }
});

// Create DNS record
cloudflareRoutes.post('/dns/create', async (c) => {
  const token = await getApiToken(c.env.DB);
  const { zoneId, type, name, content, ttl = 3600 } = await c.req.json();

  if (!token) {
    return c.json({ error: 'Cloudflare API token not configured' }, 400);
  }

  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type, name, content, ttl, proxied: false }),
    });

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    return c.json({ error: 'Failed to create DNS record' }, 500);
  }
});

// Delete DNS record
cloudflareRoutes.delete('/dns/:zoneId/:recordId', async (c) => {
  const token = await getApiToken(c.env.DB);
  const zoneId = c.req.param('zoneId');
  const recordId = c.req.param('recordId');

  if (!token) {
    return c.json({ error: 'Cloudflare API token not configured' }, 400);
  }

  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records/${recordId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    return c.json({ error: 'Failed to delete DNS record' }, 500);
  }
});
