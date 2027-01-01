/* C·START 应用主逻辑 */
(function () {
  'use strict';

  const D = window.CSTART;
  // 按周稳定排序：数据文件里新增的知识点和练习追加在末尾，这里统一按学习顺序展示
  const KNOWLEDGE = D.KNOWLEDGE.slice().sort(function (a, b) { return a.week - b.week; });
  const EXERCISES = D.EXERCISES.slice().sort(function (a, b) { return a.week - b.week; });
  const WEEKS = D.WEEKS;
  const CATEGORIES = D.CATEGORIES;
  const TYPES = D.TYPES;
  const LEVELS = D.LEVELS;
  const CRAM = D.CRAM || { modules: [], plan: [], cheats: [], papers: [], finalCheck: [] };
  const CRAM_MODULES = CRAM.modules || [];

  const K = new Map(KNOWLEDGE.map(function (k) { return [k.id, k]; }));
  const E = new Map(EXERCISES.map(function (e) { return [e.id, e]; }));
  const CM = new Map(CRAM_MODULES.map(function (m) { return [m.id, m]; }));
  const CAT = new Map(CATEGORIES.map(function (c) { return [c.id, c]; }));
  const WEEK = new Map(WEEKS.map(function (w) { return [w.n, w]; }));

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const esc = window.CUI.esc;
  const icon = window.CUI.icon;

  const view = document.getElementById('view');
  const DEFAULT_CODE = '#include <stdio.h>\n\nint main(void) {\n    // 在这里写代码\n    return 0;\n}\n';

  /* ============================ 状态 ============================ */
  function loadState() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(D.STORAGE_KEY) || 'null'); } catch (e) { saved = null; }
    const base = { read: {}, ex: {}, codes: {}, last: null, days: {}, cram: { done: {}, checks: {} } };
    if (!saved || typeof saved !== 'object') return base;
    const rawCram = saved.cram && typeof saved.cram === 'object' ? saved.cram : {};
    return {
      read: saved.read && typeof saved.read === 'object' ? saved.read : {},
      ex: saved.ex && typeof saved.ex === 'object' ? saved.ex : {},
      codes: saved.codes && typeof saved.codes === 'object' ? saved.codes : {},
      last: saved.last && typeof saved.last === 'object' ? saved.last : null,
      days: saved.days && typeof saved.days === 'object' ? saved.days : {},
      cram: {
        done: rawCram.done && typeof rawCram.done === 'object' ? rawCram.done : {},
        checks: rawCram.checks && typeof rawCram.checks === 'object' ? rawCram.checks : {}
      }
    };
  }
  let store = loadState();
  const filters = {
    knowledge: { cat: 'all', q: '' },
    practice: { week: 'all', type: 'all', status: 'all', q: '' }
  };
  const sessionHints = {};
  const revealedAnswers = {};
  let judge = { status: 'checking', gcc: '', gccVersion: '', reason: '' };
  let running = false;
  let quotaWarned = false;

  function persist() {
    try {
      localStorage.setItem(D.STORAGE_KEY, JSON.stringify(store));
      window.__cstartLastSaved = Date.now();
      return true;
    } catch (e) {
      return false;
    }
  }

  function captureDraft() {
    const editor = document.getElementById('code-input');
    const run = document.getElementById('run-btn');
    const exercise = run && E.get(run.getAttribute('data-id'));
    if (!editor || !exercise || exercise.type !== 'code') return;
    if (editor.value !== codeFor(exercise)) {
      store.codes[exercise.id] = editor.value;
    } else if (store.codes[exercise.id] != null && editor.value === defaultCode(exercise)) {
      // 手动把代码改回了初始模样：清掉旧草稿，避免下次又冒出旧代码
      delete store.codes[exercise.id];
    }
  }

  function saveProgress(showToast) {
    captureDraft();
    const ok = persist();
    if (ok) {
      const editor = document.getElementById('editor');
      if (editor) editor.classList.remove('dirty');
    }
    refreshChrome();
    if (showToast !== false) window.CUI.toast(ok ? '学习进度和作业已保存到本机' : '保存失败：浏览器存储不可用，请先导出备份', ok ? 'ok' : 'bad');
    return ok;
  }

  function exportProgress() {
    saveProgress(false);
    const payload = {
      app: 'C·START',
      version: 1,
      exportedAt: new Date().toISOString(),
      state: store
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cstart-学习进度-' + dayKey() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    window.CUI.toast('已导出作业和学习进度文件', 'ok');
  }

  function importProgress() {
    const input = document.getElementById('progress-file');
    if (input) { input.value = ''; input.click(); }
  }

  function validateBackup(raw) {
    const isMap = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };
    if (!isMap(raw) || raw.app !== 'C·START' || raw.version !== 1 || !isMap(raw.state)) throw Error('format');
    const src = raw.state;
    if (![src.read, src.ex, src.codes, src.days].every(isMap)) throw Error('state');
    const restored = { read: {}, ex: {}, codes: {}, days: {}, last: null, cram: { done: {}, checks: {} } };
    const number = function (v) { return Number.isSafeInteger(v) && v >= 0; };
    for (const [id, value] of Object.entries(src.read)) {
      if (!number(value)) throw Error('read');
      if (K.has(id) && value) restored.read[id] = value;
    }
    for (const [id, value] of Object.entries(src.codes)) {
      if (typeof value !== 'string') throw Error('code');
      const exercise = E.get(id);
      if (exercise && exercise.type === 'code') restored.codes[id] = value;
    }
    for (const [id, p] of Object.entries(src.ex)) {
      if (!isMap(p) || !['solved', 'wrong'].includes(p.status) || !number(p.attempts)) throw Error('exercise');
      const record = { status: p.status, attempts: p.attempts };
      for (const field of ['lastAt', 'solvedAt', 'wrongAt']) {
        if (p[field] === undefined) continue;
        if (!number(p[field]) || p[field] > 8640000000000000) throw Error('timestamp');
        record[field] = p[field];
      }
      if (p.usedAnswer === true) record.usedAnswer = true;
      if (p.lastFailTest !== undefined) {
        if (!number(p.lastFailTest) || p.lastFailTest > 999) throw Error('exercise');
        record.lastFailTest = p.lastFailTest;
      }
      if (E.has(id)) restored.ex[id] = record;
    }
    for (const [day, value] of Object.entries(src.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || value !== 1) throw Error('days');
      restored.days[day] = 1;
    }
    if (src.cram && isMap(src.cram)) {
      for (const [id, value] of Object.entries(src.cram.done || {})) {
        if (value === true && CM.has(id)) restored.cram.done[id] = true;
      }
      for (const [key, value] of Object.entries(src.cram.checks || {})) {
        if (value === true && /^[\w-]+\|\d+$/.test(key) && CM.has(key.split('|')[0])) restored.cram.checks[key] = true;
      }
    }
    const last = src.last;
    if (isMap(last) && number(last.at) && ((last.type === 'knowledge' && K.has(last.id)) || (last.type === 'practice' && E.has(last.id)))) {
      restored.last = { type: last.type, id: last.id, at: last.at };
    }
    return restored;
  }

  async function handleProgressFile(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    let restored;
    try {
      if (file.size > 16 * 1024 * 1024) throw Error('size');
      restored = validateBackup(JSON.parse(await file.text()));
    } catch (e) {
      window.CUI.toast('导入失败：请选择本学习站导出的有效 JSON 备份', 'bad');
      return;
    }
    if (!window.confirm('导入会替换当前浏览器里的学习进度和作业代码。如需保留现有记录，请先取消并导出备份。确定继续吗？')) return;
    const previous = store;
    store = restored;
    if (!persist()) {
      store = previous;
      window.CUI.toast('导入未保存，当前记录没有被替换', 'bad');
      return;
    }
    Object.keys(sessionHints).forEach(function (id) { delete sessionHints[id]; });
    if (location.hash === '#/') route();
    else location.hash = '#/';
    window.CUI.toast('已恢复学习进度和作业代码', 'ok');
  }

  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }

  function bumpDay() {
    store.days[dayKey()] = 1;
    persist();
  }

  function streakDays() {
    let d = new Date();
    if (!store.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (store.days[dayKey(d)]) {
      n++;
      d.setDate(d.getDate() - 1);
      if (n > 3650) break;
    }
    return n;
  }

  function statusOf(eid) {
    const p = store.ex[eid];
    return p && p.status ? p.status : 'todo';
  }

  function readCount() {
    return Object.keys(store.read).filter(function (id) { return K.has(id); }).length;
  }

  function solvedExercises() {
    return EXERCISES.filter(function (e) { return statusOf(e.id) === 'solved'; });
  }

  function wrongExercises() {
    return EXERCISES.filter(function (e) { return statusOf(e.id) === 'wrong'; });
  }

  function overallPct() {
    const r = readCount() / KNOWLEDGE.length;
    const s = solvedExercises().length / EXERCISES.length;
    return Math.round((r * 0.4 + s * 0.6) * 100);
  }

  function weekStats(n) {
    const list = EXERCISES.filter(function (e) { return e.week === n; });
    const done = list.filter(function (e) { return statusOf(e.id) === 'solved'; }).length;
    return { total: list.length, solved: done, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
  }

  function currentWeek() {
    for (let i = 0; i < WEEKS.length; i++) {
      if (EXERCISES.some(function (e) { return e.week === WEEKS[i].n && statusOf(e.id) !== 'solved'; })) return WEEKS[i];
    }
    return WEEKS[WEEKS.length - 1];
  }

  function nextExercise() {
    const cw = currentWeek();
    return (
      EXERCISES.find(function (e) { return e.week === cw.n && statusOf(e.id) !== 'solved'; }) ||
      EXERCISES.find(function (e) { return statusOf(e.id) !== 'solved'; }) ||
      null
    );
  }

  function recordResult(eid, ok, extra) {
    const p = store.ex[eid] || { attempts: 0 };
    p.attempts = (p.attempts || 0) + 1;
    p.lastAt = Date.now();
    if (ok) {
      p.status = 'solved';
      p.solvedAt = p.solvedAt || Date.now();
      if (revealedAnswers[eid]) p.usedAnswer = true;
      else if (p.usedAnswer === undefined) p.usedAnswer = false;
      delete p.lastFailTest;
    } else if (p.status !== 'solved') {
      p.status = 'wrong';
      p.wrongAt = Date.now();
      if (extra && extra.failedTest) p.lastFailTest = extra.failedTest;
    }
    store.ex[eid] = p;
    bumpDay();
    persist();
    refreshChrome();
    updateSideStatus(eid);
  }

  function markRead(kid) {
    if (!K.has(kid)) return;
    if (!store.read[kid]) {
      store.read[kid] = Date.now();
      bumpDay();
      persist();
      refreshChrome();
      window.CUI.toast('知识点已标记为读过 +1', 'ok');
      const btn = $('[data-action="mark-read"]');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = icon('check') + '已读';
      }
    }
  }

  function setLast(type, id) {
    store.last = { type: type, id: id, at: Date.now() };
    persist();
  }

  /* ============================ 顶部/侧栏 ============================ */
  function refreshChrome() {
    const rc = readCount();
    const sc = solvedExercises().length;
    const wc = wrongExercises().length;

    const kBadge = document.getElementById('nav-k-count');
    const eBadge = document.getElementById('nav-e-count');
    const wBadge = document.getElementById('nav-w-count');
    if (kBadge) { kBadge.textContent = String(KNOWLEDGE.length - rc); kBadge.title = rc + ' / ' + KNOWLEDGE.length + ' 已读'; }
    if (eBadge) { eBadge.textContent = String(EXERCISES.length - sc); eBadge.title = sc + ' / ' + EXERCISES.length + ' 已通关'; }
    if (wBadge) {
      wBadge.textContent = String(wc);
      wBadge.hidden = wc === 0;
    }
    const cramDone = CRAM_MODULES.filter(function (m) { return store.cram.done[m.id]; }).length;
    const cramBadge = document.getElementById('nav-cram-count');
    if (cramBadge) {
      cramBadge.textContent = cramDone + '/' + CRAM_MODULES.length;
      cramBadge.title = cramDone + ' / ' + CRAM_MODULES.length + ' 个速成专题已掌握';
    }

    const saveButton = document.querySelector('[data-action="save-progress"]');
    if (saveButton && window.__cstartLastSaved) saveButton.title = '上次保存：' + window.CUI.formatDate(window.__cstartLastSaved);

    const streak = document.getElementById('streak-chip');
    if (streak) streak.innerHTML = icon('flame') + '<b>' + streakDays() + '</b>';

    const goal = document.getElementById('sidebar-goal');
    if (goal) {
      if (parseRoute().parts[0] === 'cram' && CRAM_MODULES.length) {
        const totalChecks = CRAM_MODULES.reduce(function (s, m) { return s + (m.checks || []).length; }, 0);
        const doneChecks = Object.keys(store.cram.checks).length;
        const pct = Math.round((cramDone / CRAM_MODULES.length) * 100);
        goal.innerHTML =
          '<div class="sg-head"><span>期末冲刺</span><b>' + pct + '%</b></div>' +
          '<div class="sg-title">期末周突击速成</div>' +
          '<div class="sg-sub">' + cramDone + ' / ' + CRAM_MODULES.length + ' 个专题已掌握 · 自测 ' + doneChecks + '/' + totalChecks + '</div>' +
          window.CUI.bar(pct);
      } else {
        const w = currentWeek();
        const ws = weekStats(w.n);
        goal.innerHTML =
          '<div class="sg-head"><span>本周目标</span><b>' + ws.pct + '%</b></div>' +
          '<div class="sg-title">第 ' + w.n + ' 周 · ' + esc(w.title) + '</div>' +
          '<div class="sg-sub">' + ws.solved + ' / ' + ws.total + ' 道练习已通关</div>' +
          window.CUI.bar(ws.pct);
      }
    }

    const dot = document.getElementById('judge-dot');
    const txt = document.getElementById('judge-text');
    if (dot && txt) {
      dot.className = 'status-dot ' + (judge.status === 'online' ? 'ok' : judge.status === 'checking' ? '' : 'bad');
      const gccVer = (String(judge.gccVersion || '').match(/\d+\.\d+\.\d+/) || [])[0];
      txt.textContent =
        judge.status === 'online'
          ? '判题服务已连接 · gcc ' + (gccVer || '')
          : judge.status === 'checking'
            ? '正在检测编译器…'
            : judge.reason || '离线模式';
    }
    applyJudgeToPage();
  }

  function setCrumbs(items) {
    const box = document.getElementById('crumbs');
    if (!box) return;
    box.innerHTML = items
      .map(function (it, i) {
        const last = i === items.length - 1;
        const label = esc(it.label);
        const body = last ? '<span class="here">' + label + '</span>' : '<a href="' + it.href + '">' + label + '</a>';
        return body;
      })
      .join('<span class="sep">/</span>');
  }

  function setActiveNav(name) {
    $$('.nav-item').forEach(function (a) {
      const on = a.getAttribute('data-route') === name;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function setDocumentTitle(label) {
    document.title = label ? label + ' · C·START' : 'C·START · C 语言学习站';
  }

  /* ============================ 路由 ============================ */
  let cleanup = [];

  function parseRoute() {
    let raw = location.hash.replace(/^#\/?/, '');
    const qi = raw.indexOf('?');
    const query = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : '');
    const parts = (qi >= 0 ? raw.slice(0, qi) : raw).split('/').filter(Boolean);
    return { parts: parts, query: query };
  }

  function route() {
    cleanup.forEach(function (fn) { try { fn(); } catch (e) {} });
    cleanup = [];
    closeSearch();
    closeSidebar();

    const r = parseRoute();
    const root = r.parts[0] || 'home';
    let html = '';
    let nav = 'home';
    let crumbs = [{ label: '学习台', href: '#/' }];
    let after = null;

    if (root === 'knowledge' && r.parts[1]) {
      const k = K.get(r.parts[1]);
      if (!k) {
        html = notFound('知识点不存在', '它可能已经被移动，去知识索引里找找。');
        nav = 'knowledge';
        crumbs = [{ label: '知识索引', href: '#/knowledge' }, { label: '未找到' }];
      } else {
        setLast('knowledge', k.id);
        html = knowledgeDetailHTML(k);
        nav = 'knowledge';
        crumbs = [{ label: '知识索引', href: '#/knowledge' }, { label: k.title }];
        after = function () { setupToc(); };
      }
    } else if (root === 'knowledge') {
      const cat = r.query.get('cat');
      filters.knowledge.cat = cat && CAT.has(cat) ? cat : 'all';
      html = knowledgePageHTML();
      nav = 'knowledge';
      crumbs = [{ label: '知识索引' }];
      after = setupKnowledgePage;
    } else if (root === 'practice' && r.parts[1]) {
      const e = E.get(r.parts[1]);
      if (!e) {
        html = notFound('练习不存在', '这道题可能已经被移除，回题库看看。');
        nav = 'practice';
        crumbs = [{ label: '闯关练习', href: '#/practice' }, { label: '未找到' }];
      } else {
        setLast('practice', e.id);
        html = exercisePageHTML(e);
        nav = 'practice';
        crumbs = [{ label: '闯关练习', href: '#/practice' }, { label: e.title }];
        after = function () { setupExercise(e); };
      }
    } else if (root === 'practice') {
      html = practicePageHTML();
      nav = 'practice';
      crumbs = [{ label: '闯关练习' }];
      after = setupPracticePage;
    } else if (root === 'cram' && r.parts[1]) {
      const sub = r.parts[1];
      const m = CM.get(sub);
      if (m) {
        html = cramModuleHTML(m);
        nav = 'cram';
        crumbs = [{ label: '期末突击', href: '#/cram' }, { label: m.title }];
      } else if (sub === 'cheats') {
        html = cramCheatsHTML();
        nav = 'cram';
        crumbs = [{ label: '期末突击', href: '#/cram' }, { label: '速查表' }];
      } else if (sub === 'papers') {
        html = cramPapersHTML();
        nav = 'cram';
        crumbs = [{ label: '期末突击', href: '#/cram' }, { label: '模拟卷' }];
      } else {
        html = notFound('找不到这个速成专题', '回期末突击首页看看有哪些专题。');
        nav = 'cram';
        crumbs = [{ label: '期末突击', href: '#/cram' }, { label: '未找到' }];
      }
    } else if (root === 'cram') {
      html = cramPageHTML();
      nav = 'cram';
      crumbs = [{ label: '期末突击' }];
    } else if (root === 'path') {
      html = pathPageHTML();
      nav = 'path';
      crumbs = [{ label: '学习路径' }];
    } else if (root === 'wrong') {
      html = wrongPageHTML();
      nav = 'wrong';
      crumbs = [{ label: '错题本' }];
    } else if (root === 'home') {
      html = homePageHTML();
      nav = 'home';
      crumbs = [{ label: '学习台' }];
    } else {
      html = notFound('页面不存在', '这个地址里没有对应的内容，回到学习台继续吧。');
      nav = 'home';
      crumbs = [{ label: '学习台', href: '#/' }, { label: '未找到' }];
    }

    view.innerHTML = html;
    setActiveNav(nav);
    setCrumbs(crumbs);
    const lastCrumb = crumbs[crumbs.length - 1];
    setDocumentTitle(nav === 'home' ? '' : lastCrumb && lastCrumb.label);
    window.scrollTo(0, 0);
    refreshChrome();
    if (after) after();
    try { view.focus({ preventScroll: true }); } catch (e) { view.focus(); }
  }

  function notFound(title, sub) {
    return (
      '<div class="empty"><div class="empty-art">' + icon('alert') + '</div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p>' +
      '<a class="btn btn-primary" href="#/">' + icon('home') + '回到学习台</a></div>'
    );
  }

  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function plain(s) {
    return String(s == null ? '' : s).replace(/`/g, '').replace(/\*\*/g, '');
  }

  /* ============================ 首页 ============================ */
  function recommendations() {
    const cw = currentWeek();
    const k =
      KNOWLEDGE.find(function (x) { return !store.read[x.id] && x.week === cw.n; }) ||
      KNOWLEDGE.find(function (x) { return !store.read[x.id]; }) ||
      KNOWLEDGE[0];
    const ex = nextExercise();
    const wrong = wrongExercises()[0] || null;
    return { k: k, ex: ex, wrong: wrong };
  }

  function continueTarget() {
    if (store.last) {
      if (store.last.type === 'knowledge' && K.has(store.last.id)) return store.last;
      if (store.last.type === 'practice' && E.has(store.last.id)) return store.last;
    }
    const ex = nextExercise();
    if (ex) return { type: 'practice', id: ex.id };
    return { type: 'knowledge', id: KNOWLEDGE[0].id };
  }

  function statCard(icn, cls, num, unit, label) {
    return (
      '<div class="stat"><div class="stat-icon ' + cls + '">' + icon(icn) + '</div><div>' +
      '<div class="stat-num">' + num + (unit ? '<small>' + unit + '</small>' : '') + '</div>' +
      '<div class="stat-label">' + label + '</div></div></div>'
    );
  }

  function homePageHTML() {
    const rec = recommendations();
    const cont = continueTarget();
    const contTitle = cont.type === 'practice' ? E.get(cont.id).title : K.get(cont.id).title;
    const contSub =
      cont.type === 'practice'
        ? '第 ' + E.get(cont.id).week + ' 周 · ' + TYPES[E.get(cont.id).type].label + ' · ' + LEVELS[E.get(cont.id).level - 1]
        : CAT.get(K.get(cont.id).cat).name + ' · 第 ' + K.get(cont.id).week + ' 周 · 约 ' + K.get(cont.id).read + ' 分钟';
    const contHref = cont.type === 'practice' ? '#/practice/' + cont.id : '#/knowledge/' + cont.id;
    const cw = currentWeek();
    const cwStats = weekStats(cw.n);
    const wEx = EXERCISES.filter(function (e) { return e.week === cw.n; }).slice(0, 5);
    const wrongs = wrongExercises().slice(0, 3);

    const hero =
      '<section class="hero">' +
      '<div>' +
      '<span class="hero-badge"><span class="pulse"></span> 为初学者设计 · 与课程第 1–5 章同步</span>' +
      '<h1>把 C 语言，拆成<br>能<span class="accent">通关</span>的小关卡。</h1>' +
      '<p class="hero-sub">从第一个 <b>Hello, C!</b> 到结构体与文件，每个知识点都配一段能跑通的代码和一组同步练习。先读懂，再动手，最后用测试验证 —— 学习效率来自<b>及时反馈</b>。</p>' +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="' + contHref + '">' + icon('play') + '继续学习</a>' +
      '<a class="btn" href="#/knowledge">' + icon('book') + '浏览知识索引</a>' +
      '<a class="btn btn-soft" href="#/cram">' + icon('flame') + '期末周突击速成</a>' +
      '</div>' +
      '<div class="hero-meta">' +
      '<span>' + icon('map') + '8 周学习路径</span>' +
      '<span>' + icon('book') + KNOWLEDGE.length + ' 个知识点</span>' +
      '<span>' + icon('target') + EXERCISES.length + ' 道练习</span>' +
      '<span>' + icon('terminal') + '本地 gcc 判题</span>' +
      '</div></div>' +
      '<div class="hero-visual"><div class="terminal">' +
      '<div class="terminal-bar"><i></i><i></i><i></i><span>sum.c</span></div>' +
      '<div class="terminal-body">' + window.CUI.highlightC('int sum = 0;\nfor (int i = 1; i <= 5; i++)\n    sum += i;\nprintf("1+...+5=%d\\n", sum);') + '</div>' +
      '<div class="terminal-foot">' + icon('check') + '运行结果：1+...+5=15</div>' +
      '</div></div></section>';

    const solvedAll = solvedExercises();
    const independent = solvedAll.filter(function (e) { const p = store.ex[e.id]; return p && !p.usedAnswer; }).length;
    const solvedLabel = solvedAll.length && independent !== solvedAll.length ? '已通关 · 独立 ' + independent : '已通关练习';
    const stats =
      '<div class="stats">' +
      statCard('book', '', readCount(), '/' + KNOWLEDGE.length, '已读知识点') +
      statCard('target', 'teal', solvedAll.length, '/' + EXERCISES.length, solvedLabel) +
      statCard('notebook', 'rose', wrongExercises().length, '', '待复习错题') +
      statCard('flame', 'amber', streakDays(), ' 天', '连续学习') +
      '</div>';

    const continueCard =
      '<div class="card continue-card">' +
      '<div class="cc-eyebrow">' + icon('play') + '继续上次</div>' +
      '<h3>' + esc(contTitle) + '</h3>' +
      '<p>' + esc(contSub) + '</p>' +
      '<a class="btn btn-soft" href="' + contHref + '">接着学 ' + icon('arrow-right') + '</a>' +
      '</div>';

    const weekCard =
      '<div class="panel" style="margin-top:13px">' +
      '<div class="panel-head">' + icon('map') + '<h3>第 ' + cw.n + ' 周 · ' + esc(cw.title) + '</h3><span class="spacer"></span><span class="small muted">' + cwStats.solved + '/' + cwStats.total + '</span></div>' +
      '<div class="panel-body" style="padding-top:6px">' +
      wEx.map(function (e) {
        const st = statusOf(e.id);
        const stIcon = st === 'solved' ? 'check' : st === 'wrong' ? 'x' : 'chevron-right';
        return (
          '<a class="week-line ' + (st === 'solved' ? 'done' : '') + '" href="#/practice/' + e.id + '" style="grid-template-columns:30px minmax(0,1fr) auto;text-decoration:none">' +
          '<span class="week-node">' + (st === 'solved' ? icon('check') : e.week) + '</span>' +
          '<span><span class="wl-title">' + esc(e.title) + '</span><span class="wl-sub">' + TYPES[e.type].label + ' · 难度 ' + e.level + '/3</span></span>' +
          '<span class="ex-arrow">' + icon(stIcon) + '</span></a>'
        );
      }).join('') +
      '<div style="margin-top:12px"><a class="section-link" href="#/path">查看完整路径 ' + icon('arrow-right') + '</a></div>' +
      '</div></div>';

    const today =
      '<div class="card card-pad">' +
      '<div class="section-head" style="margin-bottom:12px"><div><h2 style="font-size:15px">' + icon('spark') + '今日 25 分钟</h2><p>照着做，不用纠结先学什么</p></div></div>' +
      '<div class="reco">' +
      '<a class="reco-card" href="#/knowledge/' + rec.k.id + '">' +
      '<span class="reco-icon" style="background:var(--primary-soft);color:var(--primary)">' + icon('book') + '</span>' +
      '<span><span class="reco-title">读：' + esc(rec.k.title) + '</span><span class="reco-sub">约 ' + rec.k.read + ' 分钟 · ' + esc(CAT.get(rec.k.cat).name) + '</span></span>' +
      '<span class="reco-go">' + icon('chevron-right') + '</span></a>' +
      (rec.ex
        ? '<a class="reco-card" href="#/practice/' + rec.ex.id + '">' +
          '<span class="reco-icon" style="background:var(--teal-soft);color:var(--teal)">' + icon('target') + '</span>' +
          '<span><span class="reco-title">练：' + esc(rec.ex.title) + '</span><span class="reco-sub">' + TYPES[rec.ex.type].label + ' · 第 ' + rec.ex.week + ' 周</span></span>' +
          '<span class="reco-go">' + icon('chevron-right') + '</span></a>'
        : '') +
      (rec.wrong
        ? '<a class="reco-card" href="#/practice/' + rec.wrong.id + '">' +
          '<span class="reco-icon" style="background:var(--rose-soft);color:var(--rose)">' + icon('refresh') + '</span>' +
          '<span><span class="reco-title">复习：' + esc(rec.wrong.title) + '</span><span class="reco-sub">上次做错了，再做一遍</span></span>' +
          '<span class="reco-go">' + icon('chevron-right') + '</span></a>'
        : '<div class="reco-card" style="cursor:default">' +
          '<span class="reco-icon" style="background:var(--green-soft);color:var(--green)">' + icon('check') + '</span>' +
          '<span><span class="reco-title">没有待复习错题</span><span class="reco-sub">保持这个节奏</span></span></div>') +
      '</div>' +
      '<div class="callout callout--tip" style="margin-top:14px">' + icon('bulb') +
      '<p>学 C 的捷径只有一条：<strong>每个知识点都亲手敲一遍</strong>。看懂和写对，是两件事。</p></div>' +
      '</div>';

    const wrongPanel =
      '<div class="card card-pad" style="margin-top:13px">' +
      '<div class="section-head" style="margin-bottom:10px"><div><h2 style="font-size:15px">' + icon('notebook') + '最近错题</h2></div><a class="section-link" href="#/wrong">全部</a></div>' +
      (wrongs.length
        ? wrongs.map(function (e) {
            return '<a class="week-line" href="#/practice/' + e.id + '">' +
              '<span class="week-node" style="background:var(--rose-soft);color:var(--rose)">' + icon('x') + '</span>' +
              '<span><span class="wl-title">' + esc(e.title) + '</span><span class="wl-sub">第 ' + e.week + ' 周 · ' + TYPES[e.type].label + '</span></span>' +
              '<span class="ex-arrow">' + icon('chevron-right') + '</span></a>';
          }).join('')
        : '<p class="panel-sub">还没有错题。做错的题会自动收进这里，直到你把它做对。</p>') +
      '</div>';

    const catTiles = CATEGORIES.map(function (c) {
      const list = KNOWLEDGE.filter(function (k) { return k.cat === c.id; });
      const read = list.filter(function (k) { return store.read[k.id]; }).length;
      return (
        '<button class="cat-tile" data-action="goto-category" data-cat="' + c.id + '">' +
        '<span class="ct-dot" style="background:' + c.color + '"></span>' +
        '<span class="ct-name">' + esc(c.name) + '</span>' +
        '<span class="ct-sub">' + read + '/' + list.length + ' 已读</span>' +
        '<span class="ct-bar">' + window.CUI.bar(list.length ? Math.round((read / list.length) * 100) : 0) + '</span>' +
        '</button>'
      );
    }).join('');

    const catSection =
      '<section class="section">' +
      '<div class="section-head"><div><h2>' + icon('layers') + '知识地图</h2><p>按主题查漏补缺，点开就是讲解 + 配套练习</p></div><a class="section-link" href="#/knowledge">全部知识点 ' + icon('arrow-right') + '</a></div>' +
      '<div class="cat-grid">' + catTiles + '</div></section>';

    const cramDoneCount = CRAM_MODULES.filter(function (m) { return store.cram.done[m.id]; }).length;
    const cramBanner = CRAM_MODULES.length
      ? '<a class="cram-banner" href="#/cram">' +
        '<span class="cb-icon">' + icon('flame') + '</span>' +
        '<span><b>期末周突击速成</b><span>时间紧就走这条线：高频考点 + 大白话讲解 + 必背模板 + 在线判题实战</span></span>' +
        '<span class="cb-stat">' + cramDoneCount + '/' + CRAM_MODULES.length + ' 已掌握</span>' +
        '<span class="cb-go">' + icon('arrow-right') + '</span></a>'
      : '';

    return (
      hero + stats + cramBanner +
      '<div class="home-grid" style="margin-top:18px">' +
      '<div>' + continueCard + weekCard + '</div>' +
      '<div>' + today + wrongPanel + '</div>' +
      '</div>' +
      catSection
    );
  }

  /* ============================ 期末周突击速成 ============================ */
  function cramPrioCls(p) {
    return p === '必考' ? 'chip--rose' : p === '高频' ? 'chip--amber' : 'chip--teal';
  }

  function cramChecksDone(m) {
    return (m.checks || []).filter(function (_, i) { return store.cram.checks[m.id + '|' + i]; }).length;
  }

  function cramModuleCardHTML(m, i) {
    const done = !!store.cram.done[m.id];
    const checks = cramChecksDone(m);
    return (
      '<a class="cram-card" href="#/cram/' + m.id + '">' +
      '<div class="cram-card-top"><span class="cram-num">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<span class="chip ' + cramPrioCls(m.priority) + '">' + esc(m.priority) + '</span>' +
      '<span class="spacer"></span>' +
      (done ? '<span class="k-read">' + icon('check') + '已掌握</span>' : '<span class="small muted">' + m.mins + ' 分钟</span>') +
      '</div>' +
      '<h3>' + esc(m.title) + '</h3>' +
      '<p>' + esc(m.subtitle) + '</p>' +
      '<div class="cram-card-foot"><span>' + icon('target') + (m.exercises || []).length + ' 道实战</span>' +
      '<span>' + icon('check') + '自测 ' + checks + '/' + (m.checks || []).length + '</span>' +
      '<span class="cram-card-go">' + icon('arrow-right') + '</span></div></a>'
    );
  }

  function cramExerciseListHTML(ids) {
    return (ids || []).map(function (id) {
      const e = E.get(id);
      if (!e) return '';
      const st = statusOf(id);
      return (
        '<a class="cram-ex-row" href="#/practice/' + id + '">' +
        '<span class="ex-status ' + st + '" style="width:26px;height:26px">' + icon(st === 'solved' ? 'check' : st === 'wrong' ? 'x' : 'chevron-right') + '</span>' +
        '<span class="ce-title">' + esc(e.title) + '</span>' +
        '<span class="small muted">' + TYPES[e.type].label + '</span>' +
        '<span class="chip ' + (st === 'solved' ? 'chip--green' : st === 'wrong' ? 'chip--rose' : '') + '">' +
        (st === 'solved' ? '已通关' : st === 'wrong' ? '待复习' : '去做') + '</span></a>'
      );
    }).join('');
  }

  function cramChecklistHTML(m) {
    return (m.checks || []).map(function (text, i) {
      const key = m.id + '|' + i;
      const on = !!store.cram.checks[key];
      return (
        '<button type="button" class="cram-check ' + (on ? 'on' : '') + '" data-action="cram-toggle-check" data-id="' + key + '" aria-pressed="' + on + '">' +
        '<span class="cc-box">' + (on ? icon('check') : '') + '</span><span>' + esc(text) + '</span></button>'
      );
    }).join('');
  }

  function cramPageHTML() {
    const done = CRAM_MODULES.filter(function (m) { return store.cram.done[m.id]; }).length;
    const totalChecks = CRAM_MODULES.reduce(function (s, m) { return s + (m.checks || []).length; }, 0);
    const doneChecks = Object.keys(store.cram.checks).length;
    const next = CRAM_MODULES.find(function (m) { return !store.cram.done[m.id]; }) || CRAM_MODULES[0];
    const pct = CRAM_MODULES.length ? Math.round((done / CRAM_MODULES.length) * 100) : 0;

    const hero =
      '<section class="hero cram-hero">' +
      '<div>' +
      '<span class="hero-badge"><span class="pulse"></span> 期末周专用 · 只讲最常考、最能拿分的</span>' +
      '<h1>时间不多，也能把 C 语言<br>学<span class="accent">明白</span>。</h1>' +
      '<p class="hero-sub">' + esc(CRAM.subtitle) + '</p>' +
      '<div class="hero-actions">' +
      (next ? '<a class="btn btn-primary" href="#/cram/' + next.id + '">' + icon('flame') + (done ? '复习最后一个专题' : '从「' + esc(next.title) + '」开始') + '</a>' : '') +
      '<a class="btn" href="#/cram/papers">' + icon('target') + '直接做模拟卷</a>' +
      '</div>' +
      '<div class="hero-meta">' +
      '<span>' + icon('flame') + CRAM_MODULES.length + ' 个速成专题</span>' +
      '<span>' + icon('list') + (CRAM.cheats || []).length + ' 张速查表</span>' +
      '<span>' + icon('trophy') + (CRAM.papers || []).length + ' 套模拟卷</span>' +
      '<span>' + icon('terminal') + '每道题都能在线判题</span>' +
      '</div></div>' +
      '<div class="hero-visual"><div class="cram-hero-card">' +
      '<div class="chc-head">' + icon('flame') + '冲刺进度</div>' +
      '<div class="chc-ring">' + window.CUI.ring(pct, 108) + '</div>' +
      '<div class="chc-sub">' + done + ' / ' + CRAM_MODULES.length + ' 个专题已掌握</div>' +
      window.CUI.bar(pct) +
      '<div class="chc-foot">自测清单 ' + doneChecks + '/' + totalChecks + ' · 勾选后自动保存</div>' +
      '</div></div></section>';

    const plans = (CRAM.plan || []).map(function (p) {
      return (
        '<div class="cram-plan">' +
        '<div class="cram-plan-head"><h3>' + icon('clock') + esc(p.name) + '</h3><span class="chip chip--amber">' + esc(p.badge) + '</span></div>' +
        '<p class="panel-sub">' + esc(p.desc) + '</p>' +
        (p.days || []).map(function (d) {
          return (
            '<div class="cram-plan-day"><div class="cpd-day">' + esc(d.day) + '</div>' +
            '<div class="cpd-body"><b>' + esc(d.focus) + '</b>' +
            '<div class="cpd-mods">' + (d.modules || []).map(function (id) {
              const m = CM.get(id);
              return m ? '<a href="#/cram/' + id + '">' + esc(m.title) + '</a>' : '';
            }).join('') + '</div>' +
            '<div class="cpd-goal">目标：' + esc(d.goal) + '</div></div></div>'
          );
        }).join('') +
        '</div>'
      );
    }).join('');

    const planSection =
      '<section class="section" id="cram-plan">' +
      '<div class="section-head"><div><h2>' + icon('clock') + '冲刺路线</h2><p>按剩下多少天选一条，照着走就行，不用再纠结先学什么</p></div></div>' +
      '<div class="cram-plan-grid">' + plans + '</div></section>';

    const moduleSection =
      '<section class="section">' +
      '<div class="section-head"><div><h2>' + icon('flame') + '高频考点速成</h2><p>每个专题：大白话讲明白 → 必背模板 → 易错对照 → 典型例题 → 在线实战</p></div>' +
      '<span class="small muted">' + done + '/' + CRAM_MODULES.length + ' 已掌握</span></div>' +
      '<div class="cram-grid">' + CRAM_MODULES.map(cramModuleCardHTML).join('') + '</div></section>';

    const quick =
      '<div class="cram-quick-grid">' +
      '<a class="cram-quick" href="#/cram/cheats"><span class="cq-icon" style="background:var(--blue-soft);color:var(--blue)">' + icon('list') + '</span>' +
      '<div><h3>格式符 / 运算符 / 指针对照速查表</h3><p>写题时开一页对照，格式符、头文件、优先级一眼查到</p></div>' + icon('arrow-right') + '</a>' +
      '<a class="cram-quick" href="#/cram/papers"><span class="cq-icon" style="background:var(--amber-soft);color:var(--amber)">' + icon('trophy') + '</span>' +
      '<div><h3>三套期末模拟卷</h3><p>保底卷、提分卷、全真混合卷，直接点题进判题</p></div>' + icon('arrow-right') + '</a></div>';

    const finalCheck =
      '<div class="card card-pad" style="margin-top:14px">' +
      '<div class="section-head" style="margin-bottom:10px"><div><h2 style="font-size:15px">' + icon('check') + '交卷前保命清单</h2><p>考前花 2 分钟扫一遍，能救回不少冤枉分</p></div></div>' +
      (CRAM.finalCheck || []).map(function (g) {
        return '<div class="cram-fc-group"><b>' + esc(g.group) + '</b><ul>' +
          g.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>';

    return hero + planSection + moduleSection + quick + finalCheck;
  }

  function cramModuleHTML(m) {
    const idx = CRAM_MODULES.findIndex(function (x) { return x.id === m.id; });
    const prev = idx > 0 ? CRAM_MODULES[idx - 1] : null;
    const next = idx >= 0 && idx < CRAM_MODULES.length - 1 ? CRAM_MODULES[idx + 1] : null;
    const done = !!store.cram.done[m.id];
    const checks = cramChecksDone(m);

    const points = (m.points || []).map(function (p, i) {
      return (
        '<div class="cram-point"><h3><span>' + (i + 1) + '</span>' + esc(p.h) + '</h3>' +
        '<p>' + inline(p.text) + '</p>' +
        (p.code ? '<pre class="cram-mini-code"><code>' + window.CUI.highlightC(p.code) + '</code></pre>' : '') +
        '</div>'
      );
    }).join('');

    const pitfalls = (m.pitfalls || []).map(function (p) {
      return (
        '<div class="cram-pit">' +
        '<div class="cram-pit-row bad"><span>✗ 容易写成</span><pre>' + esc(p.wrong) + '</pre></div>' +
        '<div class="cram-pit-row good"><span>✓ 应该写成</span><pre>' + esc(p.right) + '</pre></div>' +
        '<p>' + inline(p.why) + '</p></div>'
      );
    }).join('');

    const exam = m.exam;
    const examBox =
      '<div class="cram-exam">' +
      '<div class="ce-head">' + icon('info') + '<h3>典型期末考题</h3></div>' +
      '<p class="ce-q">' + inline(exam.q) + '</p>' +
      (exam.input && exam.input !== '（无输入）' ? '<div class="ce-io"><span>样例输入</span><pre>' + esc(exam.input) + '</pre></div>' : '') +
      '<div class="ce-io"><span>样例输出</span><pre>' + esc(exam.output) + '</pre></div>' +
      '<button type="button" class="btn btn-sm btn-soft" data-action="cram-toggle-exam" aria-expanded="false">' + icon('bulb') + '展开参考实现与思路</button>' +
      '<div id="cram-exam-answer" hidden>' +
      window.CUI.codeBlock(exam.solution, { title: '参考实现（可复制）' }) +
      '<div class="callout callout--tip" style="margin-top:10px">' + icon('bulb') + '<p>' + inline(exam.explain) + '</p></div>' +
      '</div></div>';

    const exSolved = (m.exercises || []).filter(function (id) { return statusOf(id) === 'solved'; }).length;

    return (
      '<div class="cram-detail">' +
      '<div class="cram-detail-head">' +
      '<div class="cram-detail-meta"><span class="chip ' + cramPrioCls(m.priority) + '">' + esc(m.priority) + '</span>' +
      '<span class="chip">' + icon('clock') + '约 ' + m.mins + ' 分钟</span>' +
      '<span class="chip chip--teal">' + icon('target') + (m.exercises || []).length + ' 道实战</span></div>' +
      '<h1>' + esc(m.title) + '</h1><p class="cram-detail-sub">' + esc(m.subtitle) + '</p>' +
      '<div class="cram-detail-actions">' +
      '<button type="button" class="btn ' + (done ? 'btn-soft' : 'btn-primary') + '" data-action="cram-toggle-done" data-id="' + m.id + '">' +
      icon(done ? 'check' : 'flag') + (done ? '已掌握（点此取消）' : '标记为已掌握') + '</button>' +
      '<a class="btn" href="#/practice/' + ((m.exercises || [])[0] || EXERCISES[0].id) + '">' + icon('play') + '直接做配套题</a>' +
      '<a class="btn btn-ghost" href="#/cram">' + icon('chevron-left') + '返回速成总览</a></div></div>' +

      '<div class="callout callout--info cram-analogy">' + icon('bulb') + '<p><b>先打个比方：</b>' + inline(m.analogy) + '</p></div>' +
      '<div class="callout callout--warn">' + icon('alert') + '<p><b>为什么期末爱考：</b>' + inline(m.why) + '</p></div>' +

      '<section class="cram-block"><div class="cram-block-head">' + icon('book') + '<h2>讲明白：核心就这几点</h2></div>' +
      '<div class="cram-points">' + points + '</div></section>' +

      '<section class="cram-block"><div class="cram-block-head">' + icon('code') + '<h2>背下来：直接能用的模板</h2></div>' +
      window.CUI.codeBlock(m.template.code, { title: m.template.title }) +
      '<div class="callout callout--tip" style="margin-top:10px">' + icon('bulb') + '<p><b>怎么套用：</b>' + inline(m.template.note) + '</p></div></section>' +

      '<section class="cram-block"><div class="cram-block-head">' + icon('alert') + '<h2>别踩坑：最容易写错的地方</h2></div>' +
      '<div class="cram-pits">' + pitfalls + '</div></section>' +

      '<section class="cram-block">' + examBox + '</section>' +

      '<section class="cram-block"><div class="cram-block-head">' + icon('check') + '<h2>自测清单 <small id="cram-checks-count">' + checks + '/' + (m.checks || []).length + ' 已确认</small></h2></div>' +
      '<p class="panel-sub">每条都能自己说出来，这个专题就算过关了。勾选会自动保存。</p>' +
      '<div class="cram-checks">' + cramChecklistHTML(m) + '</div></section>' +

      '<section class="cram-block"><div class="cram-block-head">' + icon('target') + '<h2>动手练：配套真题 <small>' + exSolved + '/' + (m.exercises || []).length + ' 已通关</small></h2></div>' +
      '<p class="panel-sub">看懂不算会，点开直接写代码、在线判题。</p>' +
      '<div class="cram-ex-list">' + cramExerciseListHTML(m.exercises) + '</div></section>' +

      (m.knowledge && m.knowledge.length
        ? '<section class="cram-block"><div class="cram-block-head">' + icon('layers') + '<h2>还想看更细的讲解</h2></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px">' + m.knowledge.map(function (id) {
            const k = K.get(id);
            return k ? '<a class="chip chip--primary" href="#/knowledge/' + id + '">' + icon('book') + esc(k.title) + '</a>' : '';
          }).join('') + '</div></section>'
        : '') +

      '<div class="cram-pager">' +
      (prev ? '<a href="#/cram/' + prev.id + '"><small>上一个专题</small><b>' + esc(prev.title) + '</b></a>' : '<span></span>') +
      (next ? '<a href="#/cram/' + next.id + '" style="text-align:right"><small>下一个专题</small><b>' + esc(next.title) + '</b></a>' : '<a href="#/cram/papers" style="text-align:right"><small>全部学完</small><b>去做模拟卷</b></a>') +
      '</div></div>'
    );
  }

  function cramCheatsHTML() {
    return (
      '<div class="cram-detail"><div class="cram-detail-head">' +
      '<div class="cram-detail-meta"><span class="chip chip--blue">' + icon('list') + '随查随用</span></div>' +
      '<h1>期末速查表</h1><p class="cram-detail-sub">写题卡住时翻一页，比翻书快得多。</p>' +
      '<div class="cram-detail-actions"><a class="btn btn-ghost" href="#/cram">' + icon('chevron-left') + '返回速成总览</a></div></div>' +
      '<div class="cram-cheats">' + (CRAM.cheats || []).map(function (c) {
        return (
          '<div class="card card-pad cram-cheat"><div class="section-head" style="margin-bottom:4px"><div><h2 style="font-size:16px">' + esc(c.title) + '</h2><p>' + esc(c.desc) + '</p></div></div>' +
          '<div class="cram-cheat-rows">' + c.rows.map(function (r) {
            return '<div class="ccr-row"><code>' + esc(r[0]) + '</code><span>' + esc(r[1]) + '</span></div>';
          }).join('') + '</div></div>'
        );
      }).join('') + '</div></div>'
    );
  }

  function cramPapersHTML() {
    return (
      '<div class="cram-detail"><div class="cram-detail-head">' +
      '<div class="cram-detail-meta"><span class="chip chip--amber">' + icon('trophy') + '自测模拟</span></div>' +
      '<h1>期末模拟卷</h1><p class="cram-detail-sub">按套卷节奏练；每道题点进去都能用本地 gcc 真实判题。</p>' +
      '<div class="cram-detail-actions"><a class="btn btn-ghost" href="#/cram">' + icon('chevron-left') + '返回速成总览</a></div></div>' +
      '<div class="cram-papers">' + (CRAM.papers || []).map(function (p) {
        const solved = (p.exercises || []).filter(function (id) { return statusOf(id) === 'solved'; }).length;
        const pct = (p.exercises || []).length ? Math.round((solved / p.exercises.length) * 100) : 0;
        return (
          '<div class="card card-pad cram-paper">' +
          '<div class="cram-paper-head"><div><span class="chip chip--amber">' + esc(p.badge) + '</span><h2>' + esc(p.title) + '</h2><p>' + esc(p.desc) + '</p></div>' +
          '<div class="cram-paper-score"><b>' + solved + '/' + (p.exercises || []).length + '</b><span>已通关</span></div></div>' +
          window.CUI.bar(pct) +
          '<div class="cram-ex-list" style="margin-top:14px">' + cramExerciseListHTML(p.exercises) + '</div>' +
          '<div style="margin-top:12px"><a class="btn btn-sm btn-primary" href="#/practice/' + ((p.exercises || [])[0] || EXERCISES[0].id) + '">' + icon('play') + '从第 1 题开始</a></div>' +
          '</div>'
        );
      }).join('') + '</div></div>'
    );
  }

  /* ============================ 知识索引 ============================ */
  function knowledgeFiltered() {
    const q = filters.knowledge.q.trim().toLowerCase();
    return KNOWLEDGE.filter(function (k) {
      if (filters.knowledge.cat !== 'all' && k.cat !== filters.knowledge.cat) return false;
      if (!q) return true;
      const hay = [k.title, k.summary, (k.aliases || []).join(' '), (k.points || []).join(' '), CAT.get(k.cat).name].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function knowledgeCardsHTML() {
    const list = knowledgeFiltered();
    if (!list.length) {
      return '<div class="empty" style="grid-column:1/-1"><div class="empty-art">' + icon('search') + '</div><h3>没有找到知识点</h3><p>换个关键词，或点“全部”看看。</p></div>';
    }
    return list.map(function (k) {
      const cat = CAT.get(k.cat);
      const read = !!store.read[k.id];
      return (
        '<a class="k-card" href="#/knowledge/' + k.id + '">' +
        '<div class="k-card-top"><span class="k-dot" style="background:' + cat.color + '"></span><span class="k-cat">' + esc(cat.name) + '</span>' +
        (read ? '<span class="k-read">' + icon('check') + '已读</span>' : '') + '</div>' +
        '<h3>' + esc(k.title) + '</h3>' +
        '<p>' + esc(plain(k.summary)) + '</p>' +
        '<div class="k-card-foot"><span class="k-week">第 ' + k.week + ' 周 · ' + LEVELS[k.level - 1] + '</span>' +
        '<span class="k-level">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= k.level ? 'on' : '') + '"></i>'; }).join('') + '</span></div>' +
        '</a>'
      );
    }).join('');
  }

  function knowledgePageHTML() {
    const cats = [{ id: 'all', name: '全部' }].concat(CATEGORIES);
    const chips = cats.map(function (c) {
      return '<button class="filter-chip ' + (filters.knowledge.cat === c.id ? 'active' : '') + '" data-action="filter-knowledge" data-value="' + c.id + '">' + esc(c.name) + '</button>';
    }).join('');
    return (
      '<div class="section-head" style="margin-bottom:16px"><div><h1 style="font-size:26px;font-weight:800;letter-spacing:-.03em">知识索引</h1>' +
      '<p>' + KNOWLEDGE.length + ' 个知识点，从「一句话理解」到「易错点」，再到配套练习。可以搜中文、英文关键字。</p></div>' +
      '<div class="search-inline"><svg class="icon"><use href="#i-search"></use></svg><input id="k-search" type="search" placeholder="搜索知识点…" value="' + esc(filters.knowledge.q) + '"></div></div>' +
      '<div class="filter-row" id="k-filters">' + chips + '</div>' +
      '<div class="section-head" style="margin:16px 0 12px"><p id="k-count">共 ' + knowledgeFiltered().length + ' 个知识点</p></div>' +
      '<div class="k-grid" id="k-grid">' + knowledgeCardsHTML() + '</div>'
    );
  }

  function applyFilterKnowledge() {
    $$('#k-filters .filter-chip').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-value') === filters.knowledge.cat);
    });
    const grid = document.getElementById('k-grid');
    const count = document.getElementById('k-count');
    if (grid) grid.innerHTML = knowledgeCardsHTML();
    if (count) count.textContent = '共 ' + knowledgeFiltered().length + ' 个知识点';
  }

  function setupKnowledgePage() {
    const inp = document.getElementById('k-search');
    if (!inp) return;
    inp.addEventListener('input', function () {
      filters.knowledge.q = inp.value;
      const grid = document.getElementById('k-grid');
      const count = document.getElementById('k-count');
      if (grid) grid.innerHTML = knowledgeCardsHTML();
      if (count) count.textContent = '共 ' + knowledgeFiltered().length + ' 个知识点';
    });
  }

  function knowledgeDetailHTML(k) {
    const cat = CAT.get(k.cat);
    const read = !!store.read[k.id];
    const related = (k.related || []).map(function (id) { return E.get(id); }).filter(Boolean);
    const idx = KNOWLEDGE.findIndex(function (x) { return x.id === k.id; });
    const prev = idx > 0 ? KNOWLEDGE[idx - 1] : null;
    const next = idx < KNOWLEDGE.length - 1 ? KNOWLEDGE[idx + 1] : null;

    const sections = [
      { id: 'sec-points', label: '核心要点' },
      { id: 'sec-syntax', label: '语法模板' },
      { id: 'sec-example', label: '示例' },
      { id: 'sec-pitfalls', label: '易错点' },
      { id: 'sec-tip', label: '记忆技巧' },
      { id: 'sec-related', label: '配套练习' }
    ];

    const toc = sections
      .map(function (s) { return '<a href="#' + s.id + '" data-toc="' + s.id + '">' + s.label + '</a>'; })
      .join('');

    const points = (k.points || [])
      .map(function (p, i) {
        return '<div class="point-item"><span class="pi-num">' + (i + 1) + '</span><p>' + inline(p) + '</p></div>';
      })
      .join('');

    const syntax = k.syntax
      ? '<section class="article-section" id="sec-syntax"><h2><span class="num">2</span>语法模板</h2>' + window.CUI.codeBlock(k.syntax, { title: 'syntax.c' }) + '</section>'
      : '';

    const example = k.example
      ? '<section class="article-section" id="sec-example"><h2><span class="num">3</span>示例：' + esc(k.example.title) + '</h2>' +
        window.CUI.codeBlock(k.example.code, { title: 'example.c', output: k.example.output, outputLabel: '运行结果' }) +
        (k.example.note ? '<div class="callout callout--info" style="margin-top:10px">' + icon('info') + '<p>' + inline(k.example.note) + '</p></div>' : '') +
        '</section>'
      : '';

    const pitfalls = (k.pitfalls || [])
      .map(function (p) {
        return (
          '<div class="pitfall"><div class="pitfall-head">' + icon('alert') + '易错：' + esc(p.title) + '</div>' +
          '<div class="pitfall-body">' +
          '<div class="pitfall-col bad"><div class="pc-label">✗ 常见写法</div><code>' + esc(p.bad) + '</code></div>' +
          '<div class="pitfall-col good"><div class="pc-label">✓ 正确写法</div><code>' + esc(p.good) + '</code></div>' +
          '<div class="pitfall-why">' + inline(p.why) + '</div>' +
          '</div></div>'
        );
      })
      .join('');

    const relatedHTML = related.length
      ? '<div class="related-ex">' + related.map(function (e) {
          const st = statusOf(e.id);
          return '<a href="#/practice/' + e.id + '"><span class="ex-status ' + st + '" style="width:24px;height:24px">' + icon(st === 'solved' ? 'check' : 'code') + '</span>' +
            '<span><b style="font-weight:600">' + esc(e.title) + '</b><span class="small muted" style="margin-left:6px">' + TYPES[e.type].label + '</span></span>' +
            icon('arrow-right') + '</a>';
        }).join('') + '</div>'
      : '<p class="panel-sub">这个知识点暂时没有配套练习，先去知识索引看看别的。</p>';

    const nav =
      '<div class="doc-nav">' +
      (prev ? '<a href="#/knowledge/' + prev.id + '"><small>上一个</small><b>' + esc(prev.title) + '</b></a>' : '<span></span>') +
      (next ? '<a href="#/knowledge/' + next.id + '" style="text-align:right"><small>下一个</small><b>' + esc(next.title) + '</b></a>' : '<span></span>') +
      '</div>';

    return (
      '<a class="back-link" href="#/knowledge">' + icon('chevron-left') + '返回知识索引</a>' +
      '<div class="doc-head">' +
      '<div class="eyebrow"><span class="k-dot" style="background:' + cat.color + '"></span>' + esc(cat.name) + ' · 第 ' + k.week + ' 周' + (k.ch ? ' · 教材 ' + esc(k.ch) : '') + ' · ' + LEVELS[k.level - 1] + '</div>' +
      '<h1>' + esc(k.title) + '</h1>' +
      '<p class="lead">' + inline(k.summary) + '</p>' +
      '<div class="doc-meta"><span class="chip">' + icon('clock') + '约 ' + k.read + ' 分钟</span>' +
      '<span class="chip">' + icon('target') + (k.related || []).length + ' 道配套练习</span>' +
      (read ? '<span class="chip chip--green">' + icon('check') + '已读</span>' : '') +
      '<div class="doc-actions"><button class="btn btn-sm ' + (read ? '' : 'btn-primary') + '" data-action="mark-read" data-id="' + k.id + '" ' + (read ? 'disabled' : '') + '>' +
      icon('check') + (read ? '已读' : '标记为已读') + '</button></div></div></div>' +
      '<div class="doc-grid"><article class="article">' +
      '<section class="article-section" id="sec-points"><h2><span class="num">1</span>核心要点</h2><div class="point-list">' + points + '</div></section>' +
      syntax + example +
      '<section class="article-section" id="sec-pitfalls"><h2><span class="num">4</span>易错点</h2>' + (pitfalls || '<p class="panel-sub">暂无。</p>') + '</section>' +
      '<section class="article-section" id="sec-tip"><h2><span class="num">5</span>记忆技巧</h2><div class="callout callout--tip">' + icon('bulb') + '<p>' + inline(k.tip) + '</p></div></section>' +
      '<section class="article-section" id="sec-related"><h2><span class="num">6</span>配套练习</h2>' + relatedHTML + '</section>' +
      nav + '</article>' +
      '<aside class="toc"><h5>本页目录</h5>' + toc +
      '<div class="toc-progress"><span>本周进度</span>' + window.CUI.bar(weekStats(k.week).pct) +
      '<div class="small muted" style="margin-top:6px">' + weekStats(k.week).solved + ' / ' + weekStats(k.week).total + ' 道练习</div></div></aside></div>'
    );
  }

  function setupToc() {
    const links = $$('.toc a[data-toc]');
    if (!links.length) return;
    const sections = links.map(function (a) { return document.getElementById(a.getAttribute('data-toc')); }).filter(Boolean);
    function onScroll() {
      let current = sections[0] ? sections[0].id : '';
      const top = window.scrollY + 120;
      sections.forEach(function (s) { if (s.offsetTop <= top) current = s.id; });
      links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-toc') === current); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanup.push(function () { window.removeEventListener('scroll', onScroll); });
    onScroll();
  }

  /* ============================ 练习列表 ============================ */
  function filteredExercises() {
    const q = filters.practice.q.trim().toLowerCase();
    return EXERCISES.filter(function (e) {
      if (filters.practice.week !== 'all' && String(e.week) !== String(filters.practice.week)) return false;
      if (filters.practice.type !== 'all' && e.type !== filters.practice.type) return false;
      const st = statusOf(e.id);
      if (filters.practice.status === 'todo' && st === 'solved') return false;
      if (filters.practice.status === 'solved' && st !== 'solved') return false;
      if (filters.practice.status === 'wrong' && st !== 'wrong') return false;
      if (!q) return true;
      const kt = (e.topic || []).map(function (id) { return K.get(id) ? K.get(id).title : ''; }).join(' ');
      return (e.title + ' ' + e.prompt + ' ' + kt + ' ' + fmtWeek(e.week)).toLowerCase().indexOf(q) >= 0;
    });
  }

  function fmtWeek(n) { return '第' + n + '周 week' + n; }

  function exerciseRowHTML(e) {
    const st = statusOf(e.id);
    const stIcon = st === 'solved' ? 'check' : st === 'wrong' ? 'x' : 'chevron-right';
    const topic = (e.topic || []).map(function (id) { return K.get(id); }).filter(Boolean)[0];
    return (
      '<a class="ex-row" href="#/practice/' + e.id + '">' +
      '<span class="ex-status ' + st + '">' + icon(stIcon) + '</span>' +
      '<span class="ex-main"><span class="ex-title">' + esc(e.title) + '</span>' +
      '<span class="ex-sub"><span class="chip" style="height:20px;font-size:10px">第 ' + e.week + ' 周</span>' +
      (topic ? '<span class="muted">' + esc(topic.title) + '</span>' : '') +
      (st === 'wrong' ? '<span class="chip chip--rose" style="height:20px;font-size:10px">待复习</span>' : '') +
      '</span></span>' +
      '<span class="ex-right">' + window.CUI.typeBadge(e.type) + window.CUI.diffDots(e.level) + '<span class="ex-arrow">' + icon('chevron-right') + '</span></span>' +
      '</a>'
    );
  }

  function practiceListHTML() {
    const list = filteredExercises();
    if (!list.length) {
      return '<div class="empty"><div class="empty-art">' + icon('search') + '</div><h3>没有符合条件的练习</h3><p>换一个筛选条件或关键词试试。</p></div>';
    }
    return '<div class="ex-list">' + list.map(exerciseRowHTML).join('') + '</div>';
  }

  function practicePageHTML() {
    const total = EXERCISES.length;
    const solved = solvedExercises().length;
    const pct = total ? Math.round((solved / total) * 100) : 0;
    const weekChips = [{ v: 'all', label: '全部周' }].concat(WEEKS.map(function (w) { return { v: String(w.n), label: '第 ' + w.n + ' 周' }; }))
      .map(function (x) {
        return '<button class="filter-chip ' + (filters.practice.week === x.v ? 'active' : '') + '" data-action="filter-practice" data-group="week" data-value="' + x.v + '">' + x.label + '</button>';
      }).join('');
    const typeChips = [{ v: 'all', label: '全部题型' }].concat(Object.keys(TYPES).map(function (t) { return { v: t, label: TYPES[t].label }; }))
      .map(function (x) {
        return '<button class="filter-chip ' + (filters.practice.type === x.v ? 'active' : '') + '" data-action="filter-practice" data-group="type" data-value="' + x.v + '">' + x.label + '</button>';
      }).join('');
    const statusChips = [{ v: 'all', label: '全部状态' }, { v: 'todo', label: '未完成' }, { v: 'wrong', label: '待复习' }, { v: 'solved', label: '已通关' }]
      .map(function (x) {
        return '<button class="filter-chip ' + (filters.practice.status === x.v ? 'active' : '') + '" data-action="filter-practice" data-group="status" data-value="' + x.v + '">' + x.label + '</button>';
      }).join('');

    return (
      '<div class="section-head" style="margin-bottom:16px"><div><h1 style="font-size:26px;font-weight:800;letter-spacing:-.03em">闯关练习</h1>' +
      '<p>与每周作业同步：选择、填空、输出预测、编程题。编程题可直接编译运行，用测试用例判分。</p></div></div>' +
      '<div class="card practice-hero">' + window.CUI.ring(pct, 84) +
      '<div style="flex:1"><h2>' + solved + ' / ' + total + ' 道已通关</h2><p>做错的题会自动进入错题本；做对后自动移出。</p>' + window.CUI.bar(pct) + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-sm" href="#/wrong">' + icon('notebook') + '错题本</a>' +
      '<a class="btn btn-sm btn-soft" href="#/practice/' + (nextExercise() ? nextExercise().id : EXERCISES[0].id) + '">' + icon('play') + '继续下一题</a></div></div>' +
      '<div class="practice-filters">' +
      '<div class="filter-line"><span>周次</span>' + weekChips + '<div class="search-inline"><svg class="icon"><use href="#i-search"></use></svg><input id="p-search" type="search" placeholder="搜索题目 / 知识点…" value="' + esc(filters.practice.q) + '"></div></div>' +
      '<div class="filter-line"><span>题型</span>' + typeChips + '</div>' +
      '<div class="filter-line"><span>状态</span>' + statusChips + '</div></div>' +
      '<div class="section-head" style="margin:16px 0 0"><p id="p-count">共 ' + filteredExercises().length + ' 道练习</p></div>' +
      '<div id="practice-list">' + practiceListHTML() + '</div>'
    );
  }

  function setupPracticePage() {
    const inp = document.getElementById('p-search');
    if (!inp) return;
    inp.addEventListener('input', function () {
      filters.practice.q = inp.value;
      const list = document.getElementById('practice-list');
      const count = document.getElementById('p-count');
      if (list) list.innerHTML = practiceListHTML();
      if (count) count.textContent = '共 ' + filteredExercises().length + ' 道练习';
    });
  }

  /* ============================ 练习详情 ============================ */
  function defaultCode(e) {
    return e.starter || DEFAULT_CODE;
  }

  function codeFor(e) {
    return store.codes[e.id] != null ? store.codes[e.id] : defaultCode(e);
  }

  function sideStatusInner(e) {
    const st = statusOf(e.id);
    const p = store.ex[e.id] || {};
    const label = st === 'solved' ? (p.usedAnswer ? '参考后通关' : '已通关') : st === 'wrong' ? '待复习' : '尚未开始';
    const cls = st === 'solved' ? 'green' : st === 'wrong' ? 'rose' : '';
    const failNote = st === 'wrong' && p.lastFailTest ? '<div class="small muted" style="margin-top:2px">上次卡在第 ' + p.lastFailTest + ' 组用例</div>' : '';
    let action = '';
    if (st !== 'solved' && e.type === 'code') {
      action = judge.status === 'offline'
        ? '<button class="btn btn-sm" style="margin-top:10px;width:100%" data-action="mark-manual" data-id="' + e.id + '">' + icon('check') + '我已本地运行通过</button>'
        : '<div class="small muted" style="margin-top:10px">' + (judge.status === 'checking' ? '正在检测判题服务…' : '点击「运行判题」，通过全部用例即可通关。') + '</div>';
    } else if (st !== 'solved') {
      action = '<div class="small muted" style="margin-top:10px">提交答案后会记录结果。</div>';
    } else {
      action = '<div class="callout callout--tip" style="margin-top:10px;padding:9px 10px">' + icon('trophy') + '<p>' +
        (p.usedAnswer ? '这道题是参考答案后通关的，建议合上答案独立重做一遍。' : '这题已经通关，可以试试“下一题”。') + '</p></div>';
    }
    return (
      '<div style="display:flex;align-items:center;gap:9px"><span class="ex-status ' + st + '" style="width:34px;height:34px">' + icon(st === 'solved' ? 'check' : st === 'wrong' ? 'x' : 'target') + '</span>' +
      '<div><b style="font-size:13px">' + label + '</b><div class="small muted">尝试 ' + (p.attempts || 0) + ' 次' + (p.lastAt ? ' · ' + window.CUI.formatDate(p.lastAt) : '') + '</div>' + failNote + '</div>' +
      '<span style="margin-left:auto" class="chip ' + (cls ? 'chip--' + cls : '') + '">' + (e.type === 'code' ? '编程' : TYPES[e.type].label) + '</span></div>' +
      action
    );
  }

  function hintsInner(e) {
    const n = sessionHints[e.id] || 0;
    let html = '';
    if (n === 0) {
      html = '<p class="panel-sub" style="margin-bottom:10px">先自己想一想。卡住了再看提示，效果比直接看答案好。</p>';
    } else {
      for (let i = 0; i < n; i++) {
        html += '<div class="hint-box">' + icon('bulb') + '<span>' + inline(e.hints[i]) + '</span></div>';
      }
    }
    if (n < e.hints.length) {
      html += '<button class="btn btn-sm" style="margin-top:10px;width:100%" data-action="show-hint" data-id="' + e.id + '">' +
        icon('bulb') + (n === 0 ? '给我一个提示' : '再提示一点') + '</button>';
    } else {
      html += '<div class="small muted" style="margin-top:9px">提示已全部展开，试着自己写出来。</div>';
    }
    return html;
  }

  function answerToggleHTML(e) {
    const open = !!revealedAnswers[e.id];
    return (
      '<button type="button" class="btn btn-sm answer-toggle' + (open ? ' is-open' : '') + '" id="answer-toggle" data-action="toggle-answer" data-id="' + e.id + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="answer-panel">' +
      icon('book') + '<span>' + (open ? '收起答案与讲解' : '查看答案与讲解') + '</span></button>'
    );
  }

  function answerPanelHTML(e) {
    const topic = (e.topic || []).map(function (id) { return K.get(id); }).filter(Boolean);
    let answer = '';
    if (e.type === 'code') {
      answer =
        '<div class="answer-label">参考实现</div>' +
        window.CUI.codeBlock(e.solution, { title: 'reference.c' });
    } else if (e.type === 'choice') {
      const plainText = /[\u4e00-\u9fa5]/.test(e.options[e.answer]);
      answer =
        '<div class="answer-label">正确选项</div>' +
        '<div class="answer-option"><span class="answer-letter">' + String.fromCharCode(65 + e.answer) + '</span>' +
        '<span class="answer-option-text' + (plainText ? ' text-plain' : '') + '">' + inline(e.options[e.answer]) + '</span></div>';
    } else if (e.type === 'fill') {
      const filled = e.code.replace(/\{\{(\d+)\}\}/g, function (m, n) {
        const blank = e.blanks[Number(n) - 1];
        return blank && blank.answer && blank.answer.length ? blank.answer[0] : '____';
      });
      answer =
        '<div class="answer-label">各空答案</div><div class="answer-fills">' +
        e.blanks.map(function (b, i) {
          return '<div class="answer-fill"><span class="fill-no">' + (i + 1) + '</span><code>' + esc(b.answer[0]) + '</code></div>';
        }).join('') +
        '</div><div class="answer-label" style="margin-top:14px">补全后的代码</div>' +
        window.CUI.codeBlock(filled, { title: 'answer.c' });
    } else if (e.type === 'output') {
      answer =
        '<div class="answer-label">正确输出</div>' +
        '<pre class="answer-output">' + esc(window.CUI.normalizeOut(e.answer)) + '</pre>';
    }

    const knowledge = topic.length
      ? '<div class="answer-knowledge"><div class="answer-label">对应知识点</div>' +
        topic.map(function (k) {
          return '<a class="kb-link" href="#/knowledge/' + k.id + '">' + icon('book') + '<span>' + esc(k.title) + '</span><span class="arrow">' + icon('chevron-right') + '</span></a>';
        }).join('') + '</div>'
      : '';

    return (
      '<section class="panel answer-panel" id="answer-panel" aria-labelledby="answer-title"' + (revealedAnswers[e.id] ? '' : ' hidden') + '>' +
      '<div class="panel-head">' + icon('book') + '<h3 id="answer-title">答案与讲解</h3><span class="spacer"></span><span class="chip chip--teal">' + TYPES[e.type].label + '参考</span></div>' +
      '<div class="panel-body">' +
      '<div class="answer-section">' + answer + '</div>' +
      '<div class="answer-explain"><div class="answer-label">' + icon('bulb') + '为什么这样做</div><p>' + inline(e.explain) + '</p></div>' +
      knowledge +
      '<div class="answer-next">' + icon('info') + '<p>查看答案不会算作通关。现在合上答案，试着独立写一遍或重做一次，再提交验证。</p></div>' +
      '<button type="button" class="btn btn-sm btn-primary answer-hide" data-action="hide-answer" data-id="' + e.id + '">' + icon('refresh') + '合上答案，试着自己做</button>' +
      '</div></section>'
    );
  }

  function refreshAnswerUI(eid) {
    const e = E.get(eid);
    if (!e) return;
    const open = !!revealedAnswers[eid];
    const panel = document.getElementById('answer-panel');
    const btn = document.getElementById('answer-toggle');
    if (panel) panel.hidden = !open;
    if (btn) {
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = icon('book') + '<span>' + (open ? '收起答案与讲解' : '查看答案与讲解') + '</span>';
    }
  }

  function scrollToAnswerTarget(e) {
    const id = e.type === 'code' ? 'editor' : e.type === 'choice' ? 'choice-list' : e.type === 'fill' ? 'blank-1' : 'output-answer';
    const target = document.getElementById(id);
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function testsTable(e) {
    if (!e.tests || !e.tests.length) return '';
    const show = e.tests.slice(0, 2);
    return (
      '<div class="panel" style="margin-top:12px"><div class="panel-head">' + icon('terminal') + '<h3>测试数据</h3><span class="spacer"></span><span class="small muted">共 ' + e.tests.length + ' 组</span></div>' +
      '<div class="panel-body" style="padding:10px 14px">' +
      show.map(function (t, i) {
        return '<div style="margin-bottom:' + (i === show.length - 1 ? '0' : '10px') + '"><div class="small muted" style="margin-bottom:3px">用例 ' + (i + 1) + '</div>' +
          '<table class="io-table"><tr><td>输入</td><td><pre>' + (t.stdin ? esc(t.stdin) : '（无输入）') + '</pre></td></tr>' +
          '<tr><td>期望</td><td><pre>' + esc(window.CUI.normalizeOut(t.stdout) || '（无输出）') + '</pre></td></tr></table></div>';
      }).join('') +
      '</div></div>'
    );
  }

  function exercisePageHTML(e) {
    const st = statusOf(e.id);
    const topic = (e.topic || []).map(function (id) { return K.get(id); }).filter(Boolean);
    const content = [];

    content.push(
      '<div class="panel"><div class="panel-head">' + icon('list') + '<h3>题目要求</h3></div><div class="panel-body">' +
      (e.requirements && e.requirements.length
        ? '<ul class="req-list">' + e.requirements.map(function (r) { return '<li>' + inline(r) + '</li>'; }).join('') + '</ul>'
        : '<p class="panel-sub">' + inline(e.prompt) + '</p>') +
      '</div></div>'
    );

    if (e.type === 'code') {
      content.push(
        '<div class="panel"><div class="panel-head">' + icon('code') + '<h3>写代码</h3><span class="spacer"></span><span class="small muted" id="judge-notice">' + judgeNoticeText() + '</span></div>' +
        '<div class="panel-body" style="padding:14px">' +
        '<div class="editor" id="editor">' +
        '<div class="editor-head"><div class="editor-file">' + icon('file') + 'main.c<i class="editor-dirty"></i></div>' +
        '<div class="editor-tools">' +
         '<button class="editor-tool" data-action="reset-code" data-id="' + e.id + '">' + icon('refresh') + '重置</button>' +
         '<button class="editor-tool" data-action="save-code" data-id="' + e.id + '">' + icon('check') + '保存作业</button>' +
         '<button class="editor-tool" data-action="copy-code" data-id="' + e.id + '">' + icon('copy') + '复制</button>' +
        '<button class="editor-tool run" id="run-btn" data-action="run-code" data-id="' + e.id + '">' + icon('play') + '运行判题</button>' +
        '</div></div>' +
        '<div class="editor-wrap"><div class="gutter" id="gutter"></div><textarea id="code-input" class="code-input" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off">' + esc(codeFor(e)) + '</textarea></div>' +
        '<div class="editor-foot"><span>C11 · Tab 缩进 · Ctrl + Enter 运行</span><span class="spacer"></span><span id="editor-meta"></span></div>' +
        '</div>' +
        '<div class="judge-notice" id="judge-notice-box">' + judgeNoticeBox() + '</div>' +
        '<div id="run-results" style="margin-top:12px"><p class="panel-sub">点击「运行判题」，会用本地 gcc 编译并跑完全部测试用例。</p></div>' +
        '</div></div>'
      );
      content.push('<div id="feedback"></div>');
    } else if (e.type === 'choice') {
      const options = e.options
        .map(function (opt, i) {
          const plain = /[\u4e00-\u9fa5]/.test(opt);
          return '<label class="choice" data-index="' + i + '">' +
            '<input type="radio" name="choice" value="' + i + '">' +
            '<span class="opt">' + String.fromCharCode(65 + i) + '</span>' +
            '<span class="opt-text ' + (plain ? 'text-plain' : '') + '">' + inline(opt) + '</span></label>';
        })
        .join('');
      content.push(
        '<div class="panel"><div class="panel-head">' + icon('edit') + '<h3>选择答案</h3></div><div class="panel-body">' +
        (e.code ? window.CUI.codeBlock(e.code, { title: 'question.c' }) + '<div style="height:14px"></div>' : '') +
        '<div class="choice-list" id="choice-list">' + options + '</div>' +
        '<button class="btn btn-primary" style="margin-top:14px" data-action="submit-choice" data-id="' + e.id + '">' + icon('check') + '提交答案</button>' +
        '</div></div><div id="feedback"></div>'
      );
    } else if (e.type === 'fill') {
      const codeHTML = window.CUI.highlightC(e.code).replace(/\{\{(\d+)\}\}/g, function (m, n) {
        return '<span class="blank-marker">' + n + '</span>';
      });
      const inputs = e.blanks
        .map(function (b, i) {
          return '<div class="fill-item"><span class="fill-no">' + (i + 1) + '</span><input id="blank-' + (i + 1) + '" type="text" autocomplete="off" spellcheck="false" placeholder="第 ' + (i + 1) + ' 空"></div>';
        })
        .join('');
      content.push(
        '<div class="panel"><div class="panel-head">' + icon('edit') + '<h3>补全代码</h3></div><div class="panel-body">' +
        '<div class="code"><div class="code-head"><span class="code-lang">C</span><span class="code-title">fill.c</span></div><pre><code>' + codeHTML + '</code></pre></div>' +
        '<div class="fill-list" style="margin-top:14px">' + inputs + '</div>' +
        '<button class="btn btn-primary" style="margin-top:14px" data-action="submit-fill" data-id="' + e.id + '">' + icon('check') + '提交答案</button>' +
        '</div></div><div id="feedback"></div>'
      );
    } else if (e.type === 'output') {
      content.push(
        '<div class="panel"><div class="panel-head">' + icon('terminal') + '<h3>预测输出</h3></div><div class="panel-body">' +
        window.CUI.codeBlock(e.code, { title: 'predict.c' }) +
        '<div style="margin-top:12px"><div class="small muted" style="margin-bottom:5px">写出程序运行后会打印的内容（不用写提示语）：</div>' +
        '<textarea class="output-input" id="output-answer" spellcheck="false" placeholder="在这里写下输出…"></textarea></div>' +
        '<button class="btn btn-primary" style="margin-top:12px" data-action="submit-output" data-id="' + e.id + '">' + icon('check') + '提交答案</button>' +
        '</div></div><div id="feedback"></div>'
      );
    }

    const side =
      '<div class="ex-side">' +
      '<div class="panel"><div class="panel-head">' + icon('target') + '<h3>本题状态</h3></div><div class="panel-body" id="side-status">' + sideStatusInner(e) + '</div></div>' +
      '<div class="panel"><div class="panel-head">' + icon('bulb') + '<h3>提示</h3></div><div class="panel-body" id="hints-panel">' + hintsInner(e) + '</div></div>' +
      testsTable(e) +
      '<div class="panel"><div class="panel-head">' + icon('book') + '<h3>相关知识点</h3></div><div class="panel-body" style="padding:10px">' +
      topic.map(function (k) { return '<a class="kb-link" href="#/knowledge/' + k.id + '">' + icon('book') + '<span>' + esc(k.title) + '</span><span class="arrow">' + icon('chevron-right') + '</span></a>'; }).join('') +
      '</div></div>' +
      '<div class="panel"><div class="panel-head">' + icon('info') + '<h3>学习建议</h3></div><div class="panel-body"><p class="panel-sub">先自己尝试；卡住先看提示，仍不会就查看答案与讲解，弄懂后合上答案独立重做。运行失败时从第一条错误开始改。</p></div></div>' +
      '</div>';

    return (
      '<a class="back-link" href="#/practice">' + icon('chevron-left') + '返回练习列表</a>' +
      '<div class="ex-head">' +
      '<div class="ex-head-meta">' + window.CUI.typeBadge(e.type) + '<span class="chip">第 ' + e.week + ' 周</span>' + window.CUI.diffDots(e.level) +
      (st === 'solved' ? '<span class="chip chip--green">' + icon('check') + '已通关</span>' : st === 'wrong' ? '<span class="chip chip--rose">' + icon('x') + '待复习</span>' : '') +
      '</div>' +
      '<h1>' + esc(e.title) + '</h1>' +
      '<p class="prompt">' + inline(e.prompt) + '</p>' +
      '<div class="ex-head-meta">' + topic.map(function (k) { return '<a class="chip chip--primary" href="#/knowledge/' + k.id + '">' + icon('book') + esc(k.title) + '</a>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="answer-guide">' +
      '<span>' + icon('bulb') + '不会做？可以直接查看答案与讲解，弄懂后合上答案独立重做。</span>' +
      answerToggleHTML(e) +
      '</div>' +
      '<div class="ex-layout"><div class="ex-main">' + content.join('') + answerPanelHTML(e) + '</div>' + side + '</div>'
    );
  }

  function judgeNoticeText() {
    if (judge.status === 'online') return '判题服务已连接';
    if (judge.status === 'checking') return '正在检测编译器…';
    return judge.reason || '离线模式';
  }

  function judgeNoticeBox() {
    if (judge.status === 'online') {
      const ver = (String(judge.gccVersion || '').match(/\d+\.\d+\.\d+/) || [])[0];
      return '<div class="callout callout--info">' + icon('terminal') + '<p><strong>本地判题已就绪</strong>' + (ver ? '（gcc ' + ver + '）' : '') + '：点击右上角「运行判题」，会编译并测试全部用例。</p></div>';
    }
    if (judge.status === 'checking') {
      return '<div class="callout callout--info">' + icon('clock') + '<p>正在检测本地判题服务…</p></div>';
    }
    return (
      '<div class="callout callout--warn">' + icon('alert') + '<p><strong>离线模式：</strong>' + esc(judge.reason || '没有连接判题服务') +
      '。可以双击 <code class="inline-code">启动学习站-局域网.bat</code> 启动本地判题；也可以把代码复制到 Dev-C++ / VS Code 运行，通过后点右侧「我已本地运行通过」。</p></div>'
    );
  }

  function applyJudgeToPage() {
    const t = document.getElementById('judge-notice');
    if (t) t.textContent = judgeNoticeText();
    const box = document.getElementById('judge-notice-box');
    if (box) box.innerHTML = judgeNoticeBox();
  }

  function setupExercise(e) {
    sessionHints[e.id] = sessionHints[e.id] || 0;

    const list = document.getElementById('choice-list');
    if (list) {
      list.addEventListener('change', function (ev) {
        if (!ev.target || ev.target.name !== 'choice') return;
        $$('.choice', list).forEach(function (label) {
          label.classList.toggle('selected', label.getAttribute('data-index') === ev.target.value);
        });
      });
    }

    if (e.type !== 'code') return;

    const ta = document.getElementById('code-input');
    const gutter = document.getElementById('gutter');
    const meta = document.getElementById('editor-meta');
    if (!ta || !gutter) return;

    function sync() {
      const lines = ta.value.split('\n').length;
      let nums = '';
      for (let i = 1; i <= lines; i++) nums += i + (i === lines ? '' : '\n');
      gutter.textContent = nums;
      gutter.scrollTop = ta.scrollTop;
      if (meta) meta.textContent = lines + ' 行 · ' + ta.value.length + ' 字符';
    }
    const flushCode = window.CUI.debounce(function () {
      const ok = persist();
      const ed = document.getElementById('editor');
      if (ok && ed && document.getElementById('code-input') === ta) ed.classList.remove('dirty');
      if (!ok && !quotaWarned) {
        quotaWarned = true;
        window.CUI.toast('自动保存失败：浏览器存储不可用或已满。请从左侧「导出」备份，再清理站点数据。', 'bad');
      }
    }, 350);
    function saveCode() {
      store.codes[e.id] = ta.value;
      flushCode();
    }

    ta.addEventListener('input', function () {
      sync();
      saveCode();
      const ed = document.getElementById('editor');
      if (ed) ed.classList.add('dirty');
    });
    ta.addEventListener('scroll', function () { gutter.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', function (ev) {
      if (ev.key === 'Tab') {
        ev.preventDefault();
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        ta.value = ta.value.slice(0, start) + '    ' + ta.value.slice(end);
        ta.selectionStart = ta.selectionEnd = start + 4;
        sync();
        saveCode();
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
        ev.preventDefault();
        runCode(e.id);
      }
    });
    sync();
  }

  function updateSideStatus(eid) {
    const e = E.get(eid);
    const box = document.getElementById('side-status');
    if (box && e) box.innerHTML = sideStatusInner(e);
  }

  /* ============================ 判题 ============================ */
  /* 把 gcc 的英文报错翻译成初学者能看懂的一句话；匹配不到就保留原文 */
  const GCC_HINT_RULES = [
    [/missing terminating " character|missing terminating ' character/, '字符串或字符的引号没有配对（这一行少了一个引号，或字符串里直接换行了）'],
    [/stray '[\\/]/, '代码里混入了中文标点（；，（）“”）或全角空格，请改成英文半角'],
    [/expected ';'/, '这一行或上一行末尾少了分号 ;'],
    [/expected '\)'/, '圆括号没有配对，检查这一行的 ( 和 )'],
    [/expected '\}'|expected declaration or statement at end of input/, '大括号 { } 没有配对，检查是否少写了 }'],
    [/expected expression/, '这里缺了一个表达式：多半是上一行少了分号，或括号不配对'],
    [/undeclared/, '变量没有声明就使用了，检查拼写和大小写'],
    [/implicit declaration of function/, '函数没有声明：检查拼写，或把对应的头文件 #include 进来（如 <stdio.h>、<string.h>）'],
    [/too (?:few|many) arguments to function/, '函数调用时参数的个数不对'],
    [/format '%(\w+)' expects argument of type '([^']+)', but argument \d+ has type '([^']+)'/, '格式符 %$1 要的是 $2，却传了 $3'],
    [/unused variable/, '变量声明了但没有用到（不影响运行，可以删掉或补上使用）'],
    [/is used uninitialized|uninitialized/, '变量没有赋初值就拿来用了，先给它一个初始值'],
    [/redefinition of/, '同一个名字被重复定义了'],
    [/subscripted value is neither array nor pointer|invalid types .* for array subscript/, '对不是数组的变量用了下标 []'],
    [/lvalue required as left operand of assignment/, '赋值号左边必须是变量（不能写 5 = x 或 a + b = c）'],
    [/invalid operands to binary/, '运算符两边的类型不能用这个运算符（比如 % 只能用于整数）'],
    [/control reaches end of non-void function/, '这个函数声明了返回值，但可能有一条分支没有 return'],
    [/comparison between pointer and integer|different signedness/, '比较的两边类型不一致，检查是不是拿指针和整数、字符做了比较'],
    [/incompatible (?:types|pointer type)/, '两边的类型不匹配，检查赋值或参数的类型'],
    [/multi-character character constant/, "字符要用单引号括住一个字符，比如 'a'"],
    [/empty character constant/, "单引号 '' 里要放一个字符，比如 'a'"]
  ];

  function parseGccMessages(text) {
    const re = /^(?:.*[\\/])?main\.c:(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.*)$/;
    const out = [];
    String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (line) {
      const m = re.exec(line);
      if (!m || m[3] === 'note') return;
      const raw = m[4];
      let hint = '';
      for (let i = 0; i < GCC_HINT_RULES.length; i++) {
        const hit = GCC_HINT_RULES[i][0].exec(raw);
        if (hit) {
          hint = GCC_HINT_RULES[i][1].replace(/\$(\d)/g, function (_, d) { return hit[Number(d)] || ''; });
          break;
        }
      }
      out.push({ line: Number(m[1]), kind: m[3] === 'warning' ? 'warn' : 'err', raw: raw, hint: hint || raw });
    });
    return out;
  }

  window.__APP__ = { parseGccMessages: parseGccMessages };

  function gccHintsHTML(text, opts) {
    opts = opts || {};
    let items = parseGccMessages(text);
    if (opts.onlyWarn) items = items.filter(function (x) { return x.kind === 'warn'; });
    if (!items.length) return '';
    const errs = items.filter(function (x) { return x.kind === 'err'; }).length;
    const warns = items.length - errs;
    const isWarnOnly = errs === 0;
    const title = isWarnOnly ? '编译通过，但有 ' + warns + ' 条编译器提醒' : '编译没有通过';
    const sub = isWarnOnly ? '不影响运行，但建议顺手改掉' : errs + ' 个错误' + (warns ? ' · ' + warns + ' 个提醒' : '');
    const rows = items.map(function (x) {
      return '<button type="button" class="compile-item ' + x.kind + '" data-action="goto-line" data-line="' + x.line + '">' +
        '<span class="ci-loc">第 ' + x.line + ' 行</span>' +
        '<span class="ci-body"><b>' + esc(x.hint) + '</b>' + (x.hint !== x.raw ? '<span class="ci-raw">' + esc(x.raw) + '</span>' : '') + '</span>' +
        '<span class="ci-go">' + icon('arrow-right') + '</span></button>';
    }).join('');
    return '<div class="compile-panel' + (isWarnOnly ? ' is-warn' : '') + '"' + (isWarnOnly ? ' style="margin-bottom:10px"' : '') + '>' +
      '<div class="compile-head"><b>' + title + '</b><span class="ch-sub">' + esc(sub) + '</span></div>' +
      (isWarnOnly ? '' : '<div class="small muted" style="margin-top:4px">从第一条错误开始改；点击任意一条可以跳到编辑器对应行。</div>') +
      '<div class="compile-list">' + rows + '</div></div>';
  }

  /* ============================ 局域网口令 ============================ */
  function lanPin() {
    try { return localStorage.getItem('cstart.lanPin') || ''; } catch (e) { return ''; }
  }
  function askLanPin() {
    const pin = window.prompt('这台服务开启了局域网访问口令，请输入口令（服务窗口里有显示）：') || '';
    if (!pin) return false;
    try { localStorage.setItem('cstart.lanPin', pin.trim()); } catch (e) { }
    return true;
  }
  async function judgeFetch(url, opts) {
    opts = opts || {};
    opts.headers = Object.assign({}, opts.headers, { 'X-Cstart-Pin': lanPin() });
    let res = await fetch(url, opts);
    if (res.status === 401 && askLanPin()) {
      opts.headers['X-Cstart-Pin'] = lanPin();
      res = await fetch(url, opts);
    }
    return res;
  }

  async function runCode(eid) {
    const e = E.get(eid);
    const ta = document.getElementById('code-input');
    if (!e || !ta) return;
    if (judge.status !== 'online') {
      window.CUI.toast(judge.status === 'checking' ? '还在检测编译器，请稍等' : '判题服务未连接，请用「启动学习站-局域网.bat」启动', 'bad');
      return;
    }
    if (running) return;
    running = true;
    const btn = document.getElementById('run-btn');
    const box = document.getElementById('run-results');
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = icon('refresh', 'icon spin') + '编译中…'; }
    if (box) box.innerHTML = '<p class="panel-sub">正在编译并运行测试…</p>';
    store.codes[e.id] = ta.value;
    persist();
    const edBox = document.getElementById('editor');
    if (edBox) edBox.classList.remove('dirty');

    try {
      const res = await judgeFetch('api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: ta.value, tests: e.tests })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const outcome = renderRunResults(data, e);
      const allPass = outcome.allPass;
      if (allPass) {
        recordResult(e.id, true);
        setFeedback(
          '<div class="feedback ok">' + icon('check') + '<div><b>全部 ' + e.tests.length + ' 组测试通过，本题通关！</b>' +
          '<div style="margin-top:3px">' + inline(e.explain) + '</div>' +
          '<div style="margin-top:8px"><a class="btn btn-sm btn-soft" href="#/practice/' + (nextExercise() ? nextExercise().id : e.id) + '">下一题 ' + icon('arrow-right') + '</a></div></div></div>'
        );
        window.CUI.toast('全部测试通过，+1 通关', 'ok');
      } else {
        recordResult(e.id, false, { failedTest: outcome.failIndex });
        if (outcome.compileFailed) {
          const diag = window.CDIAG ? window.CDIAG.run(ta.value, e, data, outcome) : '';
          setFeedback('<div class="feedback bad">' + icon('x') + '<div><b>编译没有通过。</b>按上面第一条错误的提示改，改完再运行一次。' + (diag ? '<div style="margin-top:8px">' + diag + '</div>' : '') + '</div></div>');
        } else {
          const where = outcome.failIndex ? '第 ' + outcome.failIndex + ' 组测试还没有通过。' : '还没有全部通过。';
          const diag = window.CDIAG ? window.CDIAG.run(ta.value, e, data, outcome) : '';
          setFeedback('<div class="feedback bad">' + icon('x') + '<div><b>' + where + '</b>对照“期望输出”和“实际输出”找差异；注意空格、换行和输入格式。' + (diag ? '<div style="margin-top:8px">' + diag + '</div>' : '改完再运行一次。') + '</div></div>');
        }
      }
    } catch (err) {
      if (box) box.innerHTML = '<div class="compile-box">无法连接判题服务：' + esc(err.message) + '\n请确认是通过「启动学习站-局域网.bat」打开的本页面。</div>';
      window.CUI.toast('判题服务连接失败', 'bad');
    } finally {
      running = false;
      if (btn) { btn.disabled = false; btn.innerHTML = old || (icon('play') + '运行判题'); }
    }
  }

  function renderRunResults(data, e) {
    const box = document.getElementById('run-results');
    if (!box) return { allPass: false, failIndex: 0 };
    if (!data || !data.compile) {
      box.innerHTML = '<div class="compile-box">判题服务返回了意外的数据。</div>';
      return { allPass: false, failIndex: 0 };
    }
    if (!data.compile.success) {
      const rawOut = String(data.compile.output || '编译失败，但没有返回错误信息').replace(/^.*[\\/]main\.c/gm, 'main.c');
      box.innerHTML = gccHintsHTML(data.compile.output) || '<div class="compile-box">' + esc(rawOut) + '</div>';
      return { allPass: false, failIndex: 0, compileFailed: true };
    }
    const results = data.results || [];
    const allPass = results.length === e.tests.length && results.every(function (r) { return r.passed; });
    let failIndex = 0;
    results.forEach(function (r, i) { if (!failIndex && !r.passed) failIndex = i + 1; });
    const warnHTML = gccHintsHTML(data.compile.output, { onlyWarn: true });
    box.innerHTML =
      warnHTML +
      '<div class="run-results">' +
      results.map(function (r, i) {
        const expected = window.CUI.normalizeOut(e.tests[i] ? e.tests[i].stdout : '');
        const actual = window.CUI.normalizeOut(r.stdout);
        return (
          '<div class="result-row"><div class="result-head ' + (r.passed ? 'pass' : 'fail') + '">' +
          icon(r.passed ? 'check' : 'x') + '测试 ' + (i + 1) + ' · ' + (r.passed ? '通过' : r.timedOut ? '超时' : '未通过') +
          '<span class="spacer"></span><span class="small">' + (e.tests[i] && e.tests[i].label ? esc(e.tests[i].label) : '') + '</span></div>' +
          (r.passed ? '' :
            '<div class="result-body"><div><div class="result-label">期望输出</div><pre>' + esc(expected || '（无输出）') + '</pre></div>' +
            '<div><div class="result-label">实际输出</div><pre>' + esc(actual || '（无输出）') + '</pre></div></div>' +
            (r.stderr ? '<div class="compile-box" style="margin:0;border-radius:0">' + esc(r.stderr) + '</div>' : '')) +
          '</div>'
        );
      }).join('') +
      '</div>';
    return { allPass: allPass, failIndex: failIndex };
  }

  function setFeedback(html) {
    const f = document.getElementById('feedback');
    if (f) f.innerHTML = html;
  }

  function submitChoice(eid) {
    const e = E.get(eid);
    const checked = document.querySelector('input[name="choice"]:checked');
    if (!checked) { window.CUI.toast('先选一个选项', 'bad'); return; }
    const idx = Number(checked.value);
    const ok = idx === e.answer;
    $$('.choice').forEach(function (label) {
      const i = Number(label.getAttribute('data-index'));
      label.classList.remove('selected');
      if (i === e.answer) label.classList.add('correct');
      if (i === idx && !ok) label.classList.add('incorrect');
      const input = label.querySelector('input');
      if (input) input.disabled = true;
    });
    const btn = document.querySelector('[data-action="submit-choice"]');
    if (btn) btn.disabled = true;
    recordResult(eid, ok);
    setFeedback(
      '<div class="feedback ' + (ok ? 'ok' : 'bad') + '">' + icon(ok ? 'check' : 'x') +
      '<div><b>' + (ok ? '回答正确！' : '回答错误，正确答案是 ' + String.fromCharCode(65 + e.answer)) + '</b>' +
      '<div style="margin-top:3px">' + inline(e.explain) + '</div>' +
      '<div style="margin-top:8px"><button class="btn btn-sm" data-action="retry-exercise">再做一次</button></div></div></div>'
    );
    if (ok) window.CUI.toast('回答正确 +1', 'ok');
  }

  function submitFill(eid) {
    const e = E.get(eid);
    let allOk = true;
    const wrong = [];
    e.blanks.forEach(function (b, i) {
      const inp = document.getElementById('blank-' + (i + 1));
      if (!inp) return;
      const val = window.CUI.normalizeBlank(inp.value);
      const ok = b.answer.some(function (a) { return window.CUI.normalizeBlank(a) === val; });
      inp.classList.toggle('correct', ok);
      inp.classList.toggle('incorrect', !ok);
      if (!ok) { allOk = false; wrong.push(i + 1); }
    });
    recordResult(eid, allOk);
    if (allOk) {
      const doneText = e.blanks.length === 1 ? '这个空填对了！' : '这 ' + e.blanks.length + ' 个空都填对了！';
      setFeedback('<div class="feedback ok">' + icon('check') + '<div><b>' + doneText + '</b><div style="margin-top:3px">' + inline(e.explain) + '</div></div></div>');
      const btn = document.querySelector('[data-action="submit-fill"]');
      if (btn) btn.disabled = true;
      window.CUI.toast('填空正确 +1', 'ok');
    } else {
      setFeedback('<div class="feedback bad">' + icon('x') + '<div><b>第 ' + wrong.join('、') + ' 空还不对。</b>再检查一下格式符和符号，改完重新提交。</div></div>');
    }
  }

  function submitOutput(eid) {
    const e = E.get(eid);
    const ta = document.getElementById('output-answer');
    if (!ta) return;
    const user = window.CUI.normalizeOut(ta.value);
    const ok = user === window.CUI.normalizeOut(e.answer);
    recordResult(eid, ok);
    setFeedback(
      '<div class="feedback ' + (ok ? 'ok' : 'bad') + '">' + icon(ok ? 'check' : 'x') +
      '<div><b>' + (ok ? '输出完全正确！' : '输出不对，再逐步推演一次。') + '</b>' +
      (ok ? '' : '<div style="margin-top:6px">期望输出：</div><pre style="font-family:var(--mono);white-space:pre-wrap;margin:4px 0 0">' + esc(window.CUI.normalizeOut(e.answer)) + '</pre>') +
      '<div style="margin-top:6px">' + inline(e.explain) + '</div>' +
      '<div style="margin-top:8px"><button class="btn btn-sm" data-action="retry-exercise">再做一次</button></div></div></div>'
    );
    if (ok) window.CUI.toast('输出预测正确 +1', 'ok');
  }

  /* ============================ 学习路径 ============================ */
  function pathPageHTML() {
    const solved = solvedExercises().length;
    const pct = overallPct();
    const blocks = WEEKS.map(function (w) {
      const st = weekStats(w.n);
      const done = st.solved === st.total;
      const cur = currentWeek().n === w.n;
      const firstUnsolved = EXERCISES.find(function (e) { return e.week === w.n && statusOf(e.id) !== 'solved'; }) || EXERCISES.find(function (e) { return e.week === w.n; });
      return (
        '<div class="week-block ' + (done ? 'done' : cur ? 'current' : '') + '">' +
        '<div class="week-card">' +
        '<div class="week-card-head"><span class="week-num">' + (done ? icon('check') : 'W' + w.n) + '</span>' +
        '<div><h3>第 ' + w.n + ' 周 · ' + esc(w.title) + (w.ch ? ' <span class="ch-tag">教材 ' + esc(w.ch) + '</span>' : '') + '</h3><p class="goal">' + esc(w.goal) + '</p></div>' +
        '<div class="week-progress"><b>' + st.pct + '%</b><br><small>' + st.solved + '/' + st.total + ' 题</small></div></div>' +
        window.CUI.bar(st.pct) +
        '<div class="week-topics">' + w.topics.map(function (id) {
          const k = K.get(id);
          return k ? '<a class="topic-chip" href="#/knowledge/' + id + '">' + esc(k.title) + '</a>' : '';
        }).join('') + '</div>' +
        '<div class="week-actions"><a class="btn btn-sm ' + (cur ? 'btn-primary' : '') + '" href="#/practice/' + firstUnsolved.id + '">' +
        (done ? '复习本周' : cur ? '继续本周' : '开始本周') + icon('arrow-right') + '</a>' +
        '<span class="small muted">' + esc(w.subtitle) + '</span></div>' +
        '</div></div>'
      );
    }).join('');

    return (
      '<div class="section-head" style="margin-bottom:16px"><div><h1 style="font-size:26px;font-weight:800;letter-spacing:-.03em">学习路径</h1>' +
      '<p>照着 8 周顺序走：每周一个主题，先读知识点，再做同步练习。每周卡片和知识点页眉都标注了对应教材章节。全部通关，C 语言的基础就齐了。</p></div></div>' +
      '<div class="card path-hero">' + window.CUI.ring(pct, 96) +
      '<div style="flex:1"><h2>总进度 ' + solved + ' / ' + EXERCISES.length + ' 道练习</h2>' +
      '<p>当前在第 ' + currentWeek().n + ' 周。每周的练习都按“理解 → 模仿 → 独立写”排列，卡住时先回看知识点。</p>' +
      '<div class="meta"><span>' + icon('book') + readCount() + '/' + KNOWLEDGE.length + ' 知识点已读</span><span>' + icon('flame') + streakDays() + ' 天连续学习</span><span>' + icon('target') + '通关率 ' + pct + '%</span></div></div></div>' +
      '<div class="timeline">' + blocks + '</div>'
    );
  }

  /* ============================ 错题本 ============================ */
  function wrongPageHTML() {
    const list = wrongExercises();
    return (
      '<div class="section-head" style="margin-bottom:16px"><div><h1 style="font-size:26px;font-weight:800;letter-spacing:-.03em">错题本</h1>' +
      '<p>做错或运行未通过的题会自动收进来；再次做对后自动移出。共 ' + list.length + ' 道待复习。</p></div>' +
      (list.length ? '<button class="btn btn-sm btn-danger" data-action="clear-wrong">' + icon('trash') + '清空错题本</button>' : '') + '</div>' +
      (list.length
        ? list.map(function (e) {
            const p = store.ex[e.id] || {};
            return '<div class="wrong-item"><span class="wi-icon">' + icon('x') + '</span>' +
              '<div><h4>' + esc(e.title) + '</h4><p>第 ' + e.week + ' 周 · ' + TYPES[e.type].label + ' · 上次尝试 ' + window.CUI.formatDate(p.lastAt) + ' · 共 ' + (p.attempts || 0) + ' 次' + (p.lastFailTest ? ' · 卡在第 ' + p.lastFailTest + ' 组用例' : '') + '</p></div>' +
              '<a class="btn btn-sm btn-soft" href="#/practice/' + e.id + '">' + icon('refresh') + '再做一次</a></div>';
          }).join('')
        : '<div class="empty"><div class="empty-art">' + icon('trophy') + '</div><h3>错题本是空的</h3><p>这不是坏事。继续做练习，做错的题会自动出现在这里。</p><a class="btn btn-primary" href="#/practice">' + icon('target') + '去练习</a></div>')
    );
  }

  /* ============================ 搜索 ============================ */
  let searchState = { items: [], index: -1, open: false };

  function scoreText(text, q, weight) {
    text = String(text || '').toLowerCase();
    if (!text) return 0;
    let score = 0;
    if (text === q) score += weight * 3;
    if (text.indexOf(q) >= 0) score += weight;
    q.split(/\s+/).forEach(function (part) { if (part && text.indexOf(part) >= 0) score += 1; });
    return score;
  }

  function searchResults(q) {
    q = q.trim().toLowerCase();
    const ks = [];
    KNOWLEDGE.forEach(function (k) {
      const cat = CAT.get(k.cat);
      const score =
        scoreText(k.title, q, 8) +
        scoreText((k.aliases || []).join(' '), q, 5) +
        scoreText(k.summary, q, 3) +
        scoreText((k.points || []).join(' '), q, 1) +
        scoreText(cat.name, q, 2);
      if (score > 0) ks.push({ k: k, score: score });
    });
    ks.sort(function (a, b) { return b.score - a.score; });

    const es = [];
    EXERCISES.forEach(function (e) {
      const kt = (e.topic || []).map(function (id) { return K.get(id) ? K.get(id).title : ''; }).join(' ');
      const score = scoreText(e.title, q, 8) + scoreText(kt, q, 4) + scoreText(e.prompt, q, 2) + scoreText('第' + e.week + '周', q, 1);
      if (score > 0) es.push({ e: e, score: score });
    });
    es.sort(function (a, b) { return b.score - a.score; });

    const ms = [];
    CRAM_MODULES.forEach(function (m) {
      const hay = [m.title, m.subtitle, m.priority, m.analogy, m.why, (m.checks || []).join(' ')].join(' ').toLowerCase();
      const score = scoreText(m.title, q, 8) + scoreText(m.subtitle, q, 4) + scoreText(hay, q, 1);
      if (score > 0) ms.push({ m: m, score: score });
    });
    ms.sort(function (a, b) { return b.score - a.score; });
    return { ks: ks.slice(0, 7), es: es.slice(0, 6), ms: ms.slice(0, 4) };
  }

  function searchItemHTML(href, iconName, title, sub, typeLabel, idx, tint) {
    return (
      '<button class="search-item" data-action="search-goto" data-href="' + href + '" data-search-index="' + idx + '">' +
      '<span class="si-icon" style="' + (tint ? 'background:' + tint + '22;color:' + tint : '') + '">' + icon(iconName) + '</span>' +
      '<span style="min-width:0"><span class="si-title">' + esc(title) + '</span><span class="si-sub">' + esc(sub) + '</span></span>' +
      '<span class="si-type">' + esc(typeLabel) + '</span></button>'
    );
  }

  function renderSearch(q) {
    const body = document.getElementById('search-results');
    if (!body) return;
    searchState.items = [];
    let html = '';
    let idx = 0;

    function addGroup(label) { html += '<div class="search-group-label">' + esc(label) + '</div>'; }

    if (!q.trim()) {
      addGroup('推荐从这里开始');
      const ks = KNOWLEDGE.filter(function (k) { return !store.read[k.id]; }).slice(0, 4);
      (ks.length ? ks : KNOWLEDGE.slice(0, 4)).forEach(function (k) {
        const href = '#/knowledge/' + k.id;
        searchState.items.push(href);
        html += searchItemHTML(href, 'book', k.title, CAT.get(k.cat).name + ' · 第 ' + k.week + ' 周', '知识点', idx++, CAT.get(k.cat).color);
      });
      addGroup('继续练习');
      const ex = EXERCISES.filter(function (e) { return statusOf(e.id) !== 'solved'; }).slice(0, 3);
      (ex.length ? ex : EXERCISES.slice(0, 3)).forEach(function (e) {
        const href = '#/practice/' + e.id;
        searchState.items.push(href);
        html += searchItemHTML(href, 'target', e.title, '第 ' + e.week + ' 周 · ' + TYPES[e.type].label, '练习', idx++, '#0d9488');
      });
    } else {
      const r = searchResults(q);
      if (r.ms.length) {
        addGroup('期末速成');
        r.ms.forEach(function (x) {
          const href = '#/cram/' + x.m.id;
          searchState.items.push(href);
          html += searchItemHTML(href, 'flame', x.m.title, x.m.subtitle, '速成专题', idx++, '#f59e0b');
        });
      }
      if (r.ks.length) {
        addGroup('知识点');
        r.ks.forEach(function (x) {
          const href = '#/knowledge/' + x.k.id;
          searchState.items.push(href);
          html += searchItemHTML(href, 'book', x.k.title, plain(x.k.summary), '知识点', idx++, CAT.get(x.k.cat).color);
        });
      }
      if (r.es.length) {
        addGroup('练习');
        r.es.forEach(function (x) {
          const href = '#/practice/' + x.e.id;
          searchState.items.push(href);
          html += searchItemHTML(href, 'target', x.e.title, '第 ' + x.e.week + ' 周 · ' + TYPES[x.e.type].label, '练习', idx++, '#0d9488');
        });
      }
      if (!r.ks.length && !r.es.length && !r.ms.length) {
        html = '<div class="search-empty">没有找到“' + esc(q) + '”。试试更短的关键词，比如“指针”“循环”“排序”。</div>';
      }
    }

    body.innerHTML = html;
    searchState.index = searchState.items.length ? 0 : -1;
    updateSearchActive();
  }

  function updateSearchActive() {
    $$('.search-item').forEach(function (el) {
      el.classList.toggle('active', Number(el.getAttribute('data-search-index')) === searchState.index);
    });
    const active = $('.search-item.active');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
  }

  function openSearch() {
    const modal = document.getElementById('search-modal');
    if (!modal) return;
    modalBefore = document.activeElement;
    modal.hidden = false;
    searchState.open = true;
    document.body.style.overflow = 'hidden';
    const input = document.getElementById('search-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    renderSearch('');
  }

  function closeSearch(restore) {
    const modal = document.getElementById('search-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    searchState.open = false;
    if (restore !== false) {
      document.body.style.overflow = '';
      restoreModalFocus();
    }
  }

  /* 弹窗关闭后把键盘焦点还给打开它的按钮 */
  let modalBefore = null;
  function restoreModalFocus() {
    const el = modalBefore;
    modalBefore = null;
    if (el && el.focus && document.contains(el)) {
      try { el.focus(); } catch (e) {}
    }
  }

  /* 让 Tab 在弹窗内部循环，不跑到背后的页面上 */
  function trapFocus(ev, root) {
    if (ev.key !== 'Tab' || !root) return false;
    const focusables = $$('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter(function (el) { return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement; });
    if (!focusables.length) return false;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (ev.shiftKey && (active === first || !root.contains(active))) {
      ev.preventDefault();
      last.focus();
      return true;
    }
    if (!ev.shiftKey && (active === last || !root.contains(active))) {
      ev.preventDefault();
      first.focus();
      return true;
    }
    return false;
  }

  /* ============================ 关于 ============================ */
  function openAbout() {
    closeAbout();
    modalBefore = document.activeElement;
    const el = document.createElement('div');
    el.className = 'about-modal';
    el.id = 'about-modal';
    el.innerHTML =
      '<div class="search-backdrop" data-action="close-about"></div>' +
      '<div class="about-panel" role="dialog" aria-modal="true" aria-label="关于本站" tabindex="-1">' +
      '<button class="icon-btn close-about" data-action="close-about" aria-label="关闭">' + icon('close') + '</button>' +
      '<h2>C·START 使用说明</h2>' +
      '<p>这是一个纯本地的 C 语言学习站：知识点索引 + 与每周作业同步的练习 + 本地 gcc 判题。所有学习记录只保存在你的浏览器里。</p>' +
      '<h3>怎么开始</h3><ul>' +
      '<li>双击 <code class="inline-code">启动学习站-局域网.bat</code>，会自动打开浏览器并启动本地判题服务。</li>' +
      '<li>直接双击 <code class="inline-code">index.html</code> 也能浏览和学习，但编程题只能复制到 Dev-C++ 运行。</li>' +
      '<li>左侧按「学习台 → 知识索引 → 闯关练习」走；卡住时回看知识点，做完的错题会自动进错题本。</li>' +
      '</ul>' +
      '<h3>判题说明</h3><ul>' +
      '<li>判题服务会调用本机 gcc 编译你的代码，再逐组运行测试，比较标准输出。</li>' +
      '<li>比较时会忽略每行末尾空格和文件末尾空行，但不会忽略中间的空格、换行和中文标点。</li>' +
      '<li>代码只在本机临时目录编译运行，不会上传到网络；每组用例最多运行 3 秒、整题最多 15 秒，超出按超时处理，防止死循环卡住页面。</li>' +
      '<li>如果提示找不到 gcc，请安装 Dev-C++（自带 MinGW）或把 gcc 加入 PATH。</li>' +
      '</ul>' +
      '<h3>快捷键</h3><ul>' +
      '<li><kbd>Ctrl</kbd> + <kbd>K</kbd>：全站搜索</li>' +
      '<li><kbd>Ctrl</kbd> + <kbd>Enter</kbd>：在代码编辑器中运行判题</li>' +
      '<li><kbd>Esc</kbd>：关闭搜索 / 弹窗</li>' +
      '</ul>' +
      '<h3>学习建议</h3><p>每天 25 分钟：读 1 个知识点、做 1~2 道题、把错题重做一遍。不要背代码，先用自己的话解释每一行在做什么。</p>' +
      '</div>';
    document.body.appendChild(el);
    const panel = el.querySelector('.about-panel');
    if (panel) { try { panel.focus(); } catch (e) {} }
  }

  function closeAbout() {
    const el = document.getElementById('about-modal');
    if (el) {
      el.remove();
      restoreModalFocus();
    }
  }

  function openSidebar() {
    const sb = document.getElementById('sidebar');
    const scrim = document.getElementById('sidebar-scrim');
    if (sb) sb.classList.add('open');
    if (scrim) scrim.classList.add('show');
  }

  function closeSidebar() {
    const sb = document.getElementById('sidebar');
    const scrim = document.getElementById('sidebar-scrim');
    if (sb) sb.classList.remove('open');
    if (scrim) scrim.classList.remove('show');
  }

  /* ============================ 事件 ============================ */
  function onClick(ev) {
    const target = ev.target.closest('[data-action]');
    const searchItem = ev.target.closest('.search-item');
    if (searchItem && !target) {
      // 兜底：搜索项始终由 data-action 处理
      return;
    }
    if (!target) return;
    const action = target.getAttribute('data-action');
    const id = target.getAttribute('data-id');
    const value = target.getAttribute('data-value');
    const group = target.getAttribute('data-group');

    switch (action) {
      case 'open-search': openSearch(); break;
      case 'close-search': closeSearch(); break;
      case 'open-sidebar': openSidebar(); break;
      case 'close-sidebar': closeSidebar(); break;
      case 'toggle-theme': toggleTheme(); break;
      case 'open-about': openAbout(); break;
      case 'close-about': closeAbout(); break;
      case 'save-progress': saveProgress(); break;
      case 'export-progress': exportProgress(); break;
      case 'import-progress': importProgress(); break;
      case 'save-code': {
        const ok = saveProgress(false);
        window.CUI.toast(ok ? '本题作业已保存，可以下次继续写' : '保存失败，请从侧栏导出备份', ok ? 'ok' : 'bad');
        break;
      }
      case 'mark-read': markRead(id); break;
      case 'mark-manual':
        recordResult(id, true);
        window.CUI.toast('已标记通关，继续下一题', 'ok');
        break;
      case 'show-hint': {
        const e = E.get(id);
        sessionHints[id] = Math.min((sessionHints[id] || 0) + 1, e.hints.length);
        const box = document.getElementById('hints-panel');
        if (box) box.innerHTML = hintsInner(e);
        break;
      }
      case 'toggle-answer': {
        const e = E.get(id);
        if (!e) break;
        const open = !revealedAnswers[id];
        revealedAnswers[id] = open;
        refreshAnswerUI(id);
        if (open) {
          const panel = document.getElementById('answer-panel');
          if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.CUI.toast('已展开答案与讲解，建议看懂后合上自己重做一遍', 'ok');
        }
        break;
      }
      case 'hide-answer': {
        const e = E.get(id);
        if (!e) break;
        revealedAnswers[id] = false;
        refreshAnswerUI(id);
        scrollToAnswerTarget(e);
        window.CUI.toast('答案已收起，试着自己写一遍', 'ok');
        break;
      }
      case 'copy-code': {
        const ta = document.getElementById('code-input');
        if (ta) window.CUI.copy(ta.value);
        break;
      }
      case 'copy-code-block': {
        const codeEl = target.closest('.code');
        const code = codeEl ? codeEl.querySelector('code') : null;
        if (code) window.CUI.copy(code.textContent);
        break;
      }
      case 'reset-code': {
        const e = E.get(id);
        if (!e) break;
        if (!window.confirm('恢复初始代码？当前修改会丢失。')) break;
        const ta = document.getElementById('code-input');
        if (ta) {
          ta.value = defaultCode(e);
          // 触发 input 事件，让行号、字数统计、草稿保存一起刷新
          ta.dispatchEvent(new Event('input'));
          const ed = document.getElementById('editor');
          if (ed) ed.classList.remove('dirty');
          window.CUI.toast('已恢复初始代码', 'ok');
        }
        break;
      }
      case 'run-code': runCode(id); break;
      case 'goto-line': {
        const line = Number(target.getAttribute('data-line')) || 1;
        const ta = document.getElementById('code-input');
        if (!ta) break;
        const lines = ta.value.split('\n');
        let start = 0;
        for (let i = 0; i < line - 1 && i < lines.length; i++) start += lines[i].length + 1;
        const end = start + ((lines[line - 1] || '').length);
        ta.focus();
        try { ta.setSelectionRange(start, end); } catch (e) {}
        const lh = parseFloat(window.getComputedStyle(ta).lineHeight) || 20;
        ta.scrollTop = Math.max(0, (line - 1) * lh - ta.clientHeight / 2);
        ta.dispatchEvent(new Event('scroll'));
        break;
      }
      case 'skip-main':
        view.focus();
        break;
      case 'submit-choice': submitChoice(id); break;
      case 'submit-fill': submitFill(id); break;
      case 'submit-output': submitOutput(id); break;
      case 'retry-exercise': route(); break;
      case 'search-goto': {
        const href = target.getAttribute('data-href');
        closeSearch();
        if (href) location.hash = href;
        break;
      }
      case 'goto-category': {
        filters.knowledge.cat = target.getAttribute('data-cat');
        filters.knowledge.q = '';
        location.hash = '#/knowledge?cat=' + filters.knowledge.cat;
        break;
      }
      case 'filter-knowledge': {
        filters.knowledge.cat = value;
        applyFilterKnowledge();
        try { history.replaceState(null, '', '#/knowledge' + (value === 'all' ? '' : '?cat=' + encodeURIComponent(value))); } catch (e) {}
        break;
      }
      case 'filter-practice': {
        filters.practice[group] = value;
        $$('[data-action="filter-practice"]').forEach(function (b) {
          if (b.getAttribute('data-group') === group) b.classList.toggle('active', b.getAttribute('data-value') === value);
        });
        const list = document.getElementById('practice-list');
        const count = document.getElementById('p-count');
        if (list) list.innerHTML = practiceListHTML();
        if (count) count.textContent = '共 ' + filteredExercises().length + ' 道练习';
        break;
      }
      case 'clear-wrong': {
        if (!window.confirm('确定清空错题本？这不会删除已通关记录。')) break;
        wrongExercises().forEach(function (e) {
          if (store.ex[e.id] && store.ex[e.id].status === 'wrong') delete store.ex[e.id];
        });
        persist();
        refreshChrome();
        route();
        window.CUI.toast('错题本已清空', 'ok');
        break;
      }
      case 'open-exercise': {
        if (id) location.hash = '#/practice/' + id;
        break;
      }
      case 'cram-toggle-done': {
        if (!id || !CM.has(id)) break;
        const nowDone = !store.cram.done[id];
        if (nowDone) store.cram.done[id] = true;
        else delete store.cram.done[id];
        persist();
        refreshChrome();
        route();
        window.CUI.toast(nowDone ? '已标记为掌握，冲刺进度 +1' : '已取消掌握标记', nowDone ? 'ok' : '');
        break;
      }
      case 'cram-toggle-check': {
        if (!id || !/^[\w-]+\|\d+$/.test(id)) break;
        const on = !store.cram.checks[id];
        if (on) store.cram.checks[id] = true;
        else delete store.cram.checks[id];
        persist();
        target.classList.toggle('on', on);
        target.setAttribute('aria-pressed', String(on));
        const mid = id.split('|')[0];
        const m = CM.get(mid);
        const count = document.getElementById('cram-checks-count');
        if (m && count) count.textContent = cramChecksDone(m) + '/' + (m.checks || []).length + ' 已确认';
        refreshChrome();
        break;
      }
      case 'cram-toggle-exam': {
        const box = document.getElementById('cram-exam-answer');
        if (!box) break;
        const open = box.hidden;
        box.hidden = !open;
        target.setAttribute('aria-expanded', String(open));
        target.innerHTML = icon('bulb') + (open ? '收起参考实现与思路' : '展开参考实现与思路');
        break;
      }
      default: break;
    }
  }

  function onKey(ev) {
    if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'k' || ev.key === 'K')) {
      ev.preventDefault();
      openSearch();
      return;
    }
    if (ev.key === 'Escape') {
      closeSearch();
      closeAbout();
      closeSidebar();
      return;
    }
    const aboutEl = document.getElementById('about-modal');
    if (aboutEl) {
      if (ev.key === 'Tab') trapFocus(ev, aboutEl);
      return;
    }
    if (searchState.open) {
      if (ev.key === 'Tab') {
        trapFocus(ev, document.getElementById('search-modal'));
        return;
      }
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        if (searchState.items.length) {
          searchState.index = (searchState.index + 1) % searchState.items.length;
          updateSearchActive();
        }
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (searchState.items.length) {
          searchState.index = (searchState.index - 1 + searchState.items.length) % searchState.items.length;
          updateSearchActive();
        }
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        const active = $('.search-item.active');
        if (active) {
          const href = active.getAttribute('data-href');
          closeSearch();
          if (href) location.hash = href;
        }
      }
      return;
    }
    const tag = (ev.target && ev.target.tagName) || '';
    if (ev.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !ev.target.isContentEditable) {
      ev.preventDefault();
      openSearch();
    }
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('cstart.theme', next); } catch (e) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#070b16' : '#4f46e5');
  }

  /* ============================ 判题服务检测 ============================ */
  function setJudge(status, data) {
    judge.status = status;
    if (data) {
      judge.gcc = data.gcc || '';
      judge.gccVersion = data.gccVersion || '';
      judge.reason = data.reason || '';
    }
    refreshChrome();
    const run = document.getElementById('run-btn');
    if (run) updateSideStatus(run.getAttribute('data-id'));
  }

  async function checkJudge() {
    if (location.protocol === 'file:') {
      setJudge('offline', { reason: '当前是本地文件模式' });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 2500);
    try {
      const res = await judgeFetch('api/health', { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data.ok && data.gcc) {
        setJudge('online', data);
      } else {
        setJudge('offline', { reason: data.reason || '未检测到 gcc' });
      }
    } catch (e) {
      clearTimeout(timer);
      setJudge('offline', { reason: '未连接判题服务' });
    }
  }

  /* ============================ 初始化 ============================ */
  function init() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', document.documentElement.getAttribute('data-theme') === 'dark' ? '#070b16' : '#4f46e5');

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.getElementById('progress-file').addEventListener('change', handleProgressFile);
    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
    window.addEventListener('pagehide', function () { captureDraft(); persist(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { captureDraft(); persist(); }
    });
    window.addEventListener('hashchange', route);
    // 另一个标签页改了进度：同步过来，避免后保存的把先保存的覆盖掉
    window.addEventListener('storage', function (ev) {
      if (ev.key !== D.STORAGE_KEY) return;
      store = loadState();
      if (document.activeElement && document.activeElement.id === 'code-input') refreshChrome();
      else route();
    });

    document.addEventListener('change', function (ev) {
      if (ev.target && ev.target.name === 'choice') {
        const list = document.getElementById('choice-list');
        if (!list) return;
        $$('.choice', list).forEach(function (label) {
          label.classList.toggle('selected', label.getAttribute('data-index') === ev.target.value);
        });
      }
    });

    route();
    checkJudge();

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  init();
})();
