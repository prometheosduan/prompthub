import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { drizzle } from 'drizzle-orm/d1';
import { logs } from './db/schema';
import { eq, desc, sql, count } from 'drizzle-orm';
import ui from './ui';

const app = new Hono<{ Bindings: { DB: D1Database } }>();

app.use('/*', cors());

// 首页
app.get('/', ui);

// 记录日志
app.post('/api/logs', async (c) => {
  const body = await c.req.json();
  const db = drizzle(c.env.DB);

  const id = crypto.randomUUID();
  await db.insert(logs).values({
    id,
    prompt: body.prompt,
    response: body.response,
    model: body.model,
    latencyMs: body.latency_ms,
    status: body.status || 'success',
    metadata: body.metadata ? JSON.stringify(body.metadata) : null,
  });

  return c.json({ id, success: true });
});

// 日志列表
app.get('/api/logs', async (c) => {
  const db = drizzle(c.env.DB);
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '10');
  const offset = (page - 1) * limit;

  const result = await db.select().from(logs)
    .orderBy(desc(logs.createdAt))
    .limit(limit)
    .offset(offset);

  const totalResult = await db.select({ count: count() }).from(logs);
  const total = totalResult[0]?.count || 0;

  return c.json({ logs: result, page, limit, total });
});

// 日志详情
app.get('/api/logs/:id', async (c) => {
  const id = c.req.param('id');
  const db = drizzle(c.env.DB);

  const result = await db.select().from(logs).where(eq(logs.id, id));

  if (result.length === 0) {
    return c.json({ error: 'Not found' }, 404);
  }

  return c.json({ log: result[0] });
});

// 统计数据
app.get('/api/stats', async (c) => {
  const db = drizzle(c.env.DB);

  const totalResult = await db.select({ count: count() }).from(logs);
  const total = totalResult[0]?.count || 0;

  const avgResult = await db.select({ avg: sql<number>`avg(${logs.latencyMs})` }).from(logs);
  const avgLatency = avgResult[0]?.avg || 0;

  const byModel = await db.select({
    model: logs.model,
    count: count(),
  }).from(logs).groupBy(logs.model);

  const byStatus = await db.select({
    status: logs.status,
    count: count(),
  }).from(logs).groupBy(logs.status);

  return c.json({
    total,
    avgLatency,
    byModel,
    byStatus,
    trend: [],
  });
});

export default app;
