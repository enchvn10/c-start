/* ============================ 判题失败自动诊断 ============================
 * 判题未通过时，对用户代码与失败测试做启发式分析，按可能性排序输出
 * "可能的原因 + 怎么改"。纯前端规则，不需要联网或 AI。
 * 暴露 window.CDIAG.run(code, exercise, judgeData, outcome) -> HTML 字符串
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 统一换行；去掉行尾空白便于比较 */
  function norm(s) {
    return String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '');
  }
  function stripAllWs(s) { return norm(s).replace(/\s+/g, ''); }
  function trimLines(s) {
    return norm(s).split('\n').filter(function (l) { return l.trim() !== ''; });
  }
  /* 按 printf/scanf 语义拆分输出行（整行完全相等才算一行） */
  function firstDiffPos(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
  }
  function nums(s) {
    return (norm(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  }
  function hasCJK(s) { return /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(s); }

  /* 统计代码里 scanf 期望读取的输入项个数 */
  function scanfWants(code) {
    let n = 0;
    const re = /scanf\s*\(\s*"((?:[^"\\]|\\.)*)"/g;
    let m;
    while ((m = re.exec(String(code)))) {
      const fmt = m[1].replace(/%%/g, '').replace(/%\*/g, '');
      const specs = fmt.match(/%[0-9]*(?:l|ll|h|hh)?[diouxXeEfgGsc\[]/g);
      if (specs) n += specs.filter(function (s) { return !/%\s*s/.test(s) || true; }).length;
    }
    return n;
  }
  /* 测试数据提供的输入 token 个数 */
  function stdinTokens(stdin) {
    const t = String(stdin == null ? '' : stdin).trim();
    return t ? t.split(/\s+/).length : 0;
  }

  /* 找 while 循环疑似没有更新循环变量 */
  function whileWithoutUpdate(code) {
    const lines = norm(code).split('\n');
    const out = [];
    const re = /\bwhile\s*\(([^)]*)\)\s*\{/;
    for (let i = 0; i < lines.length; i++) {
      const m = re.exec(lines[i]);
      if (!m) continue;
      const cond = m[1];
      /* 找到这个循环体（简化：到配对大括号为止） */
      let depth = 1, body = [], j = i;
      const after = lines[i].slice(m.index + m[0].length);
      if (after.indexOf('}') !== -1) { /* 单行循环体 */
        body.push(after);
        depth = 0;
      } else {
        body.push(after);
        for (j = i + 1; j < lines.length && depth > 0; j++) {
          const l = lines[j];
          for (const ch of l) {
            if (ch === '{') depth++;
            else if (ch === '}') depth--;
            if (!depth) break;
          }
          if (depth > 0) body.push(l);
        }
      }
      const bodyText = body.join('\n');
      if (/while\s*\(\s*(1|true)\s*\)/.test(cond) && !/\bbreak\b/.test(bodyText)) {
        out.push({ line: i + 1, why: 'while (1) 的循环体里没有 break，会永远转下去' });
        continue;
      }
      const vars = cond.match(/[a-zA-Z_]\w*/g) || [];
      const updates = bodyText.match(/[a-zA-Z_]\w*\s*(\+\+|--|\+=|-=|=[^=]*[+\-*/%])/g) || [];
      const updated = updates.map(function (u) { return (u.match(/[a-zA-Z_]\w*/) || [''])[0]; });
      const missing = vars.filter(function (v) {
        return !['true', '1'].includes(v) && updated.indexOf(v) === -1;
      });
      if (missing.length && /\b(i|j|k|cnt|count|n|num|t|step)\b/.test(missing.join(' '))) {
        out.push({ line: i + 1, why: 'while 条件里的变量（' + missing.join('、') + '）在循环体里没有更新，会死循环' });
      }
    }
    return out;
  }

  /* 代码行号定位：找第一次出现某模式的行 */
  function lineOf(code, re) {
    const lines = norm(code).split('\n');
    for (let i = 0; i < lines.length; i++) if (re.test(lines[i])) return i + 1;
    return 0;
  }

  /* ------------------- 输出对比类发现 ------------------- */
  function outputFindings(expected, actual, r, code, test) {
    const F = [];
    const exp = norm(expected);
    const act = norm(actual);

    if (r.timedOut) {
      F.push({ w: 9, t: '程序超时：多半是死循环，或程序在等更多的输入', d: '运行超过 3 秒被强制结束。', fix: '' });
      const wo = whileWithoutUpdate(code);
      wo.slice(0, 2).forEach(function (x) {
        F.push({ w: 9, line: x.line, t: '第 ' + x.line + ' 行的 while 循环疑似死循环', d: x.why + '。', fix: '在循环体里补上让条件最终不成立的语句（比如 i++;）。' });
      });
      const wants = scanfWants(code);
      const got = stdinTokens(test && test.stdin);
      if (wants > got) {
        F.push({ w: 9, t: '程序想读 ' + wants + ' 个输入，但测试只给了 ' + got + ' 个', d: 'scanf 的个数比测试数据多，程序会一直等输入直到超时。', fix: '检查 scanf 是不是多写了，或循环读取的次数不对。' });
      }
      return F;
    }

    if (r.exitCode != null && r.exitCode < 0) {
      const c = Number(r.exitCode);
      if (c === -1073741819) {
        F.push({ w: 9, t: '程序崩溃了（访问了非法内存 0xC0000005）', d: '常见原因：数组下标越界、还没指向有效内存就用了指针、对 NULL 指针解引用。', fix: '检查数组下标有没有超过范围（比如 a[n]），指针有没有先赋值再使用。' });
      } else if (c === -1073741676) {
        F.push({ w: 9, t: '程序崩溃了（除以 0）', d: '除法或取余时除数是 0。', fix: '除法前先判断除数是否为 0。' });
      } else {
        F.push({ w: 9, t: '程序异常退出（退出码 ' + c + '）', d: '通常是崩溃，检查数组越界、指针、除零。', fix: '' });
      }
      if (stripAllWs(exp) === stripAllWs(act) && act !== '') {
        F.push({ w: 7, t: '输出其实已经对了，是后面崩溃的代码把结果毁了', d: '输出与期望一致但程序异常退出，判题要求正常结束。', fix: '把输出之后的那段代码检查一遍（越界/指针），或者删掉多余的实验代码。' });
      }
      return F;
    }

    if (r.exitCode != null && Number(r.exitCode) > 0) {
      const ln = lineOf(code, /return\s+(1|-?2|EXIT_FAILURE)\s*;/);
      F.push({
        w: 8, line: ln,
        t: '程序主动返回了 ' + r.exitCode + '，判题要求 main 正常返回 0' + (ln ? '（第 ' + ln + ' 行）' : ''),
        d: '输出是否正确另说，程序必须以 return 0; 结束。',
        fix: ln ? '检查第 ' + ln + ' 行：如果是"出错了才 return 1"的写法，说明这个分支被触发了；如果 main 结尾没有 return 0；就补上。' : '在 main 函数最后补上 return 0;。'
      });
    }

    if (act === '') {
      F.push({ w: 8, t: '程序没有输出任何内容', d: '期望有输出但实际为空（程序正常结束了）。', fix: '检查：结果是不是忘了 printf？输出语句是不是写在了永远不会执行的分支里？' });
      const wants = scanfWants(code);
      const got = stdinTokens(test && test.stdin);
      if (wants > got) {
        F.push({ w: 6, t: 'scanf 想读 ' + wants + ' 个输入，测试只给了 ' + got + ' 个', d: 'scanf 返回后变量没有被赋值，后面算出来的结果自然不对。', fix: '让 scanf 的个数和测试输入一一对应。' });
      }
      return F;
    }

    /* 中文提示文字污染输出 */
    if (hasCJK(act) && !hasCJK(exp)) {
      F.push({
        w: 9,
        t: '输出里混入了中文提示文字',
        d: '判题要求严格相等：printf 里"请输入""请输出"这类提示要去掉，只输出结果本身。',
        fix: '把 printf("请输入…") 这类语句删掉；scanf 之前不需要任何提示。'
      });
      return F;
    }

    /* 内容一样，只是空格/换行不同 */
    if (stripAllWs(exp) === stripAllWs(act)) {
      const expLines = trimLines(exp), actLines = trimLines(act);
      let detail = '';
      if (expLines.length && actLines.length) {
        for (let i = 0; i < Math.max(expLines.length, actLines.length); i++) {
          if ((expLines[i] || '') !== (actLines[i] || '')) {
            detail = '第 ' + (i + 1) + ' 行：期望「' + (expLines[i] || '（空）') + '」，实际「' + (actLines[i] || '（空）') + '」';
            break;
          }
        }
      }
      F.push({
        w: 8, t: '输出内容对了，但空格 / 换行不一致', d: detail || '逐字符比较时不一致，内容本身没问题。',
        fix: 'printf 的格式串里补上 \\n（每行结束）或去掉多余的空格；数字之间通常用单个空格分隔，结尾不要多余空格。'
      });
      return F;
    }

    /* 数字层面的分析 */
    const eStrs = norm(exp).match(/-?\d+(?:\.\d+)?/g) || [];
    const aStrs = norm(act).match(/-?\d+(?:\.\d+)?/g) || [];
    if (eStrs.length && aStrs.length && eStrs.length === aStrs.length) {
      const decd = function (s) { return s.indexOf('.') === -1 ? 0 : s.split('.')[1].length; };
      let offByOne = true, needFmt = false;
      for (let i = 0; i < eStrs.length; i++) {
        const ev = parseFloat(eStrs[i]), av = parseFloat(aStrs[i]);
        if (ev !== av) {
          const d = Math.abs(ev - av);
          if (!(Number.isInteger(ev) && Number.isInteger(av) && d === 1)) offByOne = false;
          if (decd(eStrs[i]) <= 2 && decd(aStrs[i]) >= 3) needFmt = true;
        }
      }
      if (needFmt) {
        F.push({ w: 8, t: '数值算对了，但小数位数不对', d: '比如期望 3.14，实际输出 3.141590。', fix: 'printf 时写 printf("%.2f", x)，位数和题目要求一致。' });
      }
      if (offByOne) {
        F.push({ w: 8, t: '结果都恰好差 1', d: '每个数都差 1，典型的是循环多跑/少跑一次，或起始值差 1。', fix: '检查循环边界：for (i = 0; i < n) 与 for (i = 1; i <= n) 差一次；看题目要求从 0 还是从 1 开始。' });
      }
    }

    /* 前缀/后缀差异 → 定位到行 */
    const expLines = trimLines(exp), actLines = trimLines(act);
    if (expLines.length > 1 && actLines.length > 1) {
      let same = 0;
      while (same < expLines.length && same < actLines.length && expLines[same] === actLines[same]) same++;
      if (same >= 1 && same < Math.max(expLines.length, actLines.length)) {
        F.push({
          w: 7,
          t: '前 ' + same + ' 行是对的，从第 ' + (same + 1) + ' 行开始不一样',
          d: '期望：' + (expLines[same] || '（无）') + ' / 实际：' + (actLines[same] || '（无）'),
          fix: '前面已正确，重点检查后半段对应的循环/分支（往往是后半段边界或条件写反）。'
        });
      } else if (expLines.length !== actLines.length) {
        F.push({ w: 6, t: '行数不同：期望 ' + expLines.length + ' 行，实际 ' + actLines.length + ' 行', d: '循环次数或换行位置不对。', fix: '对照每行该输出什么，检查循环次数与 \\n 的位置。' });
      }
    }

    /* 数字个数不同 → 循环次数问题 */
    const en2 = nums(exp), an2 = nums(act);
    if (en2.length && an2.length && en2.length !== an2.length) {
      F.push({ w: 7, t: '输出的数字个数不一样（期望 ' + en2.length + ' 个，实际 ' + an2.length + ' 个）', d: '多半是循环次数不对：少跑了一圈，或把多个结果打在了同一行。', fix: '数一下题目要输出几个数，检查循环的起止条件。' });
    }
    if (/\.\d/.test(exp) && !/\.\d/.test(act)) {
      const ln = lineOf(code, /\/(?![/*])/);
      F.push({
        w: 6, line: ln,
        t: '期望有小数，实际全是整数' + (ln ? '（第 ' + ln + ' 行附近有除法）' : ''),
        d: '两个 int 相除会丢掉小数部分（5 / 2 = 2）。',
        fix: '把变量改成 double，或写成 (double)a / b，再用 %f 输出。'
      });
    }

    /* 通用兜底：指出第一处差异 */
    const p = firstDiffPos(exp, act);
    if (p < Math.max(exp.length, act.length)) {
      const ctx = function (s, at) {
        const st = Math.max(0, at - 18);
        return (st > 0 ? '…' : '') + s.slice(st, at + 18) + (at + 18 < s.length ? '…' : '');
      };
      F.push({
        w: 5, t: '第一个不同的字符在第 ' + (p + 1) + ' 个位置',
        d: '期望附近：「' + ctx(exp, p) + '」；实际附近：「' + ctx(act, p) + '」',
        fix: '从这个位置往前找：多半是这一小段的格式或数值错了。'
      });
    }
    return F;
  }

  /* ------------------- 编译失败类发现 ------------------- */
  function compileFindings(code, msgs) {
    const F = [];
    const errs = msgs.filter(function (x) { return x.kind === 'err'; });
    if (errs.length) {
      const first = errs[0];
      F.push({ w: 9, line: first.line, t: '先改第 ' + first.line + ' 行的错误：' + first.hint, d: '编译器是从上往下报错的，第一条错误修好后，后面的错误常常会跟着消失。', fix: '点击上面的错误条目可以跳到编辑器对应行。' });
      if (errs.length > 1) F.push({ w: 5, t: '还有 ' + (errs.length - 1) + ' 个编译错误', d: '它们很可能都是第一条错误连锁引起的。', fix: '改完第一条再运行，看剩下的是不是自动消失。' });
    }
    /* 分号类错误提示缺失时的兜底 */
    if (!errs.some(function (x) { return /分号|semicolon/i.test(x.hint + x.raw); })) {
      if (/\b(int|double|float|char|long)\s+\w+[^;{]*\n\s*(int|double|float|char|return|printf|scanf)/.test(code)) {
        F.push({ w: 4, t: '顺带检查：变量定义后面是不是漏了分号', d: '', fix: '' });
      }
    }
    return F;
  }

  /* ------------------- 汇总渲染 ------------------- */
  function dedupe(F) {
    const seen = {};
    return F.filter(function (x) {
      const k = x.t;
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }

  function run(code, e, data, outcome) {
    try {
      if (!window.__APP__ || !window.__APP__.parseGccMessages) { /* 编译信息解析在 app.js */ }
      let F = [];
      if (outcome && outcome.compileFailed) {
        const msgs = (window.__APP__ && window.__APP__.parseGccMessages ? window.__APP__.parseGccMessages((data && data.compile && data.compile.output) || '') : []);
        F = compileFindings(code, msgs);
      } else if (data && data.results) {
        const idx = outcome && outcome.failIndex ? outcome.failIndex - 1 : 0;
        const r = data.results[idx] || data.results[0];
        const t = (e && e.tests && e.tests[idx]) || null;
        if (r && !r.passed) {
          const expected = (window.CUI && window.CUI.normalizeOut ? window.CUI.normalizeOut(t ? t.stdout : '') : norm(t ? t.stdout : ''));
          const actual = (window.CUI && window.CUI.normalizeOut ? window.CUI.normalizeOut(r.stdout) : norm(r.stdout));
          F = outputFindings(expected, actual, r, code, t);
        }
      }
      F = dedupe(F.filter(function (x) { return x && x.t; })).sort(function (a, b) { return b.w - a.w; }).slice(0, 4);
      if (!F.length) return '';
      const items = F.map(function (x) {
        return '<li' + (x.line ? ' data-line="' + x.line + '"' : '') + '>' +
          '<b>' + esc(x.t) + '</b>' +
          (x.d ? '<div class="diag-why">' + esc(x.d) + '</div>' : '') +
          (x.fix ? '<div class="diag-fix">改法：' + esc(x.fix) + '</div>' : '') +
          '</li>';
      }).join('');
      return '<div class="diag-panel"><div class="diag-head">' +
        '<b>自动诊断</b><span class="dh-sub">按可能性排序，先试第一条</span></div>' +
        '<ol class="diag-list">' + items + '</ol></div>';
    } catch (err) {
      return '';
    }
  }

  window.CDIAG = { run: run };
})();
