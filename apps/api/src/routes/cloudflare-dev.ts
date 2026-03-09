import { Hono } from 'hono';
import { authMiddleware, adminMiddleware } from '../middleware/auth-dev';

export const cloudflareRoutes = new Hono();

cloudflareRoutes.use('/*', authMiddleware, adminMiddleware);

cloudflareRoutes.get('/zones', async (c) => {
  // Mock Cloudflare zones for development
  return c.json({
    success: true,
    result: [
      { id: 'zone-1', name: 'example.com', status: 'active' },
      { id: 'zone-2', name: 'test.com', status: 'active' },
      { id: 'zone-3', name: 'abc.net', status: 'active' },
    ],
  });
});

cloudflareRoutes.post('/dns/create', async (c) => {
  const { zoneId, type, name, content } = await c.req.json();

  // Mock DNS creation
  return c.json({
    success: true,
    result: {
      id: `dns-${Date.now()}`,
      type,
      name,
      content,
      ttl: 3600,
    },
  });
});
