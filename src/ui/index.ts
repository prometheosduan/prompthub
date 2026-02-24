import { HtmlEscapedString } from 'hono/html';

const ui = (c: any): HtmlEscapedString => c.html(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PromptHub</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #f0f0f0; padding: 20px; }
    .container { max-width: 900px; margin: 0 auto; }
    h1 { color: #333; }
    .stats { display: flex; gap: 20px; margin: 20px 0; }
    .stat { background: white; padding: 20px; border-radius: 8px; flex: 1; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .stat .label { color: #666; font-size: 14px; }
    .stat .value { font-size: 28px; font-weight: bold; color: #222; }
    .card { background: white; border-radius: 8px; padding: 20px; margin: 20px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .card h2 { margin: 0 0 15px 0; font-size: 18px; color: #333; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #eee; }
    th { color: #666; font-weight: normal; font-size: 12px; }
    .status { padding: 3px 8px; border-radius: 4px; font-size: 12px; }
    .status.success { background: #d1fae5; color: #065f46; }
    .status.error { background: #fee2e2; color: #991b1b; }
    .mono { font-family: monospace; color: #666; }
    .input-row { display: flex; gap: 10px; margin-bottom: 10px; }
    .input-row input { flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
    .input-row button { padding: 8px 20px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; }
    pre { background: #1e1e1e; color: #4ec9b0; padding: 15px; border-radius: 6px; overflow-x: auto; font-size: 13px; line-height: 1.5; }
    .error-msg { color: #dc2626; padding: 20px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <h1>PromptHub</h1>
    <p style="color:#666;">AI 调用日志</p>

    <div class="stats">
      <div class="stat">
        <div class="label">总调用量</div>
        <div class="value" id="total">-</div>
      </div>
      <div class="stat">
        <div class="label">平均延迟</div>
        <div class="value" id="latency">-</div>
      </div>
      <div class="stat">
        <div class="label">成功率</div>
        <div class="value" id="rate">-</div>
      </div>
    </div>

    <div class="card">
      <h2>最近日志</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>状态</th>
            <th>模型</th>
            <th>延迟</th>
            <th>Prompt</th>
          </tr>
        </thead>
        <tbody id="logs">
          <tr><td colspan="5" style="text-align:center;color:#999;">加载中...</td></tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>测试添加</h2>
      <div class="input-row">
        <input type="text" id="prompt" placeholder="prompt">
        <input type="text" id="response" placeholder="response">
        <input type="text" id="model" placeholder="模型" value="gpt-4">
        <button onclick="addLog()">添加</button>
      </div>
    </div>

    <div class="card">
      <h2>SDK</h2>
      <pre id="sdk"></pre>
    </div>
  </div>

  <script>
    function $(id) { return document.getElementById(id); }

    async function loadStats() {
      try {
        var r = await fetch('/api/stats');
        var d = await r.json();
        $('total').textContent = d.total || 0;
        $('latency').textContent = Math.round(d.avgLatency || 0) + 'ms';
        var sc = d.byStatus && d.byStatus.find(function(s) { return s.status === 'success'; });
        var scnt = sc ? sc.count : 0;
        $('rate').textContent = d.total > 0 ? Math.round(scnt / d.total * 100) + '%' : '0%';
      } catch(e) {
        $('total').textContent = 'Error';
      }
    }

    async function loadLogs() {
      try {
        var r = await fetch('/api/logs?limit=20');
        var d = await r.json();
        if (!d.logs || d.logs.length === 0) {
          $('logs').innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;">暂无数据</td></tr>';
          return;
        }
        var html = '';
        for (var i = 0; i < d.logs.length; i++) {
          var log = d.logs[i];
          var sid = log.id.substring(0, 8);
          var st = log.status === 'success' ? 'success' : 'error';
          var model = log.model || '-';
          var lat = log.latencyMs ? log.latencyMs + 'ms' : '-';
          var pr = (log.prompt || '').substring(0, 40);
          html += '<tr><td class="mono">' + sid + '</td><td><span class="status ' + st + '">' + (log.status || 'success') + '</span></td><td>' + model + '</td><td>' + lat + '</td><td class="mono" title="' + (log.prompt || '') + '">' + pr + '</td></tr>';
        }
        $('logs').innerHTML = html;
      } catch(e) {
        $('logs').innerHTML = '<tr><td colspan="5" class="error-msg">Error: ' + e.message + '</td></tr>';
      }
    }

    async function addLog() {
      var p = $('prompt').value;
      if (!p) { alert('请输入 prompt'); return; }
      await fetch('/api/logs', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          prompt: p,
          response: $('response').value,
          model: $('model').value || 'gpt-4',
          latency_ms: Math.floor(Math.random() * 2000) + 500
        })
      });
      $('prompt').value = '';
      $('response').value = '';
      loadStats();
      loadLogs();
    }

    $('sdk').textContent = "await fetch('/api/logs', {\n" +
      "  method: 'POST',\n" +
      "  headers: {'Content-Type': 'application/json'},\n" +
      "  body: JSON.stringify({\n" +
      "    prompt: 'your prompt',\n" +
      "    response: 'AI response',\n" +
      "    model: 'gpt-4',\n" +
      "    latency_ms: 1500\n" +
      "  })\n" +
      "});";

    loadStats();
    loadLogs();
  </script>
</body>
</html>`);

export default ui;
