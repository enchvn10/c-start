/* C·START 通用 UI 工具：图标、转义、C 代码高亮、代码块、进度环、Toast */
(function () {
  const CUI = (window.CUI = window.CUI || {});

  CUI.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  };

  CUI.icon = function (name, cls) {
    return '<svg class="' + (cls || 'icon') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  };

  const KEYWORDS = /\b(if|else|for|while|do|switch|case|default|break|continue|return|goto|sizeof|typedef|struct|union|enum|static|extern|const|volatile|register|inline)\b/g;
  const TYPES = /\b(int|char|float|double|void|long|short|unsigned|signed|size_t|FILE|bool)\b/g;
  const FUNCS = /\b(printf|scanf|getchar|putchar|puts|fgets|fputs|fopen|fclose|fprintf|fscanf|fread|fwrite|fabs|sqrt|pow|strlen|strcpy|strncpy|strcat|strcmp|strcspn|snprintf|malloc|calloc|free|rand|srand|time)\b/g;

  CUI.highlightC = function (code) {
    let out = CUI.esc(code);
    // 先处理注释、字符串、预处理指令，再处理关键字，避免互相嵌套
    const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(^[ \t]*#[^\n]*)|(\b\d+(?:\.\d+)?\b)/gm;
    out = out.replace(re, function (m, comment, str, pre, num) {
      if (comment) return '<span class="tok-com">' + comment + '</span>';
      if (str) return '<span class="tok-str">' + str + '</span>';
      if (pre) return '<span class="tok-pre">' + pre + '</span>';
      if (num) return '<span class="tok-num">' + num + '</span>';
      return m;
    });
    // 关键字/类型/函数只在非标签文本上替换：用占位方式避免破坏 span 属性
    const parts = out.split(/(<span class="tok-(?:com|str|pre|num)">[\s\S]*?<\/span>)/g);
    out = parts
      .map(function (part) {
        if (part.indexOf('<span class="tok-') === 0) return part;
        return part
          .replace(TYPES, '<span class="tok-type">$1</span>')
          .replace(KEYWORDS, '<span class="tok-kw">$1</span>')
          .replace(FUNCS, '<span class="tok-fn">$1</span>');
      })
      .join('');
    return out;
  };

  CUI.codeBlock = function (code, opts) {
    opts = opts || {};
    return (
      '<div class="code">' +
      '<div class="code-head">' +
      '<span class="code-lang">C</span>' +
      (opts.title ? '<span class="code-title">' + CUI.esc(opts.title) + '</span>' : '') +
      '<div class="code-actions">' +
      '<button class="code-btn" data-action="copy-code-block" title="复制代码" aria-label="复制代码">' + CUI.icon('copy') + '</button>' +
      '</div></div>' +
      '<pre><code>' + CUI.highlightC(code) + '</code></pre>' +
      (opts.output != null && opts.output !== ''
        ? '<div class="code-output"><b>' + CUI.esc(opts.outputLabel || '输出') + '</b><span>' + CUI.esc(opts.output) + '</span></div>'
        : '') +
      '</div>'
    );
  };

  CUI.ring = function (pct, size) {
    pct = Math.max(0, Math.min(100, Number(pct) || 0));
    const s = size || 74;
    const r = 34;
    const c = 2 * Math.PI * r;
    const off = c * (1 - pct / 100);
    return (
      '<div class="ring" style="width:' + s + 'px;height:' + s + 'px">' +
      '<svg viewBox="0 0 80 80" width="' + s + '" height="' + s + '">' +
      '<circle class="track" cx="40" cy="40" r="' + r + '"></circle>' +
      '<circle class="value" cx="40" cy="40" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>' +
      '</svg><span>' + Math.round(pct) + '%</span></div>'
    );
  };

  CUI.bar = function (pct, cls) {
    return '<div class="bar ' + (cls || '') + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>';
  };

  CUI.typeBadge = function (type) {
    const t = (window.CSTART.TYPES || {})[type] || { label: type, cls: 'type-code', icon: 'code' };
    return '<span class="type-badge ' + t.cls + '">' + CUI.icon(t.icon, 'icon') + t.label + '</span>';
  };

  CUI.diffDots = function (level) {
    let s = '<span class="diff" title="难度 ' + level + '/3">';
    for (let i = 1; i <= 3; i++) s += '<i class="' + (i <= level ? 'on' : '') + '"></i>';
    return s + '</span>';
  };

  CUI.toast = function (msg, kind) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const div = document.createElement('div');
    div.className = 'toast ' + (kind || '');
    div.innerHTML = CUI.icon(kind === 'bad' ? 'alert' : kind === 'ok' ? 'check' : 'info') + '<span>' + CUI.esc(msg) + '</span>';
    box.appendChild(div);
    setTimeout(function () {
      div.classList.add('out');
      setTimeout(function () { div.remove(); }, 220);
    }, 3200);
  };

  CUI.normalizeOut = function (s) {
    return String(s == null ? '' : s)
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map(function (line) { return line.replace(/[ \t]+$/, ''); })
      .join('\n')
      .replace(/\n+$/, '');
  };

  CUI.normalizeBlank = function (s) {
    return String(s == null ? '' : s).trim().replace(/\s+/g, '');
  };

  CUI.formatDate = function (ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) {
      return '今天 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  };

  CUI.debounce = function (fn, wait) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, wait);
    };
  };

  CUI.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { CUI.toast('已复制到剪贴板', 'ok'); });
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      CUI.toast('已复制到剪贴板', 'ok');
    } catch (e) {
      CUI.toast('复制失败，请手动选择复制', 'bad');
    }
    ta.remove();
    return Promise.resolve();
  };
})();
