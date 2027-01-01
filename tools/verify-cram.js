/*
 * 校验「期末周突击速成」数据：引用完整性、模板与典型例题代码的编译和输出。
 * 用法：node tools/verify-cram.js   （需要本机有 gcc，可用环境变量 GCC 指定路径）
 * 退出码：全部通过为 0，否则为 1。
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

global.window = global;
const dataDir = path.join(__dirname, '..', 'assets', 'js');
['data-meta.js', 'data-knowledge.js', 'data-exercises.js', 'data-cram.js'].forEach(function (f) {
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(dataDir, f), 'utf8'));
});
const C = window.CSTART;
const CRAM = C.CRAM;
const Kmap = new Map(C.KNOWLEDGE.map(function (k) { return [k.id, k]; }));
const Emap = new Map(C.EXERCISES.map(function (e) { return [e.id, e]; }));
const problems = [];

function findGcc() {
  if (process.env.GCC) return process.env.GCC;
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files (x86)\\Dev-Cpp\\MinGW64\\bin\\gcc.exe',
        'C:\\Program Files\\Dev-Cpp\\MinGW64\\bin\\gcc.exe',
        'C:\\msys64\\ucrt64\\bin\\gcc.exe',
        'C:\\msys64\\mingw64\\bin\\gcc.exe',
        'C:\\MinGW\\bin\\gcc.exe'
      ]
    : [];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return 'gcc';
}
const GCC = findGcc();
const norm = function (s) {
  return String(s == null ? '' : s)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(function (line) { return line.replace(/[ \t]+$/, ''); })
    .join('\n')
    .replace(/\n+$/, '');
};
const tmpRoot = path.join(os.tmpdir(), 'cstart_verify_cram');
fs.mkdirSync(tmpRoot, { recursive: true });

/* 1. 引用与结构检查 */
if (!CRAM || !Array.isArray(CRAM.modules)) {
  console.error('缺少 CSTART.CRAM.modules');
  process.exit(1);
}
const mods = CRAM.modules;
const mid = new Set();
mods.forEach(function (m) {
  if (mid.has(m.id)) problems.push('模块 ID 重复：' + m.id);
  mid.add(m.id);
  [m.title, m.subtitle, m.analogy, m.why, m.template, m.exam, m.pitfalls, m.checks, m.exercises, m.knowledge, m.points].forEach(function (v, i) {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) problems.push(m.id + ' 缺少必填字段 #' + i);
  });
  (m.exercises || []).forEach(function (id) { if (!Emap.has(id)) problems.push(m.id + ' 引用了不存在的练习：' + id); });
  (m.knowledge || []).forEach(function (id) { if (!Kmap.has(id)) problems.push(m.id + ' 引用了不存在的知识点：' + id); });
  (m.points || []).forEach(function (p, i) { if (!p.h || !p.text) problems.push(m.id + ' 讲解点 #' + (i + 1) + ' 不完整'); });
  (m.pitfalls || []).forEach(function (p, i) { if (!p.wrong || !p.right || !p.why) problems.push(m.id + ' 易错点 #' + (i + 1) + ' 不完整'); });
});
(CRAM.plan || []).forEach(function (p) {
  (p.days || []).forEach(function (d) {
    (d.modules || []).forEach(function (id) { if (!mid.has(id)) problems.push(p.id + ' 引用了不存在的模块：' + id); });
  });
});
(CRAM.papers || []).forEach(function (p) {
  (p.exercises || []).forEach(function (id) { if (!Emap.has(id)) problems.push(p.id + ' 引用了不存在的练习：' + id); });
});

/* 2. 编译模板与典型例题代码，并核对典型例题输出 */
function compile(name, code) {
  const dir = path.join(tmpRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(dir, 'main.c');
  const exe = path.join(dir, process.platform === 'win32' ? 'main.exe' : 'main');
  fs.writeFileSync(src, code, 'utf8');
  const flags = [src, '-o', exe, '-std=gnu11', '-O0', '-Wall', '-Wextra', '-D__USE_MINGW_ANSI_STDIO=1', '-lm'];
  let warnText = '';
  try {
    warnText = execFileSync(GCC, flags, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 20000 }) || '';
  } catch (err) {
    problems.push(name + ' 编译失败：' + String((err.stderr || err.message) || '').slice(0, 400).replace(/\s+/g, ' '));
    return null;
  }
  const warns = warnText.split('\n').filter(function (l) { return /warning:/.test(l); });
  if (warns.length) problems.push(name + ' 编译警告 ' + warns.length + ' 条：' + warns[0].trim().slice(0, 160));
  return { dir: dir, exe: exe };
}

let compiled = 0;
let exams = 0;
mods.forEach(function (m) {
  const t = compile(m.id + '-template', m.template.code);
  if (t) { compiled++; fs.rmSync(t.dir, { recursive: true, force: true }); }
  const e = compile(m.id + '-exam', m.exam.solution);
  if (e) {
    compiled++;
    exams++;
    const input = typeof m.exam.input === 'string' && m.exam.input !== '（无输入）' ? m.exam.input : '';
    try {
      const out = execFileSync(e.exe, [], { cwd: e.dir, input: input, encoding: 'utf8', timeout: 5000, stdio: ['pipe', 'pipe', 'pipe'] });
      if (norm(out) !== norm(m.exam.output)) {
        problems.push(m.id + ' 典型例题输出不一致：期望 ' + JSON.stringify(norm(m.exam.output)) + '，实际 ' + JSON.stringify(norm(out)));
      }
    } catch (err) {
      problems.push(m.id + ' 典型例题运行失败：' + String((err.stderr || err.message) || '').slice(0, 200));
    }
    fs.rmSync(e.dir, { recursive: true, force: true });
  }
});

console.log('gcc: ' + GCC);
console.log('速成专题：' + mods.length + ' 个，速查表：' + (CRAM.cheats || []).length + ' 张，模拟卷：' + (CRAM.papers || []).length + ' 套');
console.log('代码编译：' + compiled + ' / ' + (mods.length * 2) + ' 通过；典型例题输出核对：' + exams + ' / ' + mods.length);
if (problems.length) {
  console.log('\n需要处理：\n' + problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log('全部通过，没有编译警告。');
}
