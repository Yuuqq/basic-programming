(function () {
  'use strict';
  if (window.__BP_BACK_BAR__) return;
  window.__BP_BACK_BAR__ = true;

  var scriptEl = document.currentScript || document.querySelector('script[src*="back-bar.js"]');
  var groupLabel = (scriptEl && scriptEl.getAttribute('data-group')) || '期末作品';
  var homeHref = (scriptEl && scriptEl.getAttribute('data-home')) || '../index.html';

  function mount() {
    if (!document.body || document.getElementById('bp-showcase-backbar')) return;

    var wrap = document.createElement('div');
    wrap.id = 'bp-showcase-backbar';
    wrap.setAttribute('aria-label', '返回课程展厅导航');
    wrap.style.cssText = [
      'position:fixed',
      'left:16px',
      'bottom:16px',
      'z-index:2147483647',
      'display:inline-flex',
      'align-items:center',
      'gap:8px',
      'padding:7px 12px',
      'border-radius:999px',
      'background:rgba(15,23,42,0.88)',
      'color:#f8fafc',
      'border:1px solid rgba(16,185,129,0.45)',
      'box-shadow:0 8px 24px rgba(0,0,0,0.28)',
      'backdrop-filter:blur(10px)',
      '-webkit-backdrop-filter:blur(10px)',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',
      'font-size:13px',
      'line-height:1.2',
      'user-select:none'
    ].join(';');

    var link = document.createElement('a');
    link.href = homeHref;
    link.textContent = '← 返回作品展厅 · ' + groupLabel;
    link.style.cssText = [
      'color:#6ee7b7',
      'text-decoration:none',
      'font-weight:600',
      'white-space:nowrap',
      'display:inline-flex',
      'align-items:center',
      'gap:4px'
    ].join(';');
    link.onmouseenter = function () { link.style.color = '#ffffff'; };
    link.onmouseleave = function () { link.style.color = '#6ee7b7'; };

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.title = '收起悬浮条';
    closeBtn.setAttribute('aria-label', '收起返回展厅按钮');
    closeBtn.textContent = '×';
    closeBtn.style.cssText = [
      'background:rgba(255,255,255,0.12)',
      'border:none',
      'color:#cbd5e1',
      'width:20px',
      'height:20px',
      'border-radius:50%',
      'cursor:pointer',
      'font-size:14px',
      'line-height:20px',
      'padding:0',
      'text-align:center',
      'flex-shrink:0'
    ].join(';');

    var collapsed = false;
    closeBtn.onclick = function () {
      collapsed = !collapsed;
      if (collapsed) {
        link.style.display = 'none';
        closeBtn.textContent = '展';
        closeBtn.title = '展开返回展厅按钮';
        wrap.style.padding = '5px';
      } else {
        link.style.display = 'inline-flex';
        closeBtn.textContent = '×';
        closeBtn.title = '收起悬浮条';
        wrap.style.padding = '7px 12px';
      }
    };

    wrap.appendChild(link);
    wrap.appendChild(closeBtn);
    document.body.appendChild(wrap);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
