export function getDemoById(demos, id) {
  return demos.find((demo) => demo.id === id) ?? null;
}

export function formatMetricLabel({ notes, accounts }) {
  return `本批采集笔记数 ${notes} · 本批采集账号数 ${accounts}`;
}

function renderDemo(demo) {
  const steps = document.querySelector('#evidence ol');
  const sample = document.querySelector('#sample code');
  const status = document.querySelector('#demo > p:last-child');

  steps.replaceChildren(...demo.steps.map((step) => {
    const item = document.createElement('li');
    item.textContent = step;
    return item;
  }));
  const metricLabel = formatMetricLabel({
    notes: demo.metrics.notes ?? demo.metrics['demo-1'],
    accounts: demo.metrics.accounts ?? demo.metrics['demo-2']
  });
  sample.textContent = demo.markdownSample;
  status.textContent = `当前展示：${demo.keyword}（本地静态回放）。${metricLabel}`;
}

if (typeof document !== 'undefined') {
  const status = document.querySelector('#demo > p:last-child');

  fetch('./data/demos.json')
    .then((response) => response.ok ? response.json() : Promise.reject(new Error('demo data unavailable')))
    .then((data) => {
      const demos = data.demos;
      document.querySelectorAll('[data-demo-id]').forEach((button) => {
        button.addEventListener('click', () => {
          const demo = getDemoById(demos, button.dataset.demoId);
          if (demo) renderDemo(demo);
        });
      });
      renderDemo(demos[0]);
    })
    .catch(() => {
      status.textContent = '演示数据暂时无法加载。您仍可查看 Agent 的功能、规范和能力边界。';
    });
}
