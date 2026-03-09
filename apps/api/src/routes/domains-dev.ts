import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth-dev';
import { isValidDomain } from '@subdomain-manager/utils';
import { mockDb } from '../db/mock';

export const domainRoutes = new Hono();

domainRoutes.use('/*', authMiddleware);

domainRoutes.post('/apply', async (c) => {
  const user = c.get('user');
  const { prefix, mainDomain } = await c.req.json();

  if (!isValidDomain(prefix)) {
    return c.json({ error: 'Invalid domain prefix' }, 400);
  }

  const fullDomain = `${prefix}.${mainDomain}`;

  const existing = await mockDb.findDomainByName(fullDomain);

  if (existing) {
    return c.json({ error: 'Domain already exists' }, 400);
  }

  const result = await mockDb.createDomain(user.id, fullDomain);

  return c.json({ id: result.meta.last_row_id, domain: fullDomain, status: 'pending' });
});

domainRoutes.get('/list', async (c) => {
  const user = c.get('user');
  const domains = await mockDb.getDomainsByUserId(user.id);

  return c.json(domains);
});

domainRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  const id = parseInt(c.req.param('id'));

  const domain = await mockDb.findDomainById(id);

  if (!domain || domain.user_id !== user.id) {
    return c.json({ error: 'Domain not found' }, 404);
  }

  await mockDb.deleteDomain(id);

  return c.json({ success: true });
});
