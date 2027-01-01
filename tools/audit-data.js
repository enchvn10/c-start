/*
 * 题库与周计划的一致性检查。
 * 用法：node tools/audit-data.js
 * 退出码：没有问题时为 0，否则为 1。
 */
'use strict';
const fs = require('fs');
const path = require('path');

global.window = global;
const dataDir = path.join(__dirname, '..', 'assets', 'js');
['data-meta.js', 'data-knowledge.js', 'data-exercises.js', 'data-cram.js'].forEach(function (f) {
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(dataDir, f), 'utf8'));
});
const C = window.CSTART;
const K = C.KNOWLEDGE;
const E = C.EXERCISES;
const Kmap = new Map(K.map(function (k) { return [k.id, k]; }));
const Emap = new Map(E.map(function (e) { return [e.id, e]; }));
const problems = [];

function dup(arr) {
  const s = new Set();
  const d = [];
  arr.forEach(function (x) { if (s.has(x)) d.push(x); s.add(x); });
  return d;
}
if (dup(K.map(function (k) { return k.id; })).length) problems.push('知识点 ID 重复：' + dup(K.map(function (k) { return k.id; })).join(', '));
if (dup(E.map(function (e) { return e.id; })).length) problems.push('练习 ID 重复：' + dup(E.map(function (e) { return e.id; })).join(', '));

E.forEach(function (e) {
  (e.topic || []).forEach(function (t) { if (!Kmap.has(t)) problems.push(e.id + ' 引用了不存在的知识点 ' + t); });
  if (!e.topic || !e.topic.length) problems.push(e.id + ' 没有关联知识点');
  else if (!Kmap.has(e.topic[0])) problems.push(e.id + ' 主知识点无效');
  if (!C.TYPES[e.type]) problems.push(e.id + ' 题型无效：' + e.type);
  if (!e.title || !e.prompt) problems.push(e.id + ' 缺少标题或描述');
  if (!e.explain) problems.push(e.id + ' 缺少 explain');
  if (!e.hints || !e.hints.length) problems.push(e.id + ' 缺少提示');
  if (e.type === 'code') {
    if (!e.solution) problems.push(e.id + ' 缺少参考实现');
    if (!e.tests || !e.tests.length) problems.push(e.id + ' 缺少测试用例');
    if (!e.requirements || !e.requirements.length) problems.push(e.id + ' 缺少题目要求');
    (e.tests || []).forEach(function (t, i) {
      if (typeof t.stdout !== 'string') problems.push(e.id + ' 第 ' + (i + 1) + ' 组用例缺少 stdout');
      if (!t.label) problems.push(e.id + ' 第 ' + (i + 1) + ' 组用例缺少 label');
    });
  }
  if (e.type === 'fill') {
    const n = (e.code.match(/\{\{\d+\}\}/g) || []).length;
    if (n !== e.blanks.length) problems.push(e.id + ' 占位符数量与 blanks 不一致');
  }
  if (e.type === 'choice') {
    if (!Array.isArray(e.options) || !(e.answer >= 0 && e.answer < e.options.length)) problems.push(e.id + ' 选项或答案无效');
    else if (e.options.length !== new Set(e.options).size) problems.push(e.id + ' 有重复选项');
  }
  if (e.type === 'output') {
    if (typeof e.answer !== 'string' || !e.answer) problems.push(e.id + ' 缺少 answer');
    if (e.code == null) problems.push(e.id + ' 缺少 code');
  }
});

K.forEach(function (k) {
  if (!C.CATEGORIES.find(function (c) { return c.id === k.cat; })) problems.push(k.id + ' 分类无效：' + k.cat);
  if (!C.WEEKS.find(function (w) { return w.n === k.week; })) problems.push(k.id + ' 周次无效：' + k.week);
  (k.related || []).forEach(function (r) { if (!Emap.has(r)) problems.push(k.id + ' 的 related 引用了不存在的练习 ' + r); });
  ['title', 'summary', 'points', 'syntax', 'example', 'pitfalls', 'tip', 'read'].forEach(function (f) {
    const v = k[f];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) problems.push(k.id + ' 缺少字段 ' + f);
  });
});

const inWeek = new Set(C.WEEKS.flatMap(function (w) { return w.topics; }));
K.forEach(function (k) { if (!inWeek.has(k.id)) problems.push(k.id + ' 没有挂到任何一周的 topics 里'); });
C.WEEKS.forEach(function (w) {
  w.topics.forEach(function (t) { if (!Kmap.has(t)) problems.push('第 ' + w.n + ' 周引用了不存在的知识点 ' + t); });
});

const CRAM = C.CRAM || { modules: [], plan: [], cheats: [], papers: [] };
const CM = new Map(CRAM.modules.map(function (m) { return [m.id, m]; }));
if (dup(CRAM.modules.map(function (m) { return m.id; })).length) problems.push('速成专题 ID 重复：' + dup(CRAM.modules.map(function (m) { return m.id; })).join(', '));
CRAM.modules.forEach(function (m) {
  (m.exercises || []).forEach(function (id) { if (!Emap.has(id)) problems.push(m.id + ' 引用了不存在的练习 ' + id); });
  (m.knowledge || []).forEach(function (id) { if (!Kmap.has(id)) problems.push(m.id + ' 引用了不存在的知识点 ' + id); });
});
(CRAM.plan || []).forEach(function (p) {
  (p.days || []).forEach(function (d) {
    (d.modules || []).forEach(function (id) { if (!CM.has(id)) problems.push(p.id + ' 引用了不存在的速成专题 ' + id); });
  });
});
(CRAM.papers || []).forEach(function (p) {
  (p.exercises || []).forEach(function (id) { if (!Emap.has(id)) problems.push(p.id + ' 引用了不存在的练习 ' + id); });
});

const perWeekE = {};
const perWeekK = {};
const byType = {};
E.forEach(function (e) { perWeekE[e.week] = (perWeekE[e.week] || 0) + 1; });
K.forEach(function (k) { perWeekK[k.week] = (perWeekK[k.week] || 0) + 1; });
E.forEach(function (e) { byType[e.type] = (byType[e.type] || 0) + 1; });
const tests = E.filter(function (e) { return e.type === 'code'; }).reduce(function (n, e) { return n + e.tests.length; }, 0);

console.log('知识点 ' + K.length + ' 个，练习 ' + E.length + ' 道（' + JSON.stringify(byType) + '），编程题测试用例 ' + tests + ' 组');
console.log('期末速成：' + CRAM.modules.length + ' 个专题、' + (CRAM.cheats || []).length + ' 张速查表、' + (CRAM.papers || []).length + ' 套模拟卷');
console.log('每周练习数 ' + JSON.stringify(perWeekE) + '；每周知识点数 ' + JSON.stringify(perWeekK));
if (problems.length) {
  console.log('\n发现 ' + problems.length + ' 个问题：\n' + problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log('数据一致，没有发现问题。');
}
