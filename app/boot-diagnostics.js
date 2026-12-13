'use strict';
/* ReMind boot diagnostics. Loaded before every app module. */
(() => {
  const state = window.__remindBoot = {
    stage: 'boot-diagnostics-loaded',
    startedAt: Date.now(),
    rendererReady: false,
    errors: [],
    mark(stage) { this.stage = String(stage || 'unknown'); }
  };
  function showFailure(title, detail) {
    const target = document.getElementById('content');
    if (!target) return;
    const panel = document.createElement('section');
    panel.className = 'panel boot-diagnostic-panel';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const message = document.createElement('p');
    message.textContent = 'ReMind chưa thể dựng giao diện. Dữ liệu flashcard chưa bị xóa. Hãy chụp màn hình phần lỗi này để kiểm tra.';
    const stage = document.createElement('p');
    stage.className = 'boot-diagnostic-stage';
    stage.textContent = 'Giai đoạn khởi động cuối cùng: ' + state.stage;
    const pre = document.createElement('pre');
    pre.textContent = String(detail || 'Không có thông tin lỗi.');
    const retry = document.createElement('button');
    retry.className = 'primary-btn';
    retry.textContent = 'Thử tải lại giao diện';
    retry.addEventListener('click', () => window.location.reload());
    panel.append(heading, message, stage, pre, retry);
    target.replaceChildren(panel);
  }
  function recordError(kind, detail) {
    const item = { kind, detail: String(detail || 'Unknown error'), stage: state.stage, at: new Date().toISOString() };
    state.errors.push(item);
    if (state.errors.length > 10) state.errors.shift();
    console.error('[ReMind boot diagnostics]', item);
    showFailure('Lỗi khởi động ReMind', item.kind + ': ' + item.detail);
  }
  window.addEventListener('error', event => {
    if (event.target && event.target !== window && event.target.tagName === 'SCRIPT') {
      recordError('Không tải được JavaScript', event.target.src || event.target.getAttribute('src'));
      return;
    }
    const location = event.filename ? ' (' + event.filename + ':' + event.lineno + ':' + event.colno + ')' : '';
    recordError('JavaScript error', (event.message || 'Uncaught error') + location + (event.error?.stack ? '\n' + event.error.stack : ''));
  }, true);
  window.addEventListener('unhandledrejection', event => {
    const reason = event.reason?.stack || event.reason?.message || event.reason;
    recordError('Unhandled promise rejection', reason);
  });
  document.addEventListener('DOMContentLoaded', () => {
    window.setTimeout(() => {
      if (state.rendererReady) return;
      const scripts = Array.from(document.scripts).map(script => script.getAttribute('src')).filter(Boolean);
      const detail = state.errors.length
        ? state.errors.map(error => error.kind + ': ' + error.detail).join('\n\n')
        : 'Không ghi nhận exception toàn cục. renderer.js chưa đánh dấu render hoàn tất.\nScripts: ' + scripts.join(', ');
      showFailure('ReMind khởi động chưa hoàn tất', detail);
    }, 1800);
  });
})();
