/* 判题失败自动诊断 — 单元测试（不依赖浏览器/判题服务） */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

global.window = {};
eval(fs.readFileSync(path.join(root, 'assets/js/ui.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'assets/js/diagnose.js'), 'utf8'));
const D = window.CDIAG;
if (!D) { console.error('CDIAG 未注册'); process.exit(1); }

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name); }
}
function has(html, kw) { return String(html).indexOf(kw) !== -1; }

const code = '#include <stdio.h>\nint main(void){int a,b;scanf("%d %d",&a,&b);printf("%d\\n",a+b);return 0;}\n';
const e = { tests: [{ stdin: '2 3\n', stdout: '5\n' }, { stdin: '-1 4\n', stdout: '3\n' }] };

console.log('1) 死循环（while 没更新循环变量）');
{
  const bad = '#include <stdio.h>\nint main(void){int i=0,n;scanf("%d",&n);while(i<n){printf("%d\\n",i);}\nreturn 0;}\n';
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: true, stdout: '0\n0\n', exitCode: null }] };
  const html = D.run(bad, { tests: [{ stdin: '5\n', stdout: '0\n1\n2\n3\n4\n' }] }, data, { failIndex: 1 });
  check('指出死循环', has(html, '死循环'));
  check('提示循环变量未更新', has(html, '没有更新'));
  check('带行号', has(html, '第 2 行'));
}

console.log('2) 中文提示文字污染输出');
{
  const bad = code.replace('printf("%d\\n",a+b)', 'printf("请输入两个数");printf("和是%d\\n",a+b)');
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: '请输入两个数和是5\n', exitCode: 0 }] };
  const html = D.run(bad, e, data, { failIndex: 1 });
  check('识别提示文字污染', has(html, '中文提示'));
}

console.log('3) 空格/换行不一致（内容其实对了）');
{
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: '5', exitCode: 0 }] };
  const html = D.run(code, e, data, { failIndex: 1 });
  check('识别为格式差异', has(html, '空格 / 换行不一致'));
}

console.log('4) 崩溃（空指针 0xC0000005）');
{
  const bad = '#include <stdio.h>\nint main(void){puts("hi");fflush(stdout);int *p=0;*p=1;return 0;}\n';
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: 'hi\n', exitCode: -1073741819 }] };
  const html = D.run(bad, { tests: [{ stdin: '', stdout: 'hi\n' }] }, data, { failIndex: 1 });
  check('识别崩溃类型', has(html, '非法内存'));
}

console.log('5) 除零崩溃');
{
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: '', exitCode: -1073741676 }] };
  const html = D.run(code, e, data, { failIndex: 1 });
  check('识别除零', has(html, '除以 0'));
}

console.log('6) return 1 非零退出');
{
  const bad = '#include <stdio.h>\nint main(void){puts("5");return 1;}\n';
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: '5\n', exitCode: 1 }] };
  const html = D.run(bad, { tests: [{ stdin: '', stdout: '5\n' }] }, data, { failIndex: 1 });
  check('指出非零退出码', has(html, 'return 0'));
}

console.log('7) scanf 个数多于测试输入');
{
  const bad = code.replace('scanf("%d %d",&a,&b)', 'scanf("%d %d %d",&a,&b,&a)');
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: true, stdout: '', exitCode: null }] };
  const html = D.run(bad, e, data, { failIndex: 1 });
  check('指出输入个数不匹配', has(html, '想读 3 个输入'));
}

console.log('8) 差 1（循环边界）');
{
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: '0 1 2 3 4\n', exitCode: 0 }] };
  const html = D.run(code, { tests: [{ stdin: '5\n', stdout: '1 2 3 4 5\n' }] }, data, { failIndex: 1 });
  check('识别差 1', has(html, '差 1'));
}

console.log('9) 小数格式');
{
  const data = { compile: { success: true }, results: [{ passed: false, timedOut: false, stdout: '3.141590\n', exitCode: 0 }] };
  const html = D.run(code, { tests: [{ stdin: '3\n', stdout: '3.14\n' }] }, data, { failIndex: 1 });
  check('提示 %.2f', has(html, '%.2f'));
}

console.log('10) 编译失败（缺分号）');
{
  const bad = '#include <stdio.h>\nint main(void){printf("hi\\n")\nreturn 0;}\n';
  const data = { compile: { success: false, output: 'main.c:3:19: error: expected \';\' before \'return\'\n' } };
  const appSrc = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
  const rules = appSrc.match(/const GCC_HINT_RULES[\s\S]*?\];/);
  const fn = appSrc.match(/function parseGccMessages[\s\S]*?\n  \}/);
  if (!rules || !fn) { console.log('  ✗ 未提取到 parseGccMessages'); fail++; }
  else {
    eval(rules[0].replace(/^const/, 'var'));
    eval('window.__APP__ = { parseGccMessages: ' + fn[0] + ' };');
    const html = D.run(bad, e, data, { compileFailed: true });
    check('给出首错行号与建议', has(html, '第 3 行') && has(html, '先改'));
  }
}

console.log('11) 全部通过时不输出诊断');
{
  const data = { compile: { success: true }, results: [{ passed: true, timedOut: false, stdout: '5\n', exitCode: 0 }] };
  const html = D.run(code, e, data, { failIndex: 0 });
  check('无诊断卡片', html === '');
}

console.log('\n结果:', pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
