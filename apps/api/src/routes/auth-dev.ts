import { Hono } from 'hono';
import { hashPassword, comparePassword, generateToken } from '@subdomain-manager/utils';
import { isValidEmail, isValidPassword, isValidUsername } from '@subdomain-manager/utils';
import { mockDb } from '../db/mock';

const JWT_SECRET = 'dev-secret-key-change-in-production';

export const authRoutes = new Hono();

authRoutes.post('/register', async (c) => {
  const { username, email, password } = await c.req.json();

  if (!isValidUsername(username)) {
    return c.json({ error: 'Invalid username' }, 400);
  }
  if (!isValidEmail(email)) {
    return c.json({ error: 'Invalid email' }, 400);
  }
  if (!isValidPassword(password)) {
    return c.json({ error: 'Password must be at least 6 characters' }, 400);
  }

  const existingEmail = await mockDb.findUserByEmail(email);
  const existingUsername = await mockDb.findUserByUsername(username);

  if (existingEmail || existingUsername) {
    return c.json({ error: 'User already exists' }, 400);
  }

  const hashedPassword = await hashPassword(password);
  const result = await mockDb.createUser(username, email, hashedPassword, 'user');

  const token = generateToken({ id: result.meta.last_row_id, role: 'user' }, JWT_SECRET);

  return c.json({ token, user: { id: result.meta.last_row_id, username, email, role: 'user' } });
});

authRoutes.post('/login', async (c) => {
  const { email, password } = await c.req.json();

  const user = await mockDb.findUserByEmail(email);

  if (!user || !(await comparePassword(password, user.password))) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  const token = generateToken({ id: user.id, role: user.role }, JWT_SECRET);

  return c.json({
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  });
});
