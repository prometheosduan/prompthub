import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const logs = sqliteTable('logs', {
  id: text('id').primaryKey(),
  prompt: text('prompt').notNull(),
  response: text('response'),
  model: text('model'),
  latencyMs: integer('latency_ms'),
  status: text('status'),
  metadata: text('metadata'),
  createdAt: text('created_at').default('datetime("now")'),
});

export type Log = typeof logs.$inferSelect;
export type NewLog = typeof logs.$inferInsert;
