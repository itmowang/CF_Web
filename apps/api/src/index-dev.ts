import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authRoutes } from './routes/auth-dev';
import { domainRoutes } from './routes/domains-dev';
import { adminRoutes } from './routes/admin-dev';
import { cloudflareRoutes } from './routes/cloudflare-dev';

const app = new Hono();

app.use('/*', cors());

app.route('/api/auth', authRoutes);
app.route('/api/domains', domainRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/cloudflare', cloudflareRoutes);

app.get('/', (c) => c.json({ message: 'Subdomain Manager API (Dev Mode)', status: 'running' }));

export default app;
