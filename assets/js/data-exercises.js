/* C·START 题库：同步练习，编程题带真实测试用例，可在本地 gcc 判题 */
(function () {
  const CSTART = (window.CSTART = window.CSTART || {});

  /* ---------- 期望输出生成器：避免手写空格出错 ---------- */
  function multiplesOut(n, k) {
    const lines = [];
    let line = '';
    let count = 0;
    for (let i = k; i <= n; i += k) {
      line += String(i).padEnd(4, ' ');
      count++;
      if (count % 10 === 0) {
        lines.push(line.replace(/\s+$/, ''));
        line = '';
      }
    }
    if (line) lines.push(line.replace(/\s+$/, ''));
    return lines.join('\n');
  }

  function nineTableOut() {
    const lines = [];
    for (let i = 1; i <= 9; i++) {
      let line = '';
      for (let j = 1; j <= i; j++) {
        line += j + '*' + i + '=' + String(i * j).padEnd(3, ' ');
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    return lines.join('\n');
  }

  function pyramidOut(n) {
    const lines = [];
    for (let i = 1; i <= n; i++) {
      lines.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
    }
    return lines.join('\n');
  }

  function azOut() {
    const arr = [];
    for (let i = 0; i < 26; i++) arr.push(String.fromCharCode(65 + i));
    return arr.join(' ');
  }

  const E = [
    /* ================= 第 1 周 ================= */
    {
      id: 'w1-hello',
      title: '第一个程序：Hello, C!',
      week: 1,
      type: 'code',
      level: 1,
      topic: ['k-hello', 'k-printf'],
      prompt: '编写你的第一个 C 程序，在屏幕上输出一行 Hello, C!。别小看它，跑通这一步，后面的所有练习都有了地基。',
      requirements: ['只输出一行 `Hello, C!`', '使用 printf 输出', '程序正常 return 0'],
      tests: [{ stdin: '', stdout: 'Hello, C!\n', label: '固定输出' }],
      hints: ['字符串要放在双引号里：printf("Hello, C!\\n");', '\\n 表示换行，写在双引号内部。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    printf("Hello, C!\n");
    return 0;
}`,
      explain: 'printf 把双引号内的内容原样输出，\\n 让光标换到下一行。注意最后的分号和 return 0。'
    },
    {
      id: 'w1-quote',
      title: '转义字符：打印带引号的对话',
      week: 1,
      type: 'code',
      level: 2,
      topic: ['k-printf', 'k-style'],
      prompt: '输出两行英文对话，注意句子里的双引号和撇号。这是作业里最容易在转义上翻车的一题。',
      requirements: [
        '第一行：`"I\'m tired. Would you do me a favor?", Bob says.`',
        '第二行：`John says "My pleasure."`',
        '不能多输出提示语或空行'
      ],
      tests: [{
        stdin: '',
        stdout: `"I'm tired. Would you do me a favor?", Bob says.
John says "My pleasure."`,
        label: '固定输出'
      }],
      hints: ['字符串里的双引号要写成 \\"', '撇号可以写成 \\\'，也可以直接写 \'。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    printf("\"I\'m tired. Would you do me a favor?\", Bob says.\n");
    printf("John says \"My pleasure.\"\n");
    return 0;
}`,
      explain: '双引号是字符串的边界，想在字符串里显示双引号，就要用反斜杠转义：\\"。撇号在双引号字符串里可以直接写。'
    },
    {
      id: 'w1-base',
      title: '进制转换：十进制 / 八进制 / 十六进制',
      week: 1,
      type: 'code',
      level: 2,
      topic: ['k-printf', 'k-int', 'k-scanf'],
      prompt: '输入一个整数，用一行输出它的十进制、八进制和十六进制表示。',
      requirements: [
        '输入一个整数 n',
        '输出格式：`十进制=n，八进制=o，十六进制=x`（中文逗号）',
        '十六进制用小写字母，不要加 0x 前缀'
      ],
      tests: [
        { stdin: '255\n', stdout: '十进制=255，八进制=377，十六进制=ff', label: '255' },
        { stdin: '8\n', stdout: '十进制=8，八进制=10，十六进制=8', label: '8' },
        { stdin: '0\n', stdout: '十进制=0，八进制=0，十六进制=0', label: '0' }
      ],
      hints: ['%d 十进制、%o 八进制、%x 十六进制', '一次 printf 可以放多个占位符，参数按顺序对应。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    printf("十进制=%d，八进制=%o，十六进制=%x\n", n, n, n);
    return 0;
}`,
      explain: '同一个整数可以按不同进制输出，printf 的 %o 和 %x 只是换了一种“写法”，值本身没有变化。'
    },
    {
      id: 'w1-f2c',
      title: '华氏温度转摄氏温度',
      week: 1,
      type: 'code',
      level: 2,
      topic: ['k-float', 'k-scanf', 'k-operator'],
      prompt: '输入华氏温度 F，按公式 C = (F - 32) / 1.8 计算摄氏温度，保留两位小数输出。',
      requirements: ['用 double 保存温度', '输出格式：`摄氏度=%.2f`', '保留两位小数'],
      tests: [
        { stdin: '32\n', stdout: '摄氏度=0.00', label: '冰点' },
        { stdin: '212\n', stdout: '摄氏度=100.00', label: '沸点' },
        { stdin: '98.6\n', stdout: '摄氏度=37.00', label: '体温' }
      ],
      hints: ['double 对应的 scanf 格式符是 %lf', 'printf 输出 double 用 %f 或 %.2f。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    double f, c;
    scanf("%lf", &f);
    c = (f - 32) / 1.8;
    printf("摄氏度=%.2f\n", c);
    return 0;
}`,
      explain: '1.8 是浮点字面量，所以 (f - 32) / 1.8 会自动做浮点除法；如果写成 18 / 10 就会变成整数除法。'
    },
    {
      id: 'w1-case',
      title: '小写字母转大写',
      week: 1,
      type: 'code',
      level: 2,
      topic: ['k-char', 'k-scanf'],
      prompt: '输入一个小写字母，输出它对应的大写字母。',
      requirements: ['输入范围是 a~z', '只输出转换后的字符', '不要输出提示语'],
      tests: [
        { stdin: 'a\n', stdout: 'A', label: 'a' },
        { stdin: 'z\n', stdout: 'Z', label: 'z' },
        { stdin: 'm\n', stdout: 'M', label: 'm' }
      ],
      hints: ['小写字母的 ASCII 比对应大写字母大 32', '也可以写成 c - \'a\' + \'A\'。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char c;
    scanf("%c", &c);
    c = c - 'a' + 'A';
    printf("%c\n", c);
    return 0;
}`,
      explain: '字符在内存里存的是 ASCII 码，大小写字母的编码差是固定的 32；用 \'a\'、\'A\' 做参照比直接减 32 更好记。'
    },
    {
      id: 'w1-letter',
      title: '字母序号：a~j 对应 0~9',
      week: 1,
      type: 'code',
      level: 2,
      topic: ['k-char', 'k-operator'],
      prompt: '输入 a~j 中的一个小写字母，输出它对应的序号 0~9。',
      requirements: ['输入范围 a~j', '输出一个整数', '用 c - \'a\' 计算，不要写 10 个 if'],
      tests: [
        { stdin: 'a\n', stdout: '0', label: 'a' },
        { stdin: 'e\n', stdout: '4', label: 'e' },
        { stdin: 'j\n', stdout: '9', label: 'j' }
      ],
      hints: ['\'a\' 的编码是 97，\'j\' 是 106', 'c - \'a\' 的结果就是 0~9。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char c;
    scanf("%c", &c);
    printf("%d\n", c - 'a');
    return 0;
}`,
      explain: '相邻字母的编码也是相邻的，所以两个字符相减就能得到它们的“距离”。'
    },
    {
      id: 'w1-circle',
      title: '圆的面积与周长',
      week: 1,
      type: 'code',
      level: 3,
      topic: ['k-float', 'k-const', 'k-operator'],
      prompt: '输入圆的半径 r，计算并输出面积和周长，保留两位小数，π 取 3.1415926。',
      requirements: ['面积 = πr²，周长 = 2πr', '输出格式：`面积=%.2f 周长=%.2f`', '用 const 定义 π'],
      tests: [
        { stdin: '2\n', stdout: '面积=12.57 周长=12.57', label: 'r=2' },
        { stdin: '1\n', stdout: '面积=3.14 周长=6.28', label: 'r=1' },
        { stdin: '2.5\n', stdout: '面积=19.63 周长=15.71', label: 'r=2.5' }
      ],
      hints: ['r 用 double，scanf 用 %lf', 'π 可以写成 const double PI = 3.1415926;'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    const double PI = 3.1415926;
    double r;
    scanf("%lf", &r);
    printf("面积=%.2f 周长=%.2f\n", PI * r * r, 2 * PI * r);
    return 0;
}`,
      explain: '面积是 πr²，周长是 2πr；把 π 定义成 const，既避免抄错，也方便以后调整精度。'
    },
    {
      id: 'w1-scanf',
      title: '填空：scanf 的格式符与取地址',
      week: 1,
      type: 'fill',
      level: 1,
      topic: ['k-scanf', 'k-float'],
      prompt: '下面程序要读入一个整数和一个 double，请补全三个空。',
      code: String.raw`#include <stdio.h>

int main(void) {
    int n;
    double x;

    scanf("{{1}}", {{2}}n);
    scanf("{{3}}", &x);
    printf("n=%d x=%.1f\n", n, x);
    return 0;
}`,
      blanks: [
        { answer: ['%d'], hint: 'int 用哪个格式符？' },
        { answer: ['&'], hint: 'scanf 需要变量的地址' },
        { answer: ['%lf'], hint: 'double 在 scanf 里要用 lf' }
      ],
      hints: ['第一个空是 int 的格式符。', '第二个空只差一个符号。', '第三个空：double 的 scanf 格式符是 %lf。'],
      explain: 'scanf 通过地址把读到的值写回变量；int 用 %d，double 用 %lf。'
    },
    {
      id: 'w1-printf',
      title: '选择：printf 的宽度与对齐',
      week: 1,
      type: 'choice',
      level: 2,
      topic: ['k-printf'],
      prompt: '下面这行代码的输出是什么？',
      code: String.raw`printf("%5.2f|%-4d|", 3.14159, 7);`,
      options: ['3.14|7   |', ' 3.14|7   |', '3.14|   7|', ' 3.14|   7|'],
      answer: 1,
      hints: ['%5.2f：总宽 5，保留两位小数。', '%-4d：宽度 4，左对齐，右边补空格。'],
      explain: '%5.2f 输出 "3.14" 共 4 个字符，宽度 5 还差 1 格，默认右对齐，所以前面补 1 个空格；%-4d 输出 7 后补 3 个空格。'
    },

    /* ================= 第 2 周 ================= */
    {
      id: 'w2-yn',
      title: 'switch 菜单：Y/N 回答',
      week: 2,
      type: 'code',
      level: 2,
      topic: ['k-switch', 'k-char-io'],
      prompt: '读入一个字符：Y 或 y 输出 Yes，N 或 n 输出 No，其他字符输出 Input Error!。',
      requirements: ['使用 switch 或 if 均可', '大小写都要支持', '只输出结果，不要提示语'],
      tests: [
        { stdin: 'Y\n', stdout: 'Yes', label: '大写 Y' },
        { stdin: 'n\n', stdout: 'No', label: '小写 n' },
        { stdin: 'x\n', stdout: 'Input Error!', label: '其他字符' }
      ],
      hints: ['case \'Y\': 和 case \'y\': 可以共用一段代码', '读完一个字符可以用 getchar()。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char c = getchar();
    switch (c) {
        case 'Y':
        case 'y':
            printf("Yes\n");
            break;
        case 'N':
        case 'n':
            printf("No\n");
            break;
        default:
            printf("Input Error!\n");
    }
    return 0;
}`,
      explain: '两个 case 紧挨着、中间没有 break，就会共用同一段处理逻辑；default 兜住所有其他输入。'
    },
    {
      id: 'w2-grade',
      title: '成绩等级：if / else-if 链',
      week: 2,
      type: 'code',
      level: 2,
      topic: ['k-if', 'k-switch'],
      prompt: '输入 0~100 的成绩，输出对应等级。',
      requirements: [
        '90~100 优秀；80~89 良好；70~79 中等；60~69 及格；0~59 不及格',
        '小于 0 或大于 100 输出 错误成绩',
        '只输出一个词'
      ],
      tests: [
        { stdin: '95\n', stdout: '优秀', label: '95' },
        { stdin: '85\n', stdout: '良好', label: '85' },
        { stdin: '75\n', stdout: '中等', label: '75' },
        { stdin: '65\n', stdout: '及格', label: '65' },
        { stdin: '59\n', stdout: '不及格', label: '59' },
        { stdin: '101\n', stdout: '错误成绩', label: '越界' }
      ],
      hints: ['先判断非法范围，再处理正常范围。', 'else-if 链只需要判断下界，因为上面的条件已经把大区间排除了。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int score;
    scanf("%d", &score);
    if (score < 0 || score > 100) {
        printf("错误成绩\n");
    } else if (score >= 90) {
        printf("优秀\n");
    } else if (score >= 80) {
        printf("良好\n");
    } else if (score >= 70) {
        printf("中等\n");
    } else if (score >= 60) {
        printf("及格\n");
    } else {
        printf("不及格\n");
    }
    return 0;
}`,
      explain: 'else-if 从上到下依次判断，命中就跳出；因为前面的条件已经排除了更高的区间，后面只需要写下界。'
    },
    {
      id: 'w2-calc',
      title: '四则运算器：switch + 除零判断',
      week: 2,
      type: 'code',
      level: 3,
      topic: ['k-switch', 'k-cast', 'k-operator'],
      prompt: '输入两个数和运算符（格式：`12 5 +`），输出计算结果，保留两位小数。',
      requirements: [
        '支持 +、-、*、/、% 五种运算',
        '除数为 0 时输出 除零错',
        '未知运算符输出 错误运算符',
        '输出格式：`a op b = 结果`，保留两位小数'
      ],
      tests: [
        { stdin: '12 5 +\n', stdout: '12.00 + 5.00 = 17.00', label: '加法' },
        { stdin: '7 2 /\n', stdout: '7.00 / 2.00 = 3.50', label: '除法' },
        { stdin: '7 2 %\n', stdout: '7.00 % 2.00 = 1.00', label: '取余' },
        { stdin: '7 0 /\n', stdout: '除零错', label: '除零' },
        { stdin: '7 2 ^\n', stdout: '错误运算符', label: '未知运算符' }
      ],
      hints: ['读入格式可以写 scanf("%lf%lf %c", &a, &b, &op);', '取余前先把两个数转成 int。', '判断除零要放在 switch 之前，或者放在 / 和 % 分支里。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    double a, b, r = 0;
    char op;
    scanf("%lf%lf %c", &a, &b, &op);

    if ((op == '/' || op == '%') && b == 0) {
        printf("除零错\n");
        return 0;
    }

    switch (op) {
        case '+': r = a + b; break;
        case '-': r = a - b; break;
        case '*': r = a * b; break;
        case '/': r = a / b; break;
        case '%': r = (int)a % (int)b; break;
        default:
            printf("错误运算符\n");
            return 0;
    }
    printf("%.2f %c %.2f = %.2f\n", a, op, b, r);
    return 0;
}`,
      explain: 'scanf 格式串中的空格会跳过空白，所以 `12 5 +` 能被 %lf%lf %c 正确读入；取余只能用于整数，要先做类型转换。'
    },
    {
      id: 'w2-sort3',
      title: '三个数降序排列',
      week: 2,
      type: 'code',
      level: 3,
      topic: ['k-if', 'k-ternary'],
      prompt: '输入三个整数，按从大到小的顺序输出。',
      requirements: ['用空格分隔三个数', '允许相等', '只输出排序结果'],
      tests: [
        { stdin: '3 1 2\n', stdout: '3 2 1', label: '普通' },
        { stdin: '5 5 1\n', stdout: '5 5 1', label: '有重复' },
        { stdin: '-1 -5 0\n', stdout: '0 -1 -5', label: '含负数' }
      ],
      hints: ['用三个 if 依次保证 a≥b、a≥c、b≥c。', '交换两个变量需要临时变量 t。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int a, b, c, t;
    scanf("%d%d%d", &a, &b, &c);
    if (a < b) { t = a; a = b; b = t; }
    if (a < c) { t = a; a = c; c = t; }
    if (b < c) { t = b; b = c; c = t; }
    printf("%d %d %d\n", a, b, c);
    return 0;
}`,
      explain: '三轮比较像把最大的数“顶”到 a、把第二大的顶到 b：每一轮只在逆序时交换，三轮后整体有序。'
    },
    {
      id: 'w2-leap',
      title: '闰年判断',
      week: 2,
      type: 'code',
      level: 2,
      topic: ['k-logic', 'k-if'],
      prompt: '输入一个年份，判断它是不是闰年。',
      requirements: ['能被 4 整除但不能被 100 整除，或者能被 400 整除', '输出 是闰年 或 不是闰年', '注意 1900 不是闰年，2000 是闰年'],
      tests: [
        { stdin: '2000\n', stdout: '是闰年', label: '2000' },
        { stdin: '1900\n', stdout: '不是闰年', label: '1900' },
        { stdin: '2024\n', stdout: '是闰年', label: '2024' },
        { stdin: '2023\n', stdout: '不是闰年', label: '2023' }
      ],
      hints: ['用 && 和 || 把三个条件组合起来。', '括号不能省：`(y%4==0 && y%100!=0) || y%400==0`。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int y;
    scanf("%d", &y);
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) {
        printf("是闰年\n");
    } else {
        printf("不是闰年\n");
    }
    return 0;
}`,
      explain: '闰年规则是“四年一闰、百年不闰、四百年再闰”，逻辑运算符的优先级低于比较，但组合时加括号更清楚。'
    },
    {
      id: 'w2-switch',
      title: '填空：用 switch 判等级',
      week: 2,
      type: 'fill',
      level: 2,
      topic: ['k-switch'],
      prompt: '下面程序用 score/10 做 switch 判断，请补全三个空。',
      code: String.raw`switch (score / 10) {
    case 10:
    case 9:
        printf("优秀\n");
        {{1}};
    case 8:
        printf("良好\n");
        {{2}};
    case 7:
        printf("中等\n");
        break;
    case 6:
        printf("及格\n");
        break;
    {{3}}:
        printf("不及格\n");
}`,
      blanks: [
        { answer: ['break'], hint: '不写会穿透到 case 8' },
        { answer: ['break'], hint: '良好分支也需要结束' },
        { answer: ['default'], hint: '处理 0~5 的情况' }
      ],
      hints: ['case 10 和 case 9 共用一段，结束后要跳出 switch。', '最后一个空是“其他所有情况”的关键字。'],
      explain: 'switch 里每个分支通常以 break 结束；default 处理没有列出的值。90~100 共用“优秀”，就是故意让 case 10 穿透到 case 9。'
    },
    {
      id: 'w2-char',
      title: '选择：判断数字字符的正确条件',
      week: 2,
      type: 'choice',
      level: 2,
      topic: ['k-logic', 'k-char'],
      prompt: '要判断字符变量 c 是否是数字字符（0~9），下面哪个条件正确？',
      code: String.raw`char c;
scanf("%c", &c);
if ( ______ ) {
    printf("是数字\n");
}`,
      options: ['c >= 0 && c <= 9', "c >= '0' && c <= '9'", "c >= '0' || c <= '9'", "'0' <= c <= '9'"],
      answer: 1,
      hints: ['数字字符的编码是连续的，但不是从 0 开始。', 'C 不能写连续比较。'],
      explain: '数字字符 \'0\'~\'9\' 的 ASCII 是 48~57，必须写成 `c >= \'0\' && c <= \'9\'`；`c >= 0` 比较的是编码，`||` 会让条件几乎恒真，连续比较在 C 里也不成立。'
    },

    /* ================= 第 3 周 ================= */
    {
      id: 'w3-exchange',
      title: '交换两个数',
      week: 3,
      type: 'code',
      level: 1,
      topic: ['k-variable', 'k-assign'],
      prompt: '输入两个整数，交换它们的值后输出。',
      requirements: ['输出格式：`a=%d b=%d`', '必须真的交换，不能直接按相反顺序打印', '只输出一行'],
      tests: [
        { stdin: '3 5\n', stdout: 'a=5 b=3', label: '3 5' },
        { stdin: '-1 8\n', stdout: 'a=8 b=-1', label: '含负数' },
        { stdin: '7 7\n', stdout: 'a=7 b=7', label: '相等' }
      ],
      hints: ['借助第三个临时变量 t。', '顺序是 t=a; a=b; b=t;，不能先覆盖 a。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int a, b, t;
    scanf("%d%d", &a, &b);
    t = a;
    a = b;
    b = t;
    printf("a=%d b=%d\n", a, b);
    return 0;
}`,
      explain: '交换像换两个杯子里的水：必须借第三个空杯子，否则先倒掉一杯就再也找不回来了。'
    },
    {
      id: 'w3-heron',
      title: '海伦公式求三角形面积',
      week: 3,
      type: 'code',
      level: 3,
      topic: ['k-float', 'k-if', 'k-cast'],
      prompt: '输入三角形三条边，先判断能否构成三角形，能则用海伦公式求面积，保留两位小数。',
      requirements: [
        '任意两边之和必须大于第三边',
        '不能构成三角形时输出 无法构成三角形',
        '能构成时输出面积，保留两位小数',
        '需要 #include <math.h> 使用 sqrt'
      ],
      tests: [
        { stdin: '3 4 5\n', stdout: '6.00', label: '直角三角形' },
        { stdin: '2 2 3\n', stdout: '1.98', label: '等腰三角形' },
        { stdin: '1 2 3\n', stdout: '无法构成三角形', label: '退化' },
        { stdin: '1 1 3\n', stdout: '无法构成三角形', label: '不满足三边关系' }
      ],
      hints: ['p = (a + b + c) / 2.0，注意除以 2.0。', '面积 = sqrt(p * (p-a) * (p-b) * (p-c))。', '判断条件：a+b>c 且 a+c>b 且 b+c>a。'],
      solution: String.raw`#include <stdio.h>
#include <math.h>

int main(void) {
    double a, b, c, p, s;
    scanf("%lf%lf%lf", &a, &b, &c);
    if (a + b <= c || a + c <= b || b + c <= a) {
        printf("无法构成三角形\n");
    } else {
        p = (a + b + c) / 2.0;
        s = sqrt(p * (p - a) * (p - b) * (p - c));
        printf("%.2f\n", s);
    }
    return 0;
}`,
      explain: '海伦公式把三边变成面积；判断“不能构成”比判断“能构成”更简单：只要有一组两边之和 ≤ 第三边，就排除。'
    },
    {
      id: 'w3-sector',
      title: '扇形的周长与面积',
      week: 3,
      type: 'code',
      level: 3,
      topic: ['k-float', 'k-const', 'k-if'],
      prompt: '输入圆心角（0~360 度）和半径，计算扇形的周长与面积，保留两位小数。',
      requirements: [
        '角度不在 0~360 或半径 ≤ 0 时输出 输入数据不合法',
        '弧长 = 2πr × 角度 / 360',
        '周长 = 弧长 + 2r，面积 = πr² × 角度 / 360',
        '输出格式：`周长=%.2f 面积=%.2f`'
      ],
      tests: [
        { stdin: '90 2\n', stdout: '周长=7.14 面积=3.14', label: '90 度' },
        { stdin: '360 1\n', stdout: '周长=8.28 面积=3.14', label: '整圆' },
        { stdin: '400 1\n', stdout: '输入数据不合法', label: '角度越界' }
      ],
      hints: ['π 取 3.1415926。', '先算弧长，再算周长和面积。', '注意 0 度也是合法输入，但面积和弧长为 0。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    const double PI = 3.1415926;
    double angle, r, arc, perimeter, area;
    scanf("%lf%lf", &angle, &r);
    if (angle < 0 || angle > 360 || r <= 0) {
        printf("输入数据不合法\n");
        return 0;
    }
    arc = 2 * PI * r * angle / 360.0;
    perimeter = arc + 2 * r;
    area = PI * r * r * angle / 360.0;
    printf("周长=%.2f 面积=%.2f\n", perimeter, area);
    return 0;
}`,
      explain: '扇形是圆的一部分：角度占 360 的比例，就是弧长和面积占整圆的比例；周长还要加上两条半径。'
    },
    {
      id: 'w3-age',
      title: '年龄分段：边界顺序很重要',
      week: 3,
      type: 'code',
      level: 2,
      topic: ['k-if', 'k-logic'],
      prompt: '输入年龄，按规则输出所属阶段。',
      requirements: [
        '≤0 非法；≤3 婴儿；4~17 少年；18~40 青年；41~60 中年；61~130 老年；>130 不可能',
        '只输出一个词',
        '注意 0、3、4、130、131 这些边界'
      ],
      tests: [
        { stdin: '0\n', stdout: '非法', label: '0' },
        { stdin: '3\n', stdout: '婴儿', label: '3' },
        { stdin: '4\n', stdout: '少年', label: '4' },
        { stdin: '18\n', stdout: '青年', label: '18' },
        { stdin: '41\n', stdout: '中年', label: '41' },
        { stdin: '60\n', stdout: '中年', label: '60' },
        { stdin: '61\n', stdout: '老年', label: '61' },
        { stdin: '130\n', stdout: '老年', label: '130' },
        { stdin: '131\n', stdout: '不可能', label: '131' }
      ],
      hints: ['先处理 ≤0 和 >130 两个极端。', '中间的 else-if 可以只写下界，因为上面已经排除了更小的范围。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int age;
    scanf("%d", &age);
    if (age <= 0) {
        printf("非法\n");
    } else if (age > 130) {
        printf("不可能\n");
    } else if (age <= 3) {
        printf("婴儿\n");
    } else if (age <= 17) {
        printf("少年\n");
    } else if (age <= 40) {
        printf("青年\n");
    } else if (age <= 60) {
        printf("中年\n");
    } else {
        printf("老年\n");
    }
    return 0;
}`,
      explain: '分段题先画数轴，标出每个分界点，再决定用 < 还是 <=；把极端情况放最前面，后面的条件就能写得更简单。'
    },
    {
      id: 'w3-output',
      title: '输出预测：嵌套三目运算符',
      week: 3,
      type: 'output',
      level: 2,
      topic: ['k-ternary', 'k-assign'],
      prompt: '不运行程序，写出下面代码的输出（只写最终打印的内容）。',
      code: String.raw`int a = 3, b = 8, c = 5;
int max = a > b ? (a > c ? a : c) : (b > c ? b : c);
printf("%d\n", max > 5 ? max * 2 : max + 1);`,
      answer: '16',
      hints: ['先算 a > b 是真是假，决定走哪个大分支。', 'max 最后是 8，再代入第二个三目。'],
      explain: 'a=3 不大于 b=8，所以 max 取 (b > c ? b : c) = 8；8 > 5 成立，输出 8*2=16。'
    },

    /* ================= 第 4 周 ================= */
    {
      id: 'w4-az',
      title: '输出 A 到 Z',
      week: 4,
      type: 'code',
      level: 1,
      topic: ['k-for', 'k-char'],
      prompt: '用循环输出大写字母 A 到 Z，每个字母后面跟一个空格，最后换行。',
      requirements: ['使用循环，不要手写 26 个 printf', '字母之间用空格分隔', '最后输出一个换行'],
      tests: [
        { stdin: '', stdout: azOut(), label: '固定输出' }
      ],
      hints: ['char 也可以做循环变量：for (char c = \'A\'; c <= \'Z\'; c++)', 'printf("%c ", c) 输出字母和空格。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    for (char c = 'A'; c <= 'Z'; c++) {
        printf("%c ", c);
    }
    printf("\n");
    return 0;
}`,
      explain: '字符的编码是连续的，所以字符变量也能自增；循环到 Z 之后 c 变成 \'[\'，条件不成立就停止。'
    },
    {
      id: 'w4-sum',
      title: '1 到 n 累加',
      week: 4,
      type: 'code',
      level: 1,
      topic: ['k-for', 'k-loop-pattern', 'k-assign'],
      prompt: '输入正整数 n，计算 1+2+...+n，并按指定格式输出。',
      requirements: ['输出格式：`1+...+n=和`', '使用循环累加', 'sum 初始化为 0'],
      tests: [
        { stdin: '5\n', stdout: '1+...+5=15', label: 'n=5' },
        { stdin: '1\n', stdout: '1+...+1=1', label: 'n=1' },
        { stdin: '100\n', stdout: '1+...+100=5050', label: 'n=100' }
      ],
      hints: ['sum 要在循环前声明并初始化为 0。', '循环体里写 sum += i。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, sum = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    printf("1+...+%d=%d\n", n, sum);
    return 0;
}`,
      explain: '累加是最基础的循环套路：初始化 0、逐项加、最后输出。注意循环条件 i <= n 才能把 n 加进去。'
    },
    {
      id: 'w4-multiples',
      title: 'n 以内 k 的倍数：每行 10 个',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-for', 'k-nested', 'k-printf'],
      prompt: '输入 n 和 k，输出 1~n 中所有 k 的倍数，每个数占 4 格左对齐，每行最多 10 个。',
      requirements: ['从 k 开始，每次加 k', '每个数用 %-4d 输出', '每输出 10 个换行', '最后如果不足 10 个也要换行'],
      tests: [
        { stdin: '20 3\n', stdout: multiplesOut(20, 3), label: '20 3' },
        { stdin: '25 5\n', stdout: multiplesOut(25, 5), label: '25 5' },
        { stdin: '30 2\n', stdout: multiplesOut(30, 2), label: '30 2（超过一行）' }
      ],
      hints: ['用计数器 count 记录已经输出几个。', 'count % 10 == 0 时换行。', '循环结束后如果 count % 10 != 0，再补一个换行。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, k, count = 0;
    scanf("%d%d", &n, &k);
    for (int i = k; i <= n; i += k) {
        printf("%-4d", i);
        count++;
        if (count % 10 == 0) {
            printf("\n");
        }
    }
    if (count % 10 != 0) {
        printf("\n");
    }
    return 0;
}`,
      explain: '控制“每行几个”的通用做法是计数器 + 取余；循环结束后别忘记处理最后不满一行的数据。'
    },
    {
      id: 'w4-stats',
      title: '一组数的统计：个数、和、最值、平均',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-while', 'k-loop-pattern', 'k-float'],
      prompt: '输入若干整数，以 -1 结束（至少输入一个数），统计个数、和、最大值、最小值、平均值。',
      requirements: [
        '输出五行：`count=...`、`sum=...`、`max=...`、`min=...`、`avg=%.2f`',
        '最大值和最小值以第一个数为初始值',
        '平均值保留两位小数',
        '-1 不参与统计'
      ],
      tests: [
        { stdin: '3 9 2 5 -1\n', stdout: 'count=4\nsum=19\nmax=9\nmin=2\navg=4.75', label: '正数' },
        { stdin: '5 -1\n', stdout: 'count=1\nsum=5\nmax=5\nmin=5\navg=5.00', label: '一个数' },
        { stdin: '-3 -8 -1\n', stdout: 'count=2\nsum=-11\nmax=-3\nmin=-8\navg=-5.50', label: '全负数' }
      ],
      hints: ['读第一个数，同时初始化 max 和 min。', '循环里先处理当前数，再读下一个。', '平均值用 (double)sum / count。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int x, count = 0, sum = 0, max, min;
    scanf("%d", &x);
    while (x != -1) {
        if (count == 0) {
            max = x;
            min = x;
        } else {
            if (x > max) max = x;
            if (x < min) min = x;
        }
        count++;
        sum += x;
        scanf("%d", &x);
    }
    printf("count=%d\n", count);
    printf("sum=%d\n", sum);
    printf("max=%d\n", max);
    printf("min=%d\n", min);
    printf("avg=%.2f\n", (double)sum / count);
    return 0;
}`,
      explain: '哨兵循环的标准结构是“读一次 → while 判断 → 处理 → 再读”；最值用第一个数初始化，能正确处理全负数。'
    },
    {
      id: 'w4-9x9',
      title: '九九乘法表',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-nested', 'k-printf'],
      prompt: '用嵌套循环输出九九乘法表：第 i 行输出 1×i 到 i×i，每项格式为 `j*i=积`，积占 3 格左对齐。',
      requirements: ['外层 i 从 1 到 9，内层 j 从 1 到 i', '每项格式 printf("%d*%d=%-3d", j, i, i*j)', '每行结束换行'],
      tests: [{ stdin: '', stdout: nineTableOut(), label: '固定输出' }],
      hints: ['外层控制行 i，内层控制列 j。', '内层循环条件 j <= i，才能形成三角形状。', '换行要放在内层循环结束之后。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 9; i++) {
        for (int j = 1; j <= i; j++) {
            printf("%d*%d=%-3d", j, i, i * j);
        }
        printf("\n");
    }
    return 0;
}`,
      explain: '第 i 行有 i 项，所以内层边界依赖外层变量；换行必须在一行所有项都打印完之后。'
    },
    {
      id: 'w4-prime',
      title: '判断素数',
      week: 4,
      type: 'code',
      level: 2,
      topic: ['k-break', 'k-loop-pattern'],
      prompt: '输入一个整数 n，判断它是否为素数。',
      requirements: ['1 和小于 1 的数都不是素数', '输出 是素数 或 不是素数', '找到因子后及时 break'],
      tests: [
        { stdin: '2\n', stdout: '是素数', label: '2' },
        { stdin: '1\n', stdout: '不是素数', label: '1' },
        { stdin: '9\n', stdout: '不是素数', label: '9' },
        { stdin: '97\n', stdout: '是素数', label: '97' },
        { stdin: '100\n', stdout: '不是素数', label: '100' }
      ],
      hints: ['从 2 试到 sqrt(n) 就够了。', '只要找到一个因子，就可以判定不是素数并 break。', '用 i * i <= n 可以避免浮点开方。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int isPrime = (n >= 2);
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            isPrime = 0;
            break;
        }
    }
    printf(isPrime ? "是素数\n" : "不是素数\n");
    return 0;
}`,
      explain: '素数是大于 1 且只有 1 和自身两个因子的数；试除到 √n 即可，因为如果 n 有大于 √n 的因子，另一个因子一定小于 √n。'
    },
    {
      id: 'w4-narcissus',
      title: '三位水仙花数',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-loop-pattern', 'k-operator'],
      prompt: '输出所有三位水仙花数：各位数字的立方和等于该数本身。',
      requirements: ['范围 100~999', '输出所有结果，用空格分隔，最后换行', '不要输出额外说明'],
      tests: [{ stdin: '', stdout: '153 370 371 407', label: '固定输出' }],
      hints: ['用 n / 100、n / 10 % 10、n % 10 取出百位、十位、个位。', '判断 a*a*a + b*b*b + c*c*c == n。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    for (int n = 100; n <= 999; n++) {
        int a = n / 100;
        int b = n / 10 % 10;
        int c = n % 10;
        if (a * a * a + b * b * b + c * c * c == n) {
            printf("%d ", n);
        }
    }
    printf("\n");
    return 0;
}`,
      explain: '取各位数字是整数除法与取余的经典组合：/100 得百位，/10%10 得十位，%10 得个位。'
    },
    {
      id: 'w4-gcd',
      title: '最大公约数与最小公倍数',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-loop-pattern', 'k-operator'],
      prompt: '输入两个正整数，输出它们的最大公约数（gcd）和最小公倍数（lcm）。',
      requirements: ['输出格式：`gcd=%d lcm=%d`', 'lcm = a / gcd * b，先除后乘避免溢出', '两个数都是正整数'],
      tests: [
        { stdin: '12 18\n', stdout: 'gcd=6 lcm=36', label: '12 18' },
        { stdin: '7 5\n', stdout: 'gcd=1 lcm=35', label: '互质' },
        { stdin: '24 36\n', stdout: 'gcd=12 lcm=72', label: '24 36' }
      ],
      hints: ['辗转相除：r = a % b; a = b; b = r; 直到 b == 0。', '最小公倍数 = 两数之积 / 最大公约数；写成 a / gcd * b 更安全。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int a, b, x, y, t;
    scanf("%d%d", &a, &b);
    x = a;
    y = b;
    while (y != 0) {
        t = x % y;
        x = y;
        y = t;
    }
    printf("gcd=%d lcm=%d\n", x, a / x * b);
    return 0;
}`,
      explain: '辗转相除法：两个数的最大公约数等于“较小数”和“余数”的最大公约数，反复取余直到余数为 0，最后的除数就是 gcd。'
    },
    {
      id: 'w4-pattern',
      title: '打印星号金字塔',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-nested', 'k-loop-pattern'],
      prompt: '输入行数 n，打印一个由星号组成的金字塔。',
      requirements: ['第 i 行先打印 n-i 个空格，再打印 2i-1 个星号', '每行结束换行', 'n 为正整数'],
      tests: [
        { stdin: '4\n', stdout: pyramidOut(4), label: 'n=4' },
        { stdin: '1\n', stdout: pyramidOut(1), label: 'n=1' },
        { stdin: '3\n', stdout: pyramidOut(3), label: 'n=3' }
      ],
      hints: ['先找规律：第 i 行空格数 = n-i，星号数 = 2i-1。', '用两个内层循环，一个打空格，一个打星号。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n - i; j++) {
            printf(" ");
        }
        for (int j = 1; j <= 2 * i - 1; j++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}`,
      explain: '图形打印的关键是把“第几行”翻译成“几个空格、几个星号”；先用小例子（n=3、4）写出每行数量，再套循环。'
    },
    {
      id: 'w4-loop',
      title: '填空：for 循环累加',
      week: 4,
      type: 'fill',
      level: 1,
      topic: ['k-for'],
      prompt: '补全 for 循环，计算 1 到 n 的和。',
      code: String.raw`int n, sum = 0;
scanf("%d", &n);

for (int i = 1; i {{1}} n; i{{2}}) {
    sum {{3}} i;
}
printf("%d\n", sum);`,
      blanks: [
        { answer: ['<=', '<='], hint: '要把 n 也加进去' },
        { answer: ['++', '+= 1', '+=1'], hint: '每轮让 i 加 1' },
        { answer: ['+=', '+= '], hint: '把 i 累加到 sum' }
      ],
      hints: ['条件要包含 n。', 'i 每次增加 1。', '累加可以用复合赋值。'],
      explain: '循环从 1 到 n（包含 n），所以条件是 i <= n；sum += i 等价于 sum = sum + i。'
    },
    {
      id: 'w4-break',
      title: '输出预测：break 与 continue',
      week: 4,
      type: 'output',
      level: 2,
      topic: ['k-break', 'k-for'],
      prompt: '写出下面程序的输出。',
      code: String.raw`int s = 0;
for (int i = 1; i <= 6; i++) {
    if (i == 4) continue;
    if (i == 6) break;
    s += i;
}
printf("%d\n", s);`,
      answer: '11',
      hints: ['i=4 时跳过本轮，不累加。', 'i=6 时直接结束整个循环。'],
      explain: 'i=1、2、3 累加得 6；i=4 被 continue 跳过；i=5 加 5 得 11；i=6 触发 break，循环结束。'
    },

    /* ================= 第 5 周 ================= */
    {
      id: 'w5-array-sum',
      title: '数组求和与平均值',
      week: 5,
      type: 'code',
      level: 2,
      topic: ['k-array', 'k-array-algo', 'k-cast'],
      prompt: '输入 n 和 n 个整数，输出它们的和与平均值（保留两位小数）。',
      requirements: ['输出格式：`sum=%d avg=%.2f`', '用数组保存数据', '平均值用浮点除法'],
      tests: [
        { stdin: '4\n1 2 3 4\n', stdout: 'sum=10 avg=2.50', label: '1~4' },
        { stdin: '3\n2 2 2\n', stdout: 'sum=6 avg=2.00', label: '全 2' },
        { stdin: '5\n-2 0 1 4 7\n', stdout: 'sum=10 avg=2.00', label: '含负数' }
      ],
      hints: ['先读 n，再循环读入数组。', 'avg = (double)sum / n。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100], sum = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &a[i]);
        sum += a[i];
    }
    printf("sum=%d avg=%.2f\n", sum, (double)sum / n);
    return 0;
}`,
      explain: '数组既能保存数据，也能边读边累加；求平均时把 sum 转成 double，避免整数除法丢小数。'
    },
    {
      id: 'w5-reverse',
      title: '数组逆序输出',
      week: 5,
      type: 'code',
      level: 2,
      topic: ['k-array', 'k-array-algo'],
      prompt: '输入 n 个整数，按相反顺序输出。',
      requirements: ['用空格分隔', '可以真的交换数组元素，也可以倒着遍历', '最后换行'],
      tests: [
        { stdin: '5\n1 2 3 4 5\n', stdout: '5 4 3 2 1', label: '1~5' },
        { stdin: '4\n9 8 7 6\n', stdout: '6 7 8 9', label: '降序' },
        { stdin: '1\n42\n', stdout: '42', label: '单个' }
      ],
      hints: ['最简单：for (int i = n-1; i >= 0; i--) 输出。', '如果要求原地逆序，用 i、j 双指针交换。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &a[i]);
    }
    for (int i = n - 1; i >= 0; i--) {
        printf("%d ", a[i]);
    }
    printf("\n");
    return 0;
}`,
      explain: '逆序输出不一定要改数组；倒着遍历下标即可。如果题目要求“原地逆序”，再交换 a[i] 和 a[n-1-i]。'
    },
    {
      id: 'w5-max',
      title: '最大值与下标',
      week: 5,
      type: 'code',
      level: 2,
      topic: ['k-array-algo', 'k-loop-pattern'],
      prompt: '输入 n 个整数，输出最大值以及它第一次出现的下标（从 0 开始）。',
      requirements: ['输出格式：`max=%d index=%d`', '最大值相同取第一次出现的下标', '用第一个元素初始化 max'],
      tests: [
        { stdin: '4\n8 3 9 1\n', stdout: 'max=9 index=2', label: '普通' },
        { stdin: '3\n-5 -2 -9\n', stdout: 'max=-2 index=1', label: '全负数' },
        { stdin: '5\n5 5 1 2 0\n', stdout: 'max=5 index=0', label: '重复最大值' }
      ],
      hints: ['max = a[0]，idx = 0。', '只有 a[i] > max 时才更新，相等不更新，保证取第一次出现。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    int max = a[0], idx = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] > max) {
            max = a[i];
            idx = i;
        }
    }
    printf("max=%d index=%d\n", max, idx);
    return 0;
}`,
      explain: '用第一个元素初始化最值，能避免“全负数时 max 停在 0”的错误；严格大于才更新，保证相同最大值取第一次出现。'
    },
    {
      id: 'w5-bubble',
      title: '冒泡排序（升序）',
      week: 5,
      type: 'code',
      level: 3,
      topic: ['k-sort', 'k-array'],
      prompt: '输入 n 个整数，用冒泡排序按升序排列后输出。',
      requirements: ['必须体现冒泡排序的相邻比较与交换', '输出排序后的数组，空格分隔', '允许重复元素'],
      tests: [
        { stdin: '5\n5 2 9 1 5\n', stdout: '1 2 5 5 9', label: '含重复' },
        { stdin: '1\n7\n', stdout: '7', label: '单个' },
        { stdin: '6\n-1 3 0 -5 8 2\n', stdout: '-5 -1 0 2 3 8', label: '含负数' }
      ],
      hints: ['外层 i 从 0 到 n-2。', '内层 j 从 0 到 n-2-i。', 'a[j] > a[j+1] 时交换，升序。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }

    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}`,
      explain: '每轮把未排序部分的最大值“冒”到末尾，所以内层边界可以随着 i 增大而缩小；n 个数最多 n-1 轮。'
    },
    {
      id: 'w5-count',
      title: '统计一行中的字母、数字、空格和其他字符',
      week: 5,
      type: 'code',
      level: 3,
      topic: ['k-char-io', 'k-char', 'k-loop-pattern'],
      prompt: '输入一行字符（可能包含空格），统计其中字母、数字、空格和其他字符的个数。',
      requirements: [
        '输出四行：`letters=`、`digits=`、`spaces=`、`others=`',
        '不统计行尾的回车/换行',
        '用 fgets 读入整行'
      ],
      tests: [
        { stdin: 'Hello 123!\n', stdout: 'letters=5\ndigits=3\nspaces=1\nothers=1', label: '混合' },
        { stdin: 'C 2024 !\n', stdout: 'letters=1\ndigits=4\nspaces=2\nothers=1', label: '含空格' },
        { stdin: '\n', stdout: 'letters=0\ndigits=0\nspaces=0\nothers=0', label: '空行' }
      ],
      hints: ['fgets(s, sizeof(s), stdin) 会读入换行，需要先去掉。', '字母：c>=\'a\'&&c<=\'z\' 或 c>=\'A\'&&c<=\'Z\'。', '数字：c>=\'0\'&&c<=\'9\'。'],
      solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char s[200];
    int letters = 0, digits = 0, spaces = 0, others = 0;
    fgets(s, sizeof(s), stdin);
    s[strcspn(s, "\n")] = '\0';

    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) {
            letters++;
        } else if (c >= '0' && c <= '9') {
            digits++;
        } else if (c == ' ') {
            spaces++;
        } else {
            others++;
        }
    }
    printf("letters=%d\n", letters);
    printf("digits=%d\n", digits);
    printf("spaces=%d\n", spaces);
    printf("others=%d\n", others);
    return 0;
}`,
      explain: 'fgets 会保留换行，用 strcspn 找到换行位置并改成 \\0；统计时用连续的 if-else，保证每个字符只归入一类。'
    },
    {
      id: 'w5-matrix',
      title: '3×3 矩阵转置',
      week: 5,
      type: 'code',
      level: 3,
      topic: ['k-2d', 'k-nested'],
      prompt: '输入一个 3×3 的整数矩阵，输出它的转置矩阵（行列互换）。',
      requirements: ['输入 9 个整数', '输出 3 行，每行 3 个数，空格分隔', '转置：b[j][i] = a[i][j]'],
      tests: [
        {
          stdin: '1 2 3\n4 5 6\n7 8 9\n',
          stdout: '1 4 7\n2 5 8\n3 6 9',
          label: '顺序矩阵'
        },
        {
          stdin: '1 0 0\n0 1 0\n0 0 1\n',
          stdout: '1 0 0\n0 1 0\n0 0 1',
          label: '单位矩阵'
        }
      ],
      hints: ['用两层循环读入 a[i][j]。', '转置时把 a[i][j] 放到 b[j][i]。', '输出时外层 i 是行，记得每行换行。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int a[3][3], b[3][3];
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            scanf("%d", &a[i][j]);
        }
    }
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            b[j][i] = a[i][j];
        }
    }
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            printf("%d ", b[i][j]);
        }
        printf("\n");
    }
    return 0;
}`,
      explain: '二维数组的转置就是交换行列下标：原来的第 i 行第 j 列，变成新矩阵的第 j 行第 i 列。'
    },

    /* ================= 第 6 周 ================= */
    {
      id: 'w6-prime-func',
      title: '用函数输出 1~n 的素数',
      week: 6,
      type: 'code',
      level: 3,
      topic: ['k-function', 'k-break'],
      prompt: '定义函数 int isPrime(int n)，输入 n，输出 1~n 中的所有素数。',
      requirements: ['必须定义并调用 isPrime 函数', '素数之间用空格分隔，最后换行', 'n 小于 2 时什么都不输出'],
      starter: String.raw`#include <stdio.h>

int isPrime(int n) {
    // 在这里实现
}

int main(void) {
    int n;
    scanf("%d", &n);
    // 在这里输出
    return 0;
}`,
      tests: [
        { stdin: '20\n', stdout: '2 3 5 7 11 13 17 19', label: 'n=20' },
        { stdin: '10\n', stdout: '2 3 5 7', label: 'n=10' },
        { stdin: '1\n', stdout: '', label: 'n=1' }
      ],
      hints: ['isPrime 里先处理 n < 2 的情况。', '试除到 i*i <= n，找到因子返回 0。', 'main 里遍历 1~n，是素数就输出。'],
      solution: String.raw`#include <stdio.h>

int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 2; i <= n; i++) {
        if (isPrime(i)) {
            printf("%d ", i);
        }
    }
    printf("\n");
    return 0;
}`,
      explain: '函数把“判断一个数”与“遍历输出”分开，main 只负责循环，isPrime 只回答是/否，职责清晰。'
    },
    {
      id: 'w6-fact',
      title: '递归求阶乘',
      week: 6,
      type: 'code',
      level: 2,
      topic: ['k-recursion', 'k-function'],
      prompt: '定义递归函数求 n 的阶乘，输入 n（0 ≤ n ≤ 12），输出 n!。',
      requirements: ['使用递归实现', '0! = 1', '用 long long 保存结果，输出用 %lld'],
      starter: String.raw`#include <stdio.h>

long long fact(int n) {
    // 在这里实现
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%lld\n", fact(n));
    return 0;
}`,
      tests: [
        { stdin: '5\n', stdout: '120', label: '5!' },
        { stdin: '0\n', stdout: '1', label: '0!' },
        { stdin: '12\n', stdout: '479001600', label: '12!' }
      ],
      hints: ['终止条件：n <= 1 时返回 1。', '递归式：return n * fact(n - 1);'],
      solution: String.raw`#include <stdio.h>

long long fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%lld\n", fact(n));
    return 0;
}`,
      explain: '递归函数必须同时有出口（n<=1）和向出口靠近的调用（fact(n-1)）；阶乘增长很快，12! 已经接近 int 的极限，所以用 long long。'
    },
    {
      id: 'w6-swap-func',
      title: '用指针函数交换两个数',
      week: 6,
      type: 'code',
      level: 3,
      topic: ['k-pointer', 'k-scope'],
      prompt: '定义函数 void swap(int *a, int *b)，在 main 中输入两个整数，调用它交换后输出。',
      requirements: ['必须用指针参数修改 main 中的变量', '输出格式：`a=%d b=%d`', '不能只在 swap 内部交换副本'],
      starter: String.raw`#include <stdio.h>

void swap(int *a, int *b) {
    // 在这里实现
}

int main(void) {
    int x, y;
    scanf("%d%d", &x, &y);
    // 调用 swap
    printf("a=%d b=%d\n", x, y);
    return 0;
}`,
      tests: [
        { stdin: '1 2\n', stdout: 'a=2 b=1', label: '1 2' },
        { stdin: '-3 9\n', stdout: 'a=9 b=-3', label: '含负数' }
      ],
      hints: ['swap 的参数是 int *，调用时传 &x、&y。', '函数里用 *a、*b 访问原变量。'],
      solution: String.raw`#include <stdio.h>

void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int main(void) {
    int x, y;
    scanf("%d%d", &x, &y);
    swap(&x, &y);
    printf("a=%d b=%d\n", x, y);
    return 0;
}`,
      explain: 'C 是值传递，传 int 只会交换副本；传地址后，函数通过 * 解引用改到 main 里的原变量。'
    },
    {
      id: 'w6-scope',
      title: '选择：值传递的结果',
      week: 6,
      type: 'choice',
      level: 2,
      topic: ['k-scope', 'k-function'],
      prompt: '下面程序的输出是什么？',
      code: String.raw`void change(int x) {
    x = 100;
}

int main(void) {
    int a = 1;
    change(a);
    printf("%d\n", a);
    return 0;
}`,
      options: ['1', '100', '0', '编译错误'],
      answer: 0,
      hints: ['函数参数是值传递，形参是实参的副本。', 'change 修改的是自己的局部变量 x。'],
      explain: '调用 change(a) 时把 a 的值复制给 x，函数里改 x 不影响 a，所以 a 仍然是 1。想修改 a 需要传 &a 并用指针。'
    },

    /* ================= 第 7 周 ================= */
    {
      id: 'w7-strlen',
      title: '手写字符串长度',
      week: 7,
      type: 'code',
      level: 2,
      topic: ['k-string'],
      prompt: '输入一个不含空格的字符串，不调用 strlen，手写循环计算并输出它的长度。',
      requirements: ['不能使用 strlen', '字符串以 \\0 结尾', '只输出长度'],
      tests: [
        { stdin: 'hello\n', stdout: '5', label: 'hello' },
        { stdin: 'a\n', stdout: '1', label: '单字符' },
        { stdin: 'abc123\n', stdout: '6', label: '字母数字' }
      ],
      hints: ['从下标 0 开始，只要 s[i] != \'\\0\' 就继续。', '每走一步 len++。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char s[100];
    scanf("%99s", s);
    int len = 0;
    while (s[len] != '\0') {
        len++;
    }
    printf("%d\n", len);
    return 0;
}`,
      explain: '字符串的结束标志是 \\0；从开头数到 \\0 之前，数出来的就是长度，不包含 \\0 本身。'
    },
    {
      id: 'w7-palindrome',
      title: '判断回文字符串',
      week: 7,
      type: 'code',
      level: 3,
      topic: ['k-string', 'k-string-lib'],
      prompt: '输入一个不含空格的字符串，判断它是否为回文（正着读和倒着读一样，区分大小写）。',
      requirements: ['输出 是回文 或 不是回文', '区分大小写', '用双指针或数组比较实现'],
      tests: [
        { stdin: 'level\n', stdout: '是回文', label: 'level' },
        { stdin: 'hello\n', stdout: '不是回文', label: 'hello' },
        { stdin: 'aba\n', stdout: '是回文', label: 'aba' },
        { stdin: 'Aba\n', stdout: '不是回文', label: '区分大小写' }
      ],
      hints: ['i 从 0 开始，j 从 len-1 开始。', 's[i] != s[j] 就说明不是回文。', 'i < j 时继续比较，相遇就结束。'],
      solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100];
    scanf("%99s", s);
    int i = 0, j = (int)strlen(s) - 1;
    int ok = 1;
    while (i < j) {
        if (s[i] != s[j]) {
            ok = 0;
            break;
        }
        i++;
        j--;
    }
    printf(ok ? "是回文\n" : "不是回文\n");
    return 0;
}`,
      explain: '回文判断用首尾双指针：每次比较两端字符，不同就否定；相同就向中间收拢，直到相遇。'
    },
    {
      id: 'w7-reverse-str',
      title: '原地反转字符串',
      week: 7,
      type: 'code',
      level: 3,
      topic: ['k-string', 'k-string-lib'],
      prompt: '输入一个不含空格的字符串，原地反转后输出。',
      requirements: ['交换首尾字符，直到中间', '输出反转后的字符串', '不要额外输出'],
      tests: [
        { stdin: 'hello\n', stdout: 'olleh', label: 'hello' },
        { stdin: 'C\n', stdout: 'C', label: '单字符' },
        { stdin: 'abcde\n', stdout: 'edcba', label: 'abcde' }
      ],
      hints: ['i=0，j=len-1，交换 s[i] 和 s[j]。', '循环条件 i < j，交换后 i++、j--。'],
      solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100];
    scanf("%99s", s);
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j) {
        char t = s[i];
        s[i] = s[j];
        s[j] = t;
        i++;
        j--;
    }
    printf("%s\n", s);
    return 0;
}`,
      explain: '反转和数组逆序是同一件事，只是元素类型从 int 变成了 char；交换到中间就停，避免换回去。'
    },
    {
      id: 'w7-pointer',
      title: '选择：指针运算与数组',
      week: 7,
      type: 'choice',
      level: 3,
      topic: ['k-pointer-array', 'k-pointer'],
      prompt: '下面程序的输出是什么？',
      code: String.raw`int a[3] = {10, 20, 30};
int *p = a + 1;
printf("%d %d\n", *p, p[1]);`,
      options: ['10 20', '20 30', '20 20', '30 30'],
      answer: 1,
      hints: ['a 是首元素地址，a+1 指向 a[1]。', 'p[1] 等价于 *(p+1)。'],
      explain: 'p 指向 a[1]（20），p[1] 是 p 往后一个元素，即 a[2]（30），所以输出 "20 30"。'
    },

    /* ================= 第 8 周 ================= */
    {
      id: 'w8-student',
      title: '结构体数组：学生成绩排序',
      week: 8,
      type: 'code',
      level: 3,
      topic: ['k-struct', 'k-sort'],
      prompt: '输入 n 个学生的姓名和分数，按分数从高到低排序后输出。',
      requirements: ['用结构体数组保存学生', '分数相同保持输入顺序（稳定）', '每行输出 `姓名 分数`', 'n ≤ 50'],
      tests: [
        {
          stdin: '3\nTom 90\nAmy 95\nBob 88\n',
          stdout: 'Amy 95\nTom 90\nBob 88',
          label: '三个人'
        },
        {
          stdin: '3\nA 90\nB 90\nC 80\n',
          stdout: 'A 90\nB 90\nC 80',
          label: '分数相同保持顺序'
        }
      ],
      hints: ['定义 typedef struct { char name[20]; int score; } Student;', '排序时整体交换 Student 变量。', '用 a[j].score < a[j+1].score 判断，相等不交换，保证稳定。'],
      solution: String.raw`#include <stdio.h>

typedef struct {
    char name[20];
    int score;
} Student;

int main(void) {
    int n;
    Student a[50];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%s %d", a[i].name, &a[i].score);
    }

    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j].score < a[j + 1].score) {
                Student t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }

    for (int i = 0; i < n; i++) {
        printf("%s %d\n", a[i].name, a[i].score);
    }
    return 0;
}`,
      explain: '结构体让姓名和分数绑定在一起，排序时整体交换就不会出现“名字和分数对不上”的问题；相等时不交换可以保持稳定。'
    },
    {
      id: 'w8-file',
      title: '文件读写：写入 10、20、30 再读回求和',
      week: 8,
      type: 'code',
      level: 3,
      topic: ['k-file'],
      prompt: '把 10、20、30 三个整数写入文件 data.txt（每行一个），关闭文件后重新打开，读出所有整数并输出它们的和。',
      requirements: ['用 fopen 的 "w" 模式写入', '写完必须 fclose', '重新用 "r" 模式打开并读回', '输出格式：`sum=60`'],
      tests: [{ stdin: '', stdout: 'sum=60', label: '文件读写' }],
      hints: ['写：fprintf(fp, "%d\\n", x);', '读：while (fscanf(fp, "%d", &x) == 1) sum += x;', '两个 fopen 都要检查返回值是否为 NULL。'],
      solution: String.raw`#include <stdio.h>

int main(void) {
    FILE *fp = fopen("data.txt", "w");
    if (fp == NULL) {
        printf("打开失败\n");
        return 1;
    }
    fprintf(fp, "%d\n", 10);
    fprintf(fp, "%d\n", 20);
    fprintf(fp, "%d\n", 30);
    fclose(fp);

    int x, sum = 0;
    fp = fopen("data.txt", "r");
    if (fp == NULL) {
        printf("打开失败\n");
        return 1;
    }
    while (fscanf(fp, "%d", &x) == 1) {
        sum += x;
    }
    fclose(fp);

    printf("sum=%d\n", sum);
    return 0;
}`,
      explain: '写文件时数据先进入缓冲区，fclose 才会真正落盘；重新打开前必须先关闭写文件，否则可能读到不完整的内容。'
    },
    {
      id: 'w8-struct',
      title: '选择：结构体指针的成员访问',
      week: 8,
      type: 'choice',
      level: 2,
      topic: ['k-struct', 'k-pointer'],
      prompt: '已知下面的定义，哪个表达式能正确访问学生的姓名？',
      code: String.raw`struct Student {
    char name[20];
    int score;
};
struct Student s = {"Tom", 90};
struct Student *p = &s;`,
      options: ['p.name', 'p->name', '*p.name', 's->name'],
      answer: 1,
      hints: ['p 是指针，访问成员要用 ->。', '. 用于结构体变量，-> 用于结构体指针。'],
      explain: 'p 是 struct Student *，访问成员用 p->name（等价于 (*p).name）；s 是变量，用 s.name。'
    },
    {
      id: 'w4-fib',
      title: '斐波那契数列：第 n 项',
      week: 4,
      type: 'code',
      level: 2,
      topic: ['k-for', 'k-simulate'],
      prompt: '斐波那契数列：f(1)=1，f(2)=1，从第三项起 f(n)=f(n-1)+f(n-2)。输入 n，输出第 n 项。',
      requirements: [
        '读入一个正整数 n（1 ≤ n ≤ 40）',
        '输出第 n 项的值，占一行',
        '用循环迭代，不要用递归（第 40 项递归会非常慢）'
      ],
      tests: [
        { stdin: '1\n', stdout: '1\n', label: '第 1 项' },
        { stdin: '2\n', stdout: '1\n', label: '第 2 项' },
        { stdin: '6\n', stdout: '8\n', label: '第 6 项' },
        { stdin: '10\n', stdout: '55\n', label: '第 10 项' },
        { stdin: '40\n', stdout: '102334155\n', label: '第 40 项' }
      ],
      hints: [
        '用 F1=1、F2=1 保存前两项，F=F1+F2 求出当前项，然后整体后移。',
        '后移的顺序：F2=F1; F1=F; 顺序反了就会算错。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int n, i, f, f1 = 1, f2 = 1;\n    scanf("%d", &n);\n    if (n == 1 || n == 2) f = 1;\n    for (i = 3; i <= n; i++) {\n        f = f1 + f2;\n        f2 = f1;\n        f1 = f;\n    }\n    printf("%d\\n", f);\n    return 0;\n}',
      explain: 'f1 保存 f(n-1)，f2 保存 f(n-2)。每轮先算 f=f1+f2，再把 f2 挪到 f1、f 挪到 f2 的位置，循环结束时 f1 就是第 n 项。'
    },
    {
      id: 'w4-hanxin',
      title: '韩信点兵：中国剩余定理的入门版',
      week: 4,
      type: 'code',
      level: 2,
      topic: ['k-for', 'k-loop-pattern'],
      prompt: '士兵 3 人一排余 2，5 人一排余 3，7 人一排余 2。请输出满足条件的最少士兵数。',
      requirements: [
        '从 1 开始逐个尝试，找到第一个满足条件的数就停止',
        '判断条件：i % 3 == 2 && i % 5 == 3 && i % 7 == 2',
        '只输出这个数，占一行'
      ],
      tests: [{ stdin: '', stdout: '23\n', label: '最少人数' }],
      hints: [
        '用 for 循环从 1 开始，遇到第一个满足条件的 i 就 break。',
        '三个条件要用 && 连接，缺一个都会过早命中。',
        '也可以从 7 的倍数出发（步长 7）提高效率，但初学先穷举。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int i;\n    for (i = 1; ; i++) {\n        if (i % 3 == 2 && i % 5 == 3 && i % 7 == 2) {\n            printf("%d\\n", i);\n            break;\n        }\n    }\n    return 0;\n}',
      explain: '这是“穷举法”：条件明确但公式复杂时，让计算机逐个试。23 % 3 = 2、23 % 5 = 3、23 % 7 = 2，所以第一个命中就是 23。'
    },
    {
      id: 'w4-peach',
      title: '猴子吃桃：逆推与迭代',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-for', 'k-simulate'],
      prompt: '猴子第一天摘了若干桃子，当天吃掉一半多一个；第二天又吃掉剩下的一半多一个……到第 10 天早上只剩 1 个。问第一天共摘了多少个？',
      requirements: [
        '已知第 10 天早上剩 1 个',
        '用逆推：前一天的桃子数 = (当天剩余 + 1) * 2',
        '输出第一天摘的桃子总数，占一行'
      ],
      tests: [{ stdin: '', stdout: '1534\n', label: '第一天的桃数' }],
      hints: [
        '第 10 天剩 1 个；第 9 天的剩余 = (1+1)*2 = 4。',
        '逆推 9 次（第 9 天到第 1 天），循环写 for (i = 9; i >= 1; i--)。',
        '每轮 peach = (peach + 1) * 2。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int peach = 1, i;\n    for (i = 9; i >= 1; i--)\n        peach = (peach + 1) * 2;\n    printf("%d\\n", peach);\n    return 0;\n}',
      explain: '正向算很难（不知道初始值），逆着算很简单：今天剩 r 个，说明昨天吃之前是 (r+1)*2 个。从第 10 天的 1 个倒推 9 次，得到 1534。'
    },
    {
      id: 'w4-chicken',
      title: '百钱买百鸡：穷举与约束条件',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-for', 'k-nested'],
      prompt: '公鸡 5 文一只，母鸡 3 文一只，小鸡 1 文三只。用 100 文买 100 只鸡，公鸡、母鸡、小鸡都至少 1 只，输出所有方案，每行「公鸡 母鸡 小鸡」。',
      requirements: [
        '公鸡最多 20 只，母鸡最多 33 只，用两重循环枚举，小鸡数由 100 - 公鸡 - 母鸡 得到',
        '小鸡数必须是 3 的倍数，钱数才可能是整数',
        '按公鸡数从小到大输出，每行三个整数，用一个空格分隔'
      ],
      tests: [
        {
          stdin: '',
          stdout: '4 18 78\n8 11 81\n12 4 84\n',
          label: '所有方案'
        }
      ],
      hints: [
        '两重循环：for (c = 1; c <= 20; c++) for (h = 1; h <= 33; h++)，小鸡 x = 100 - c - h。',
        '钱数条件：5*c + 3*h + x/3 == 100，且 x % 3 == 0。',
        '先判断 x > 0，再判断整除和钱数，缺一个都会漏解或错解。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int c, h, x;\n    for (c = 1; c <= 20; c++) {\n        for (h = 1; h <= 33; h++) {\n            x = 100 - c - h;\n            if (x > 0 && x % 3 == 0 && 5 * c + 3 * h + x / 3 == 100)\n                printf("%d %d %d\\n", c, h, x);\n        }\n    }\n    return 0;\n}',
      explain: '这是典型的穷举：范围可以事先算出来（公鸡 ≤ 20、母鸡 ≤ 33），第三个数由总数反推，省掉一层循环。三组解分别是 4/18/78、8/11/81、12/4/84。'
    },
    {
      id: 'w4-pi',
      title: '格里高利公式：用循环逼近 π',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-while', 'k-simulate'],
      prompt: '用格里高利公式 π/4 = 1 - 1/3 + 1/5 - 1/7 + … 计算 π，直到当前项的绝对值小于 1e-6 为止（不含该小于 1e-6 的项）。输出 π 的近似值（保留 4 位小数）和累加的项数。',
      requirements: [
        '用 while 循环，条件为 item >= 1e-6',
        '每项符号交替：k = -k',
        '输出格式：pi=3.1416 count=500000（数值以实际运行结果为准，保留 4 位小数）'
      ],
      tests: [{ stdin: '', stdout: 'pi=3.1416 count=500000\n', label: 'π 近似值与项数' }],
      hints: [
        'item 初始为 1.0，i 初始为 1；每轮累加 k*item，然后 k = -k，i = i + 2，item = 1.0 / i。',
        '停止条件是 item < 1e-6，即 1.0/i < 1e-6。',
        '输出用 %.4f 和 %d，注意格式里的逗号和文字。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    double sum = 0.0, item = 1.0;\n    int i = 1, k = 1, count = 0;\n    while (item >= 1e-6) {\n        sum = sum + k * item;\n        count++;\n        k = -k;\n        i = i + 2;\n        item = 1.0 / i;\n    }\n    printf("pi=%.4f count=%d\\n", 4 * sum, count);\n    return 0;\n}',
      explain: 'i 依次取 1、3、5…，item=1/i 逐项变小；k 在 1 和 -1 之间翻转实现正负交替。当 1/i < 1e-6 时停止，共累加 500000 项，4*sum 约等于 3.1416。'
    },
    {
      id: 'w4-invest',
      title: '存款翻倍：复利需要多少年',
      week: 4,
      type: 'code',
      level: 2,
      topic: ['k-while', 'k-loop-pattern'],
      prompt: '本金 1000 元，年利率 5%，每年利息计入本金（复利）。问多少年后本息和首次达到或超过 2000 元？',
      requirements: [
        '从 1000 开始，每年乘以 1.05',
        '用 while 循环，条件是 money < 2000',
        '输出需要的年数，占一行'
      ],
      tests: [{ stdin: '', stdout: '15\n', label: '翻倍所需年数' }],
      hints: [
        'money = money * 1.05; 每执行一次，year 加 1。',
        '循环结束时 money >= 2000，此时 year 就是答案。',
        '不要忘记浮点数：money 声明为 double。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    double money = 1000.0;\n    int year = 0;\n    while (money < 2000.0) {\n        money = money * 1.05;\n        year++;\n    }\n    printf("%d\\n", year);\n    return 0;\n}',
      explain: '1.05^14 ≈ 1.98（不足 2 倍），1.05^15 ≈ 2.08，所以第 15 年首次超过 2000。这是迭代法：不知道次数，用 while 一直算到满足条件。'
    },
    {
      id: 'w4-rank',
      title: '确定比赛名次：逻辑推理 + 穷举',
      week: 4,
      type: 'code',
      level: 3,
      topic: ['k-for', 'k-logic'],
      prompt: 'A、B、C、D、E 五人比赛，每人说两句话，其中一句真、一句假：A 说「B 第二，我第三」；B 说「我第二，E 第四」；C 说「我第一，D 第二」；D 说「C 最后，我第三」；E 说「我第四，A 第一」。他们分列 1~5 名且无并列，请输出 A B C D E 各自的名次。',
      requirements: [
        '五重循环枚举 1~5，用条件排除并列',
        '把每个人两句话的真假值加起来必须等于 1',
        '输出格式：3 1 5 2 4（依次为 A B C D E 的名次）'
      ],
      tests: [{ stdin: '', stdout: '3 1 5 2 4\n', label: '唯一解' }],
      hints: [
        '设 a,b,c,d,e 为名次，条件：每人两句中恰好一句成立。',
        '例如 A 的两句：b == 2 和 a == 3，(b==2) + (a==3) == 1。',
        '五重循环虽然慢（5^5=3125 次），但对计算机来说瞬间完成。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int a, b, c, d, e;\n    for (a = 1; a <= 5; a++)\n    for (b = 1; b <= 5; b++)\n    for (c = 1; c <= 5; c++)\n    for (d = 1; d <= 5; d++)\n    for (e = 1; e <= 5; e++) {\n        if (a + b + c + d + e != 15) continue;\n        if (a == b || a == c || a == d || a == e ||\n            b == c || b == d || b == e ||\n            c == d || c == e || d == e) continue;\n        if ((b == 2) + (a == 3) != 1) continue;\n        if ((b == 2) + (e == 4) != 1) continue;\n        if ((c == 1) + (d == 2) != 1) continue;\n        if ((c == 5) + (d == 3) != 1) continue;\n        if ((e == 4) + (a == 1) != 1) continue;\n        printf("%d %d %d %d %d\\n", a, b, c, d, e);\n    }\n    return 0;\n}',
      explain: '把“一句话真一句话假”翻译成两个布尔值相加等于 1，是这类逻辑题的标准解法。a+b+c+d+e==15 加上两两不等的判断，保证 1~5 各用一次。唯一解是 A=3、B=1、C=5、D=2、E=4。'
    },
    {
      id: 'w4-digits',
      title: '识别位数：数一数有几位',
      week: 4,
      type: 'code',
      level: 2,
      topic: ['k-while', 'k-loop-pattern'],
      prompt: '输入一个正整数 n，输出它是几位数。例如 12345 是 5 位。',
      requirements: [
        '读入一个正整数 n（1 ≤ n ≤ 10^9）',
        '用循环反复除以 10，每除一次计数加 1',
        '输出位数，占一行'
      ],
      tests: [
        { stdin: '5\n', stdout: '1\n', label: '一位数' },
        { stdin: '123\n', stdout: '3\n', label: '三位数' },
        { stdin: '1000000\n', stdout: '7\n', label: '七位数' },
        { stdin: '999999999\n', stdout: '9\n', label: '九位数' }
      ],
      hints: [
        'count = 0; while (n > 0) { count++; n = n / 10; }',
        '整数除法会自动丢掉最后一位：123 / 10 = 12。',
        '注意 n 为 0 时循环一次都不执行，但题目保证是正整数。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int n, count = 0;\n    scanf("%d", &n);\n    while (n > 0) {\n        count++;\n        n = n / 10;\n    }\n    printf("%d\\n", count);\n    return 0;\n}',
      explain: '每次 n = n / 10 砍掉一位，砍到 0 为止，砍了几次就是几位。这也是“拆数字”的通用套路：n % 10 取末位，n / 10 去末位。'
    },
    {
      id: 'w5-binary',
      title: '二分查找：在有序数组里找下标',
      week: 5,
      type: 'code',
      level: 3,
      topic: ['k-binary-search', 'k-array'],
      prompt: '第一行输入 n，第二行输入 n 个从小到大排列的整数，第三行输入要查找的 key。输出 key 第一次出现的下标（0 开始），找不到输出 -1。',
      requirements: [
        '数组已经升序，不要重新排序',
        '用二分查找（low、high、mid），不要用顺序查找',
        '找到时输出下标，找不到输出 -1'
      ],
      tests: [
        { stdin: '7\n3 7 11 23 29 41 53\n23\n', stdout: '3\n', label: '中间命中' },
        { stdin: '7\n3 7 11 23 29 41 53\n41\n', stdout: '5\n', label: '右半区' },
        { stdin: '7\n3 7 11 23 29 41 53\n3\n', stdout: '0\n', label: '第一个元素' },
        { stdin: '7\n3 7 11 23 29 41 53\n100\n', stdout: '-1\n', label: '不存在' }
      ],
      hints: [
        'low=0，high=n-1，循环条件 while (low <= high)。',
        'a[mid] < key 时 low=mid+1；a[mid] > key 时 high=mid-1。',
        '循环结束还没返回，说明找不到，输出 -1。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int n, i, key, a[100];\n    int low, high, mid, pos = -1;\n    scanf("%d", &n);\n    for (i = 0; i < n; i++) scanf("%d", &a[i]);\n    scanf("%d", &key);\n    low = 0; high = n - 1;\n    while (low <= high) {\n        mid = (low + high) / 2;\n        if (a[mid] == key) { pos = mid; break; }\n        else if (a[mid] < key) low = mid + 1;\n        else high = mid - 1;\n    }\n    printf("%d\\n", pos);\n    return 0;\n}',
      explain: '每次和中间元素比较，等于就命中，小于就去右半区，大于就去左半区，范围每次减半。7 个元素最多比较 3 次。'
    },
    {
      id: 'w5-select',
      title: '选择排序：每次挑出最小的',
      week: 5,
      type: 'code',
      level: 3,
      topic: ['k-sort', 'k-array'],
      prompt: '输入 n 和 n 个整数，用选择排序把它们从小到大排好并输出。',
      requirements: [
        '外层循环 i 从 0 到 n-2，内层从 i+1 找最小值下标',
        '找到最小值后与 a[i] 交换',
        '输出排序后的数组，数字之间用一个空格分隔'
      ],
      tests: [
        { stdin: '5\n5 3 8 1 9\n', stdout: '1 3 5 8 9\n', label: '普通数据' },
        { stdin: '4\n4 3 2 1\n', stdout: '1 2 3 4\n', label: '逆序' },
        { stdin: '1\n7\n', stdout: '7\n', label: '只有一个数' }
      ],
      hints: [
        'for (i = 0; i < n - 1; i++) { min = i; for (j = i + 1; j < n; j++) if (a[j] < a[min]) min = j; ... }',
        '交换：t = a[i]; a[i] = a[min]; a[min] = t;',
        '输出时注意最后一个数后面不要多打空格。'
      ],
      solution: '#include <stdio.h>\n\nint main(void) {\n    int n, i, j, min, t;\n    int a[100];\n    scanf("%d", &n);\n    for (i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (i = 0; i < n - 1; i++) {\n        min = i;\n        for (j = i + 1; j < n; j++)\n            if (a[j] < a[min]) min = j;\n        if (min != i) {\n            t = a[i]; a[i] = a[min]; a[min] = t;\n        }\n    }\n    for (i = 0; i < n; i++) {\n        if (i > 0) printf(" ");\n        printf("%d", a[i]);\n    }\n    printf("\\n");\n    return 0;\n}',
      explain: '选择排序每一轮只做一次交换：先找最小值下标，再和当前位置交换。交换次数最多 n-1 次，比冒泡少；比较次数仍是 O(n²)。'
    },
    {
      id: 'w5-2d-param',
      title: '二维数组传参：求矩阵元素之和',
      week: 5,
      type: 'code',
      level: 3,
      topic: ['k-2d-param', 'k-2d'],
      prompt: '读入一个 3 行 4 列的整数矩阵，编写函数 sumMatrix 求所有元素之和并输出。',
      requirements: [
        '函数原型：int sumMatrix(int a[][4], int rows)',
        '在函数内用两重循环累加',
        '输出总和，占一行'
      ],
      tests: [
        {
          stdin: '1 2 3 4\n5 6 7 8\n9 10 11 12\n',
          stdout: '78\n',
          label: '1~12 的矩阵'
        }
      ],
      hints: [
        '形参第二维必须写 4：int a[][4]，否则编译器无法计算 a[i][j] 的地址。',
        '双重循环 i 从 0 到 rows-1，j 从 0 到 3。',
        'main 里直接调用并 printf 返回值即可。'
      ],
      solution: '#include <stdio.h>\n\nint sumMatrix(int a[][4], int rows) {\n    int i, j, s = 0;\n    for (i = 0; i < rows; i++)\n        for (j = 0; j < 4; j++)\n            s += a[i][j];\n    return s;\n}\n\nint main(void) {\n    int m[3][4];\n    int i, j;\n    for (i = 0; i < 3; i++)\n        for (j = 0; j < 4; j++)\n            scanf("%d", &m[i][j]);\n    printf("%d\\n", sumMatrix(m, 3));\n    return 0;\n}',
      explain: '二维数组传参时，函数拿到的是首行地址，必须知道列数才能算出第 i 行第 j 列的位置，所以形参写成 int a[][4]，行数则作为普通参数传入。'
    },
    {
      id: 'w2-comma',
      title: '输出预测：逗号表达式的值',
      week: 2,
      type: 'output',
      level: 2,
      topic: ['k-comma', 'k-assign'],
      prompt: '不运行程序，写出下面代码的输出。',
      code: 'int a = 1, b = 2, c = 3;\nint d = (a = 5, b = a + 1, c = b * 2);\nprintf("%d %d %d %d\\n", a, b, c, d);',
      answer: '5 6 12 12',
      hints: [
        '逗号表达式从左到右依次执行。',
        '整个逗号表达式的值等于最后一个子表达式 c = b * 2 的值，也就是 c 的值。'
      ],
      explain: 'a 先变成 5，b 变成 5+1=6，c 变成 6*2=12，d 取最后一个表达式 c 的值 12。'
    },
    {
      id: 'w2-algo',
      title: '选择：算法的基本特性',
      week: 2,
      type: 'choice',
      level: 1,
      topic: ['k-algorithm'],
      prompt: '下面关于算法的说法，哪一个是正确的？',
      options: [
        '算法和程序是同一回事，只是叫法不同',
        '算法必须用 C 语言来写，否则不能算算法',
        '算法具有有穷性：必须在有限步内结束',
        '算法可以没有输出结果'
      ],
      answer: 2,
      hints: [
        '算法是“方法步骤”，程序是它的实现。',
        '五大特性里有一条专门讲“一定会结束”。'
      ],
      explain: '算法是解决问题的步骤集合，与语言无关；它有五大特性：有穷性、确定性、可行性、0 个或多个输入、至少一个输出。所以只有“有穷性”这条表述正确。'
    },
    {
      id: 'w5-random',
      title: '选择：rand 与 srand 的用法',
      week: 5,
      type: 'choice',
      level: 2,
      topic: ['k-random'],
      prompt: '关于 C 语言的随机数，下面哪种说法正确？',
      options: [
        'rand() 产生的是真正的随机数，每次运行都不一样',
        '不调用 srand 时，rand 的种子默认为 1，每次运行序列相同',
        '应该在每次调用 rand() 之前都调用一次 srand(time(0))',
        'rand() % 10 的结果范围是 1~10'
      ],
      answer: 1,
      hints: [
        'C 产生的是伪随机数，依赖种子。',
        'rand() % 10 的范围是从 0 开始的。'
      ],
      explain: 'rand 是伪随机：种子相同序列就相同。不调用 srand 时种子默认为 1，所以每次运行结果一样；srand 整个程序只需调用一次；rand()%10 得到 0~9。'
    },
    {
      id: 'w6-static',
      title: '输出预测：static 局部变量',
      week: 6,
      type: 'output',
      level: 2,
      topic: ['k-storage', 'k-scope'],
      prompt: '不运行程序，写出下面代码的输出。',
      code: '#include <stdio.h>\n\nvoid f(void) {\n    static int n = 0;\n    n++;\n    printf("%d ", n);\n}\n\nint main(void) {\n    f();\n    f();\n    f();\n    return 0;\n}',
      answer: '1 2 3',
      hints: [
        'static 局部变量只在第一次调用时初始化为 0。',
        '函数返回后它的值仍然保留，下次调用接着用。'
      ],
      explain: 'n 是 static，初始化只执行一次；三次调用分别输出 1、2、3。如果去掉 static，每次都是 1。'
    },
    {
      id: 'w6-macro',
      title: '填空：带参宏求最大值',
      week: 6,
      type: 'fill',
      level: 2,
      topic: ['k-preprocess'],
      prompt: '下面程序要用带参宏求两个数的最大值，请补全宏定义（注意括号，保证展开后运算顺序正确）。',
      code: '#include <stdio.h>\n\n#define MAX(a, b) {{1}}\n\nint main(void) {\n    printf("%d\\n", MAX(3, 5));\n    printf("%d\\n", MAX(2 + 3, 4));\n    return 0;\n}',
      blanks: [
        {
          answer: ['((a) > (b) ? (a) : (b))', '((a)>(b)?(a):(b))', '((a) > (b)) ? (a) : (b)', '(a) > (b) ? (a) : (b)'],
          hint: '整体加一层括号，每个参数也各加一层。'
        }
      ],
      hints: [
        '宏是文本替换，每个参数都要用括号包起来。',
        '形式：((a) > (b) ? (a) : (b))'
      ],
      explain: '不加括号时 MAX(2+3, 4) 会展开成 2+3 > 4 ? 2+3 : 4，优先级错乱。标准写法是 ((a) > (b) ? (a) : (b))，整体和每个参数都加括号。'
    },
    {
      id: 'w6-rec-trace',
      title: '输出预测：递归打印星号',
      week: 6,
      type: 'output',
      level: 3,
      topic: ['k-recursion', 'k-function-trace'],
      prompt: '不运行程序，写出 print(4) 的输出。',
      code: '#include <stdio.h>\n\nvoid print(int n) {\n    int i;\n    if (n != 0) {\n        print(n - 1);\n        for (i = 1; i <= n; i++)\n            printf("*");\n        printf("\\n");\n    }\n}\n\nint main(void) {\n    print(4);\n    return 0;\n}',
      answer: '*\n**\n***\n****',
      hints: [
        '递归调用在 printf 之前，所以会先一路深入到 print(0)。',
        'print(0) 什么也不做，然后逐层返回，每层打印 n 个星号。'
      ],
      explain: 'print(4)→print(3)→print(2)→print(1)→print(0) 依次压栈，返回时按 1、2、3、4 的顺序打印，所以是 4 行逐渐变长的星号。'
    },

    /* ================= 第 3 周补充 ================= */
    {
      id: 'w3-triangle',
      title: '三角形判定：三条边能不能围成三角形',
      week: 3,
      type: 'code',
      level: 2,
      topic: ['k-if', 'k-logic', 'k-operator'],
      prompt: '输入三个正整数，判断它们能不能作为同一个三角形的三条边。能就输出 Yes，否则输出 No。',
      requirements: [
        '输入三个正整数 a、b、c（用空格或换行分隔都可以）',
        '任意两边之和大于第三边，才能围成三角形',
        '能构成输出 `Yes`，否则输出 `No`'
      ],
      tests: [
        { stdin: '3 4 5\n', stdout: 'Yes\n', label: '直角三角形' },
        { stdin: '1 2 3\n', stdout: 'No\n', label: '两边之和等于第三边' },
        { stdin: '5 5 9\n', stdout: 'Yes\n', label: '等腰三角形' }
      ],
      hints: [
        '三个条件要同时成立：a + b > c、a + c > b、b + c > a。',
        '只写 a + b > c 不够：如果 a 特别大，同样围不成三角形。用 && 把三个条件连起来。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    if (a + b > c && a + c > b && b + c > a) {
        printf("Yes\n");
    } else {
        printf("No\n");
    }
    return 0;
}`,
      explain: '三条边能围成三角形的充要条件是「任意两边之和大于第三边」。只比较最长边与另外两边之和其实也行，但对初学者来说三个不等式用 && 全写出来最不容易漏。'
    },
    {
      id: 'w3-taxi',
      title: '出租车计费：分段算钱',
      week: 3,
      type: 'code',
      level: 3,
      topic: ['k-if', 'k-float', 'k-operator'],
      prompt: '某地出租车计费规则：前 3 公里（含）收起步价 10 元；3~10 公里的部分每公里 2.4 元；超过 10 公里的部分每公里 3.6 元。输入行驶的公里数（可能是小数），输出应付车费，保留 1 位小数。',
      requirements: [
        '输入一个实数表示公里数（0 < 公里数 ≤ 100）',
        '不超过 3 公里：10 元',
        '3~10 公里：10 + (公里数 - 3) × 2.4',
        '超过 10 公里：10 + 7 × 2.4 + (公里数 - 10) × 3.6',
        '输出保留 1 位小数，例如 `14.8`'
      ],
      tests: [
        { stdin: '2\n', stdout: '10.0\n', label: '3 公里以内' },
        { stdin: '3\n', stdout: '10.0\n', label: '刚好 3 公里' },
        { stdin: '5\n', stdout: '14.8\n', label: '3~10 公里' },
        { stdin: '12\n', stdout: '34.0\n', label: '超过 10 公里' }
      ],
      hints: [
        '把三种情况分成三个分支：≤ 3、3~10、> 10。',
        '超过 10 公里时，前 3 公里和 3~10 公里这 7 公里的钱是固定的：10 + 7 × 2.4。',
        '公里数用 double 读入（%lf），输出用 %.1f。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    double d, fee;
    scanf("%lf", &d);
    if (d <= 3) {
        fee = 10;
    } else if (d <= 10) {
        fee = 10 + (d - 3) * 2.4;
    } else {
        fee = 10 + 7 * 2.4 + (d - 10) * 3.6;
    }
    printf("%.1f\n", fee);
    return 0;
}`,
      explain: '分段计费的关键是把「每一段走了多少公里」乘上「这一段的单价」再相加。3~10 公里这一段走了 d - 3 公里；超过 10 公里时，先把 3~10 公里的 7 公里算满（10 + 16.8），再加上超出部分。分支顺序要从条件最严格的一头写起。'
    },
    {
      id: 'w3-char-type',
      title: '字符分类：大写、小写、数字还是其他',
      week: 3,
      type: 'code',
      level: 2,
      topic: ['k-if', 'k-char', 'k-logic'],
      prompt: '从键盘读入一个字符，判断它属于哪一类并输出对应单词：大写字母输出 Upper，小写字母输出 Lower，数字输出 Digit，其他字符输出 Other。',
      requirements: [
        '读入一个字符（可见字符，不含空格）',
        '按大写字母、小写字母、数字、其他 的顺序判断',
        '分别输出 `Upper`、`Lower`、`Digit`、`Other` 之一'
      ],
      tests: [
        { stdin: 'a\n', stdout: 'Lower\n', label: '小写字母' },
        { stdin: 'Z\n', stdout: 'Upper\n', label: '大写字母' },
        { stdin: '7\n', stdout: 'Digit\n', label: '数字' },
        { stdin: '#\n', stdout: 'Other\n', label: '其他字符' }
      ],
      hints: [
        '字符在 C 里就是整数，可以直接比较大小：c >= \'A\' && c <= \'Z\'。',
        '用 getchar() 或 scanf("%c", &c) 读入，再用 if / else-if 依次判断四类。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char c = getchar();
    if (c >= 'A' && c <= 'Z') {
        printf("Upper\n");
    } else if (c >= 'a' && c <= 'z') {
        printf("Lower\n");
    } else if (c >= '0' && c <= '9') {
        printf("Digit\n");
    } else {
        printf("Other\n");
    }
    return 0;
}`,
      explain: 'ASCII 表里大写字母、小写字母、数字各占一段连续区间，用范围判断最稳妥。不要写成 c >= \'A\' && c <= \'z\'，那样会把 [ \\ ] ^ _ ` 这些夹在中间的符号也算成字母。'
    },

    /* ================= 第 7 周补充 ================= */
    {
      id: 'w7-streq',
      title: '手写字符串比较：my_strcmp',
      week: 7,
      type: 'code',
      level: 3,
      topic: ['k-string', 'k-pointer', 'k-string-lib'],
      prompt: '写一个函数 my_strcmp(char *a, char *b)，从第一个字符开始逐个比较两个字符串（按 ASCII 码），不要调用库函数 strcmp。在 main 里读入两个单词，输出比较结果：a 小于 b 输出 -1，相等输出 0，a 大于 b 输出 1。',
      requirements: [
        '读入两个用空白分隔的单词，各不超过 100 个字符',
        '自己实现比较函数，不能调用 strcmp',
        '输出 `-1`、`0` 或 `1`'
      ],
      tests: [
        { stdin: 'abc abc\n', stdout: '0\n', label: '完全相同' },
        { stdin: 'abc abd\n', stdout: '-1\n', label: '第三个字符更小' },
        { stdin: 'b a\n', stdout: '1\n', label: '首字符更大' }
      ],
      hints: [
        '逐个字符比较，直到两个字符不同，或遇到结束符 \'\\0\'。',
        '循环写法：while (*a != \'\\0\' && *a == *b) { a++; b++; }，停下来以后再看 *a 和 *b。',
        '不需要算具体差值，只要返回 -1、0、1 即可。'
      ],
      solution: String.raw`#include <stdio.h>

int my_strcmp(char *a, char *b) {
    while (*a != '\0' && *a == *b) {
        a++;
        b++;
    }
    if (*a == *b) return 0;
    return *a < *b ? -1 : 1;
}

int main(void) {
    char a[105], b[105];
    scanf("%100s %100s", a, b);
    printf("%d\n", my_strcmp(a, b));
    return 0;
}`,
      explain: '字符串比较不是比长度，而是从第一个字符开始逐个比 ASCII 码，最先出现不同字符的位置就决定了大小；如果一个串先走到 \\0，它就是较小的那个。循环停下来时：两个都是 \\0 说明相等；否则谁的当前字符小谁就小。'
    },
    {
      id: 'w7-word-count',
      title: '统计单词个数：一行英文里有几个单词',
      week: 7,
      type: 'code',
      level: 2,
      topic: ['k-string', 'k-char-io', 'k-loop-pattern'],
      prompt: '读入一行英文句子，统计其中单词的个数并输出。单词之间用一个或多个空格分隔，句首、句尾也可能有多余空格。',
      requirements: [
        '用 fgets 读入整行（长度不超过 200）',
        '单词之间可能有多个空格，句首、句尾也可能有空格',
        '只输出单词个数，例如 `3`'
      ],
      tests: [
        { stdin: 'hello world\n', stdout: '2\n', label: '两个单词' },
        { stdin: '  C   is  fun  \n', stdout: '3\n', label: '多空格与首尾空格' },
        { stdin: 'programming\n', stdout: '1\n', label: '只有一个单词' },
        { stdin: '\n', stdout: '0\n', label: '空行' }
      ],
      hints: [
        '用一个标志变量 in_word 记录「当前是不是在单词里面」。',
        '遇到字母/数字等非空格字符且 in_word 为 0，说明一个新单词开始了，计数加 1 并把标志置 1；遇到空格就把标志清 0。',
        '句尾的换行符 \\n 也要当成空格处理。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char s[205];
    int i, count = 0, in_word = 0;
    if (fgets(s, sizeof(s), stdin) == NULL) {
        printf("0\n");
        return 0;
    }
    for (i = 0; s[i] != '\0'; i++) {
        if (s[i] == ' ' || s[i] == '\n' || s[i] == '\t') {
            in_word = 0;
        } else if (!in_word) {
            in_word = 1;
            count++;
        }
    }
    printf("%d\n", count);
    return 0;
}`,
      explain: '核心是状态：in_word = 0 表示现在在空格区，in_word = 1 表示正在单词里。只有在「从空格进入非空格」的那一刻才计数加 1，所以连续多个空格不会重复计数，句首句尾的空格也不影响结果。'
    },
    {
      id: 'w7-upper-ptr',
      title: '用指针把小写字母改成大写',
      week: 7,
      type: 'code',
      level: 2,
      topic: ['k-pointer-array', 'k-char', 'k-string'],
      prompt: '读入一行字符串（可含空格），用指针遍历它，把所有小写字母 a~z 改成大写，其余字符保持不变，输出处理后的字符串。',
      requirements: [
        '用 fgets 读入整行，长度不超过 200',
        '用字符指针遍历字符串，指针每走一步处理一个字符',
        '只改小写字母，数字、空格、标点保持原样',
        '输出修改后的整行内容（包含原来的换行）'
      ],
      tests: [
        { stdin: 'Hello, C 2024!\n', stdout: 'HELLO, C 2024!\n', label: '混合字符' },
        { stdin: 'abc xyz\n', stdout: 'ABC XYZ\n', label: '全小写' },
        { stdin: '12345\n', stdout: '12345\n', label: '没有字母' }
      ],
      hints: [
        '让指针指向字符串开头：char *p = s; 然后 while (*p != \'\\0\') { …; p++; }。',
        '小写字母的 ASCII 码比对应大写字母大 32：*p = *p - 32（或 *p - \'a\' + \'A\'）。',
        '判断条件：*p >= \'a\' && *p <= \'z\'。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    char s[205];
    char *p;
    if (fgets(s, sizeof(s), stdin) == NULL) return 0;
    for (p = s; *p != '\0'; p++) {
        if (*p >= 'a' && *p <= 'z') {
            *p = *p - 32;
        }
    }
    printf("%s", s);
    return 0;
}`,
      explain: '字符串在内存里是一串连续存放的字符。指针 p 指向当前字符，*p 取出它、p++ 走到下一个，循环直到 \\0 自动结束。小写字母的 ASCII 码比对应大写字母大 32，所以减 32 就完成了转换；通过指针改的是原字符串本身。'
    },
    {
      id: 'w7-sum-ptr',
      title: '用指针遍历数组求和',
      week: 7,
      type: 'code',
      level: 2,
      topic: ['k-pointer-array', 'k-pointer-op', 'k-array-algo'],
      prompt: '读入整数 n，再读入 n 个整数，用指针遍历数组求出它们的和并输出（求和时不要用 a[i] 下标访问）。',
      requirements: [
        '1 ≤ n ≤ 100',
        '用指针 p 从数组首元素走到最后一个元素并累加',
        '只输出一个整数：这 n 个数的和'
      ],
      tests: [
        { stdin: '5\n1 2 3 4 5\n', stdout: '15\n', label: '正数' },
        { stdin: '1\n-7\n', stdout: '-7\n', label: '只有一个负数' },
        { stdin: '4\n10 20 30 40\n', stdout: '100\n', label: '整十数' }
      ],
      hints: [
        '数组名 a 就是首元素的地址：int *p = a;。',
        '循环条件写成 p < a + n，循环体里 sum += *p; p++;。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    int n, i, a[100], sum = 0;
    int *p;
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%d", &a[i]);
    }
    for (p = a; p < a + n; p++) {
        sum += *p;
    }
    printf("%d\n", sum);
    return 0;
}`,
      explain: 'a[i] 等价于 *(a + i)。让指针一开始指向 a[0]，每轮把 *p 加进总和再 p++，一共走 n 步；用 p < a + n 作为边界比用下标更不容易差一。'
    },

    /* ================= 第 8 周补充 ================= */
    {
      id: 'w8-complex',
      title: '结构体表示复数：求两个复数的和',
      week: 8,
      type: 'code',
      level: 2,
      topic: ['k-struct', 'k-function'],
      prompt: '用结构体表示复数（包含实部 real 和虚部 imag，都是整数）。读入两个复数的实部和虚部，输出它们的和。输出格式：实部后紧跟虚部和 i，虚部为负时用减号，虚部为 0 时也要写成 +0i。',
      requirements: [
        '定义结构体 `struct Complex { int real; int imag; };`',
        '读入 4 个整数：第一个复数的实部、虚部，第二个复数的实部、虚部',
        '输出格式为 `a+bi` 或 `a-bi`，虚部为 0 时也输出 `+0i`',
        '输出后换行'
      ],
      tests: [
        { stdin: '1 2 3 4\n', stdout: '4+6i\n', label: '虚部为正' },
        { stdin: '1 2 -3 -5\n', stdout: '-2-3i\n', label: '虚部为负' },
        { stdin: '5 0 0 0\n', stdout: '5+0i\n', label: '虚部为 0' }
      ],
      hints: [
        '把两个复数分别读进两个结构体变量，实部加实部、虚部加虚部。',
        '先输出实部；虚部 imag >= 0 时用 printf("+%di", imag)，否则用 printf("%di", imag)（负数自带减号）。'
      ],
      solution: String.raw`#include <stdio.h>

struct Complex {
    int real;
    int imag;
};

int main(void) {
    struct Complex a, b, c;
    scanf("%d %d %d %d", &a.real, &a.imag, &b.real, &b.imag);
    c.real = a.real + b.real;
    c.imag = a.imag + b.imag;
    printf("%d", c.real);
    if (c.imag >= 0) {
        printf("+%di\n", c.imag);
    } else {
        printf("%di\n", c.imag);
    }
    return 0;
}`,
      explain: '复数相加就是实部加实部、虚部加虚部。结构体把 real 和 imag 打包成一个整体，用成员名 .real / .imag 访问。输出时注意符号：正虚部要自己补一个 +，负虚部自带的负号就是减号。'
    },
    {
      id: 'w8-file-even',
      title: '文件读写：写入 1~10 再读回，统计偶数',
      week: 8,
      type: 'code',
      level: 3,
      topic: ['k-file', 'k-loop-pattern'],
      prompt: '先把 1~10 这 10 个整数依次写入当前目录下的 numbers.txt（每行一个），再把文件从头读回，统计其中偶数的个数以及这些偶数的和，输出「偶数个数 偶数之和」。',
      requirements: [
        '用 fopen 以写模式创建 numbers.txt，写入 1~10，每行一个数，写完 fclose',
        '再以读模式打开同一个文件，逐个读回',
        '输出偶数个数和它们的和，用空格分隔，例如 `5 30`',
        '程序结束前关闭文件'
      ],
      tests: [{ stdin: '', stdout: '5 30\n', label: '固定输出' }],
      hints: [
        '写文件：FILE *fp = fopen("numbers.txt", "w"); 再用 fprintf(fp, "%d\\n", i); 写入。',
        '写完一定要 fclose，再重新 fopen 以 "r" 模式打开，读取位置才会在文件开头。',
        '读的时候用 while (fscanf(fp, "%d", &x) == 1) 逐个读，x % 2 == 0 就计数并累加。'
      ],
      solution: String.raw`#include <stdio.h>

int main(void) {
    FILE *fp;
    int i, x, count = 0, sum = 0;

    fp = fopen("numbers.txt", "w");
    if (fp == NULL) return 1;
    for (i = 1; i <= 10; i++) {
        fprintf(fp, "%d\n", i);
    }
    fclose(fp);

    fp = fopen("numbers.txt", "r");
    if (fp == NULL) return 1;
    while (fscanf(fp, "%d", &x) == 1) {
        if (x % 2 == 0) {
            count++;
            sum += x;
        }
    }
    fclose(fp);

    printf("%d %d\n", count, sum);
    return 0;
}`,
      explain: '文件是程序之外的数据：fopen 打开得到文件指针，fprintf / fscanf 像操作屏幕和键盘一样读写它。写完必须先关闭，再以读方式重新打开，读取位置才会回到文件开头。while (fscanf(...) == 1) 是读文件的常用写法：读到文件末尾时 fscanf 返回 EOF，循环自动结束。'
    },
    {
      id: 'w8-struct-max',
      title: '结构体数组：找出成绩最高的学生',
      week: 8,
      type: 'code',
      level: 2,
      topic: ['k-struct', 'k-array-algo', 'k-string'],
      prompt: '读入 n（1 ≤ n ≤ 50）个学生的姓名和成绩，每个学生占一行：姓名（不含空格，长度小于 20）和整数成绩。输出成绩最高的学生的姓名和成绩（用空格分隔）；如果有多人并列最高，输出最先出现的那一个。',
      requirements: [
        '先读入整数 n',
        '接下来 n 行，每行是「姓名 成绩」',
        '输出成绩最高的学生：姓名和成绩之间一个空格',
        '并列时输出最先出现的那个'
      ],
      tests: [
        { stdin: '3\nTom 88\nAmy 95\nBob 90\n', stdout: 'Amy 95\n', label: '一般情况' },
        { stdin: '2\nLi 80\nWu 80\n', stdout: 'Li 80\n', label: '并列取先出现' },
        { stdin: '1\nAnn 100\n', stdout: 'Ann 100\n', label: '只有一个学生' }
      ],
      hints: [
        '定义结构体保存姓名（char 数组）和成绩（int），再用结构体数组存 n 个学生。',
        '读入姓名用 %s（name 是数组名，不用加 &），读入成绩用 %d。',
        '先假设第 0 个学生是最高分，从第 1 个开始比较：只有严格大于才更新，这样并列时保留先出现的。'
      ],
      solution: String.raw`#include <stdio.h>

struct Student {
    char name[20];
    int score;
};

int main(void) {
    struct Student s[50];
    int n, i, best = 0;
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%19s %d", s[i].name, &s[i].score);
    }
    for (i = 1; i < n; i++) {
        if (s[i].score > s[best].score) {
            best = i;
        }
    }
    printf("%s %d\n", s[best].name, s[best].score);
    return 0;
}`,
      explain: '结构体数组让每个元素同时带着姓名和成绩，找最大值只需要比较 score 字段。这种「打擂台」写法先让 best 指向第 0 个，后面每个只有严格大于当前最高分才替换，所以并列时会保留最先出现的那一个。'
    }
  ];

  (window.CSTART = window.CSTART || {}).EXERCISES = E;
})();
