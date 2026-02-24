# PromptHub

AI 应用可观测性平台 - 日志记录、详情展示、统计

## 技术栈

- **Runtime**: Cloudflare Workers
- **Database**: D1 (SQLite)
- **ORM**: Drizzle ORM
- **API**: Hono
- **Frontend**: HTMX + Tailwind CSS

## 快速开始

```bash
# 安装依赖
npm install

# 初始化 D1 数据库
npx wrangler d1 create prompthub --local
# 将数据库 ID 填入 wrangler.toml

# 本地开发
npm run dev

# 部署
npm run deploy
```

## API

| Method | Path | 描述 |
|--------|------|------|
| POST | /api/logs | 记录日志 |
| GET | /api/logs | 日志列表 |
| GET | /api/logs/:id | 日志详情 |
| GET | /api/stats | 统计数据 |

## 数据模型

```sql
logs (
  id TEXT PRIMARY KEY,
  prompt TEXT NOT NULL,
  response TEXT,
  model TEXT,
  latency_ms INTEGER,
  status TEXT,
  metadata TEXT,
  created_at TEXT
)
```
