import { HtmlEscapedString } from 'hono/html';

const ui = (c: any): HtmlEscapedString => c.html(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PromptHub - AI 可观测性</title>
  <script src="https://unpkg.com/htmx.org@1.9.10"></script>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
  <div class="max-w-6xl mx-auto p-6">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">PromptHub</h1>

    <div class="grid grid-cols-4 gap-4 mb-8">
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="text-sm text-gray-500">总调用量</div>
        <div class="text-2xl font-bold" hx-get="/api/stats" hx-trigger="load" hx-swap="innerHTML" id="total-count">-</div>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="text-sm text-gray-500">平均延迟</div>
        <div class="text-2xl font-bold" id="avg-latency">-</div>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="text-sm text-gray-500">成功率</div>
        <div class="text-2xl font-bold" id="success-rate">-</div>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="text-sm text-gray-500">模型数</div>
        <div class="text-2xl font-bold" id="model-count">-</div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow mb-8">
      <div class="p-4 border-b">
        <h2 class="text-lg font-semibold">最近日志</h2>
      </div>
      <div hx-get="/api/logs" hx-trigger="load, every 30s" hx-swap="innerHTML" id="logs-list">
        <div class="p-4 text-gray-500">加载中...</div>
      </div>
    </div>
  </div>

  <script>
    htmx.onLoad(function() {
      htmx.ajax('GET', '/api/stats', { target: '#stats-root', swap: 'innerHTML' });
    });

    // 更新统计显示
    document.body.addEventListener('htmx:afterSwap', function(e) {
      if (e.detail.target.id === 'stats-data') {
        const data = JSON.parse(e.detail.target.textContent);
        document.getElementById('total-count').textContent = data.total;
        document.getElementById('avg-latency').textContent = Math.round(data.avgLatency) + 'ms';

        const successItem = data.byStatus.find(s => s.status === 'success');
        const successCount = successItem ? successItem.count : 0;
        const rate = data.total > 0 ? Math.round(successCount / data.total * 100) : 0;
        document.getElementById('success-rate').textContent = rate + '%';

        document.getElementById('model-count').textContent = data.byModel.length;
      }
    });
  </script>
</body>
</html>`);

export default ui;
