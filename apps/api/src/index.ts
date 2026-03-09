import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authRoutes } from './routes/auth';
import { domainRoutes } from './routes/domains';
import { adminRoutes } from './routes/admin';
import { cloudflareRoutes } from './routes/cloudflare';

type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

app.route('/api/auth', authRoutes);
app.route('/api/domains', domainRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/cloudflare', cloudflareRoutes);

app.get('/', (c) => c.json({ message: 'Subdomain Manager API' }));

export default app;
