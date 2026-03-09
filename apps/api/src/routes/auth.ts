import { Hono } from 'hono';
import { hashPassword, comparePassword, generateToken } from '@subdomain-manager/utils';
import { isValidEmail, isValidPassword, isValidUsername } from '@subdomain-manager/utils';

type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
};

export const authRoutes = new Hono<{ Bindings: Bindings }>();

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

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ? OR username = ?')
    .bind(email, username)
    .first();

  if (existing) {
    return c.json({ error: 'User already exists' }, 400);
  }

  const hashedPassword = await hashPassword(password);
  const result = await c.env.DB.prepare(
    'INSERT INTO users (username, email, password, role, created_at) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(username, email, hashedPassword, 'user', new Date().toISOString())
    .run();

  const token = generateToken({ id: result.meta.last_row_id, role: 'user' }, c.env.JWT_SECRET);

  return c.json({ token, user: { id: result.meta.last_row_id, username, email, role: 'user' } });
});

authRoutes.post('/login', async (c) => {
  const { email, password } = await c.req.json();

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();

  if (!user || !(await comparePassword(password, user.password as string))) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  const token = generateToken({ id: user.id, role: user.role }, c.env.JWT_SECRET);

  return c.json({
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  });
});
