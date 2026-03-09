import { Hono } from 'hono';
import { authMiddleware, adminMiddleware } from '../middleware/auth-dev';
import { generateToken } from '@subdomain-manager/utils';
import { mockDb } from '../db/mock';

const JWT_SECRET = 'dev-secret-key-change-in-production';

export const adminRoutes = new Hono();

adminRoutes.use('/*', authMiddleware, adminMiddleware);

adminRoutes.get('/stats', async (c) => {
  const userCount = await mockDb.getUserCount();
  const domainCount = await mockDb.getDomainCount();
  const pendingCount = await mockDb.getPendingCount();

  return c.json({
    users: userCount,
    domains: domainCount,
    pending: pendingCount,
  });
});

adminRoutes.get('/domains/pending', async (c) => {
  const domains = await mockDb.getPendingDomains();
  return c.json(domains);
});

adminRoutes.post('/domains/:id/approve', async (c) => {
  const id = parseInt(c.req.param('id'));
  const domain = await mockDb.findDomainById(id);

  if (!domain) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  await mockDb.updateDomainStatus(id, 'approved');

  return c.json({ success: true });
});

adminRoutes.post('/domains/:id/reject', async (c) => {
  const id = parseInt(c.req.param('id'));
  await mockDb.updateDomainStatus(id, 'rejected');
  return c.json({ success: true });
});

adminRoutes.get('/users', async (c) => {
  const users = await mockDb.getAllUsers();
  return c.json(users);
});

adminRoutes.post('/users/:id/login-as', async (c) => {
  const id = parseInt(c.req.param('id'));
  const user = await mockDb.findUserById(id);

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  const token = generateToken({ id: user.id, role: user.role }, JWT_SECRET);
  return c.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
});
