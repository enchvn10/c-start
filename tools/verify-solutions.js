/*
 * 编译全部编程题的参考实现，并逐一跑完题目自带的测试用例。
 * 用法：node tools/verify-solutions.js   （需要本机有 gcc，可用环境变量 GCC 指定路径）
 * 退出码：全部通过为 0，否则为 1。
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

global.window = global;
const dataDir = path.join(__dirname, '..', 'assets', 'js');
['data-meta.js', 'data-knowledge.js', 'data-exercises.js'].forEach(function (f) {
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(dataDir, f), 'utf8'));
});
const EXERCISES = window.CSTART.EXERCISES.filter(function (e) { return e.type === 'code'; });

function findGcc() {
  if (process.env.GCC) return process.env.GCC;
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files (x86)\\Dev-Cpp\\MinGW64\\bin\\gcc.exe',
        'C:\\Program Files\\Dev-Cpp\\MinGW64\\bin\\gcc.exe',
        'C:\\Program Files (x86)\\Dev-Cpp\\MinGW32\\bin\\gcc.exe',
        'C:\\msys64\\ucrt64\\bin\\gcc.exe',
        'C:\\msys64\\mingw64\\bin\\gcc.exe',
        'C:\\MinGW\\bin\\gcc.exe',
        'C:\\TDM-GCC-64\\bin\\gcc.exe',
        'C:\\Program Files\\CodeBlocks\\MinGW\\bin\\gcc.exe'
      ]
    : [];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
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
const tmpRoot = path.join(os.tmpdir(), 'cstart_verify');
fs.mkdirSync(tmpRoot, { recursive: true });

let pass = 0;
let total = 0;
let compiled = 0;
const problems = [];

for (const e of EXERCISES) {
  const dir = path.join(tmpRoot, e.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(dir, 'main.c');
  const exe = path.join(dir, process.platform === 'win32' ? 'main.exe' : 'main');
  fs.writeFileSync(src, e.solution, 'utf8');
  const flags = [src, '-o', exe, '-std=gnu11', '-O0', '-Wall', '-Wextra', '-D__USE_MINGW_ANSI_STDIO=1', '-lm'];
  let outText = '';
  try {
    const r = execFileSync(GCC, flags, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 20000 });
    outText = r || '';
    compiled++;
  } catch (err) {
    // gcc 编译成功但输出警告时不会抛错；抛错说明编译失败
    problems.push(e.id + ' 编译失败：' + String((err.stderr || err.message) || '').slice(0, 400).replace(/\s+/g, ' '));
    continue;
  }
  const warns = outText.split('\n').filter(function (l) { return /warning:/.test(l); });
  if (warns.length) problems.push(e.id + ' 编译警告 ' + warns.length + ' 条：' + warns[0].trim().slice(0, 160));

  (e.tests || []).forEach(function (t, i) {
    total++;
    let out = '';
    try {
      out = execFileSync(exe, [], { cwd: dir, input: t.stdin || '', encoding: 'utf8', timeout: 5000, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (err) {
      problems.push(e.id + ' 第 ' + (i + 1) + ' 组运行失败：' + String((err.stderr || err.message) || '').slice(0, 200));
      return;
    }
    if (norm(out) === norm(t.stdout)) pass++;
    else problems.push(e.id + ' 第 ' + (i + 1) + ' 组输出不一致：期望 ' + JSON.stringify(norm(t.stdout).slice(0, 100)) + '，实际 ' + JSON.stringify(norm(out).slice(0, 100)));
  });
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log('gcc: ' + GCC);
console.log('参考实现：' + compiled + ' / ' + EXERCISES.length + ' 编译通过');
console.log('测试用例：' + pass + ' / ' + total + ' 通过');
if (problems.length) {
  console.log('\n需要处理：\n' + problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log('全部通过，没有编译警告。');
}
