/* C·START 知识库：50 个知识点，按「一句话理解 → 要点 → 语法 → 示例 → 易错 → 口诀 → 配套练习」组织 */
(function () {
  const K = [
    /* ================= 第 1 周 · 起步 ================= */
    {
      id: 'k-hello',
      ch: '第1章',
      title: '第一个 C 程序：结构、main 与 return',
      cat: 'start',
      week: 1,
      level: 1,
      read: 3,
      aliases: ['main', 'include', '头文件', 'return', '程序结构', '入口'],
      summary: 'C 程序由预处理指令和函数组成，操作系统从 main 函数的第一条语句开始执行。',
      points: [
        '`#include <stdio.h>` 是预处理指令，把 printf / scanf 等函数的声明“搬”进当前文件。少了它，编译器会提示函数未声明。',
        '每个可执行程序必须有且只有一个 `main` 函数，程序从它开始，也从它结束。',
        '语句以英文分号 `;` 结尾，代码块用一对花括号 `{ }` 包起来。',
        '`int main(void)` 表示不接收命令行参数；`return 0;` 告诉操作系统“程序正常结束”。',
        '源代码文件以 `.c` 结尾，必须先编译成 `.exe` 才能运行。'
      ],
      syntax: String.raw`#include <stdio.h>

int main(void) {
    printf("Hello, C!\n");
    return 0;
}`,
      example: {
        title: '最小的完整程序',
        code: String.raw`#include <stdio.h>

int main(void) {
    printf("Hello, C!\n");
    return 0;
}`,
        output: `Hello, C!`,
        note: '先编译：gcc hello.c -o hello，再运行：hello.exe（Windows）。'
      },
      pitfalls: [
        {
          title: '把 main 写成 void main',
          bad: String.raw`void main() {
    printf("hi");
}`,
          good: String.raw`int main(void) {
    printf("hi");
    return 0;
}`,
          why: '标准 C 规定 main 返回 int。void main 在部分编译器上能过，但换环境就可能报错。'
        },
        {
          title: '漏掉分号或用了中文分号',
          bad: String.raw`printf("hello")；`,
          good: String.raw`printf("hello");`,
          why: 'C 只认英文半角分号。中文标点看起来一样，编译器却读不懂。'
        },
        {
          title: '把 printf 拼错',
          bad: String.raw`prinf("hello");`,
          good: String.raw`printf("hello");`,
          why: '拼写错误时编译器会提示 implicit declaration of function，先检查函数名。'
        }
      ],
      tip: '把 main 想成会场的入口：观众（操作系统）只从这扇门进场，return 0 就是散场时说的“一切顺利”。',
      related: ['w1-hello', 'w1-quote']
    },
    {
      id: 'k-printf',
      ch: '第2章',
      title: 'printf 格式化输出：把数据填进“模具”',
      cat: 'start',
      week: 1,
      level: 1,
      read: 5,
      aliases: ['printf', '格式控制', '占位符', '百分号', '输出', '转义字符', '精度'],
      summary: 'printf 的第一个参数是格式串，里面的占位符会被后面的参数依次替换。',
      points: [
        '常用占位符：`%d` 整数、`%f` 浮点、`%c` 字符、`%s` 字符串、`%o` 八进制、`%x` 十六进制、`%%` 输出一个百分号。',
        '宽度与对齐：`%5d` 右对齐占 5 格，`%-5d` 左对齐，`%05d` 左边补 0。',
        '精度：`%.2f` 保留两位小数，`%8.2f` 总宽 8 且保留两位。',
        '转义字符：`\\n` 换行、`\\t` 制表符、`\\\\` 输出反斜杠、`\\"` 输出双引号。',
        '占位符的个数、顺序、类型必须和后面的参数一一对应，否则输出会错乱甚至崩溃。'
      ],
      syntax: String.raw`printf("格式串", 参数1, 参数2, ...);
printf("%d + %d = %d\n", a, b, a + b);
printf("面积是 %.2f\n", area);`,
      example: {
        title: '对齐与精度',
        code: String.raw`#include <stdio.h>

int main(void) {
    int id = 7;
    double score = 92.5;
    printf("|%5d|%-5d|\n", id, id);
    printf("|%05d|%.2f|%8.2f|\n", id, score, score);
    return 0;
}`,
        output: `|    7|7    |
|00007|92.50|   92.50|`,
        note: '竖线用来观察宽度是否真的生效。'
      },
      pitfalls: [
        {
          title: '占位符和参数类型不匹配',
          bad: String.raw`double x = 3.14;
printf("%d", x);`,
          good: String.raw`double x = 3.14;
printf("%f", x);`,
          why: 'printf 不会帮你检查类型，用 %d 读 double 会得到不可预期的数字。'
        },
        {
          title: '想输出百分号却只写了一个 %',
          bad: String.raw`printf("增长率：50%");`,
          good: String.raw`printf("增长率：50%%");`,
          why: '% 是格式串的引导符，输出它本身要写两个百分号。'
        },
        {
          title: '在 printf 里漏掉参数',
          bad: String.raw`printf("%d %d\n", a);`,
          good: String.raw`printf("%d %d\n", a, b);`,
          why: '参数不够时，printf 会去读不存在的值，结果不可预测。'
        }
      ],
      tip: '把格式串想成印钞模板：%d 是数字凹槽，后面的变量就是填进去的墨。',
      related: ['w1-hello', 'w1-quote', 'w1-base', 'w4-9x9']
    },
    {
      id: 'k-compile',
      ch: '第1章',
      title: '编译与报错：从 .c 到 .exe 发生了什么',
      cat: 'start',
      week: 1,
      level: 1,
      read: 4,
      aliases: ['编译', '链接', 'gcc', '报错', 'error', 'warning', 'Dev-C++'],
      summary: 'C 是编译型语言：预处理 → 编译 → 汇编 → 链接，四步之后才得到可执行文件。',
      points: [
        '预处理：展开 `#include`、替换 `#define`，得到更大的中间代码。',
        '编译：检查语法，把 C 代码翻译成汇编 / 目标文件（.o）。',
        '链接：把目标文件和标准库（printf 等）拼在一起，生成 .exe。',
        '`error` 必须修；`warning` 不一定报错，但往往藏着 bug，别忽略。',
        '看报错先看第一条：后面的错误常常是第一处错误引发的连锁反应。'
      ],
      syntax: String.raw`gcc main.c -o main      // 编译 + 链接
main.exe                  // 运行（Windows）
gcc main.c -Wall -g       // 打开警告、保留调试信息`,
      example: {
        title: '一个典型报错',
        code: String.raw`#include <stdio.h>
int main(void) {
    printf("hello")
    return 0;
}`,
        output: `error: expected ';' before 'return'`,
        note: '报错行号指向 return，但真正缺分号的是上一行 printf。'
      },
      pitfalls: [
        {
          title: '一个项目里放了多个 main',
          bad: String.raw`// a.c 和 b.c 里都写了 int main()`,
          good: String.raw`只保留一个 main，其余功能写成普通函数`,
          why: '链接器会发现 main 重复定义，报 multiple definition of `main`。'
        },
        {
          title: '改了代码但没保存就编译',
          bad: String.raw`编辑器里改完直接点运行`,
          good: String.raw`先 Ctrl+S 保存，再编译`,
          why: '编译器读的是磁盘上的文件，不是屏幕上的内容。'
        },
        {
          title: '把警告当成没事',
          bad: String.raw`warning: unused variable 'x'`,
          good: String.raw`删掉没用的变量，或确认它确实该保留`,
          why: '未使用变量、隐式声明这类警告，常常是拼写错误的信号。'
        }
      ],
      tip: '把编译想成快递打包：预处理是装盒，编译是封箱，链接是把面单和运输渠道接上。',
      related: ['w1-hello']
    },
    {
      id: 'k-style',
      ch: '第1章',
      title: '注释、缩进与命名：让代码像人写的',
      cat: 'start',
      week: 1,
      level: 1,
      read: 3,
      aliases: ['注释', '缩进', '命名', '代码规范', '可读性'],
      summary: '好代码先让人看懂，再让机器看懂；缩进、命名、注释是最便宜的可读性投资。',
      points: [
        '单行注释 `// 说明`；多行注释 `/* 说明 */`，注意多行注释不能嵌套。',
        '用 4 个空格或一个 Tab 缩进，同一层代码左对齐，花括号风格保持一致。',
        '变量名用有意义的英文：`score` 比 `a` 好，`student_count` 比 `n2` 好。',
        '注释解释“为什么”，而不是把代码翻译一遍；显而易见的代码不需要注释。',
        '中文注释要确保文件编码为 UTF-8，否则换编译器可能显示乱码。'
      ],
      syntax: String.raw`// 计算圆的面积
const double PI = 3.14159;
double area = PI * r * r;   /* r 为半径 */`,
      example: {
        title: '同一段代码的两种写法',
        code: String.raw`// 差：变量名无意义，缩进混乱
int a,b;scanf("%d%d",&a,&b);if(a>b){printf("%d",a);}

// 好：名字表达意图，结构一眼可见
int first, second;
scanf("%d%d", &first, &second);
if (first > second) {
    printf("%d\n", first);
}`,
        output: '',
        note: '编译器不在乎缩进，但你的同学、老师和三天后的你都在乎。'
      },
      pitfalls: [
        {
          title: '用注释代替修正代码',
          bad: String.raw`// printf("调试信息"); 先注释掉再说`,
          good: String.raw`删除无用代码，或用条件编译/日志开关`,
          why: '注释掉的死代码会越积越多，读代码的人不知道它是否还有用。'
        },
        {
          title: '多行注释嵌套',
          bad: String.raw`/* 外层 /* 内层 */ 外层 */`,
          good: String.raw`/* 外层说明
   内层说明 */
// 或者统一用 //`,
          why: 'C 的多行注释在第一个 */ 处就结束了，嵌套会留下多余字符导致报错。'
        }
      ],
      tip: '代码是写给人看的，只是顺便能在机器上跑。——《计算机程序的构造和解释》式的提醒。',
      related: ['w1-quote']
    },

    /* ================= 数据与类型 ================= */
    {
      id: 'k-variable',
      ch: '第2章',
      title: '变量与基本类型：给数据一个家',
      cat: 'data',
      week: 1,
      level: 1,
      read: 4,
      aliases: ['变量', '数据类型', 'int', 'double', 'float', 'char', '声明', '初始化', 'sizeof'],
      summary: '变量是带名字、有类型的内存盒子；先声明类型，再往里放数据。',
      points: [
        '基本类型：`int` 整数、`float` 单精度小数、`double` 双精度小数、`char` 单个字符。',
        '声明：`int age;`；初始化：`int age = 18;`。局部变量不初始化时内容是随机的。',
        '命名只能用字母、数字、下划线，不能以数字开头，不能是关键字，区分大小写。',
        '`sizeof(类型)` 返回占用的字节数，常见：int 4、float 4、double 8、char 1。',
        '变量要“先声明、后使用”，同一作用域内不能重名。'
      ],
      syntax: String.raw`int    count = 0;
double price = 9.9;
char   grade = 'A';

printf("%d %.2f %c\n", count, price, grade);`,
      example: {
        title: '声明、赋值、使用',
        code: String.raw`#include <stdio.h>

int main(void) {
    int age = 18;
    double height = 1.75;
    char level = 'A';

    printf("age=%d\n", age);
    printf("height=%.2f\n", height);
    printf("level=%c\n", level);
    printf("int 占 %d 字节\n", (int)sizeof(int));
    return 0;
}`,
        output: `age=18
height=1.75
level=A
int 占 4 字节`,
        note: 'sizeof 的结果类型是 size_t，这里转成 int 再用 %d 输出。'
      },
      pitfalls: [
        {
          title: '使用未初始化的变量',
          bad: String.raw`int sum;
sum = sum + 1;`,
          good: String.raw`int sum = 0;
sum = sum + 1;`,
          why: '局部变量的初值是随机的，结果不可预测。养成声明时就初始化的习惯。'
        },
        {
          title: '变量名不符合规则',
          bad: String.raw`int 2score = 90;
int my score = 90;`,
          good: String.raw`int score2 = 90;
int my_score = 90;`,
          why: '数字不能开头，名字里不能有空格；中文变量名虽然部分编译器支持，但不建议。'
        }
      ],
      tip: '把变量想成贴了标签的收纳盒：标签是名字，盒子大小由类型决定。',
      related: ['w1-base', 'w1-f2c']
    },
    {
      id: 'k-int',
      ch: '第2章',
      title: '整型与取值范围：别让数字“溢出”',
      cat: 'data',
      week: 1,
      level: 2,
      read: 4,
      aliases: ['整型', 'short', 'long', 'unsigned', '溢出', '范围', 'INT_MAX'],
      summary: '整数类型有固定位数，超出范围会溢出；不同整型要用不同的格式符。',
      points: [
        '常见：`short`（2 字节）、`int`（4 字节）、`long long`（8 字节）。',
        '32 位 `int` 的范围约为 -21.4 亿 ~ 21.4 亿，`INT_MAX` 在 `<limits.h>` 中。',
        '`unsigned int` 只能存非负数，范围约为 0 ~ 42.9 亿。',
        '格式符：`%d` int、`%u` unsigned、`%ld` long、`%lld` long long。',
        '两个大整数相加可能溢出，必要时改用 `long long`。'
      ],
      syntax: String.raw`#include <limits.h>
int a = INT_MAX;
long long big = 10000000000LL;

printf("%d %lld\n", a, big);`,
      example: {
        title: '溢出演示',
        code: String.raw`#include <stdio.h>
#include <limits.h>

int main(void) {
    int max = INT_MAX;
    printf("INT_MAX = %d\n", max);
    printf("INT_MAX + 1 = %d\n", max + 1);
    return 0;
}`,
        output: `INT_MAX = 2147483647
INT_MAX + 1 = -2147483648`,
        note: '有符号整数溢出在标准中属于未定义行为，这里的结果只是常见实现的表现，不要依赖它。'
      },
      pitfalls: [
        {
          title: '用 %d 输出 long long',
          bad: String.raw`long long x = 10000000000;
printf("%d", x);`,
          good: String.raw`long long x = 10000000000;
printf("%lld", x);`,
          why: '格式符和类型不匹配，输出会被截断或错位。'
        },
        {
          title: '把很大的数直接赋给 int',
          bad: String.raw`int population = 8000000000;`,
          good: String.raw`long long population = 8000000000LL;`,
          why: '超出 int 范围会溢出，编译器可能只给警告。'
        }
      ],
      tip: '整数盒子有容量：装不下时不是“变大”，而是从另一头绕回去。',
      related: ['w1-base', 'w4-sum']
    },
    {
      id: 'k-float',
      ch: '第2章',
      title: '浮点数与精度：小数不是精确的',
      cat: 'data',
      week: 1,
      level: 2,
      read: 5,
      aliases: ['浮点', 'float', 'double', '精度', '小数', 'lf', '四舍五入', '浮点误差'],
      summary: 'float 约 7 位有效数字，double 约 15 位；二进制无法精确表示很多十进制小数。',
      points: [
        '`float` 占 4 字节，`double` 占 8 字节；初学阶段优先用 `double`。',
        'scanf 读 float 用 `%f`，读 double 用 `%lf`；printf 输出两者都可以用 `%f`。',
        '`%.2f` 表示保留两位小数（会四舍五入），`%8.2f` 表示总宽 8、两位小数。',
        '0.1 + 0.2 的结果并不精确等于 0.3，所以不要用 `==` 直接比较两个浮点数。',
        '判断浮点相等：`fabs(a - b) < 1e-6`，需要 `<math.h>`。'
      ],
      syntax: String.raw`double x;
scanf("%lf", &x);          // 读 double 必须用 %lf
printf("%.2f\n", x);       // 输出保留两位

if (fabs(a - b) < 1e-6) {  // 近似相等
    ...
}`,
      example: {
        title: '整数除法 vs 浮点除法',
        code: String.raw`#include <stdio.h>

int main(void) {
    int a = 7, b = 2;
    printf("%d\n", a / b);
    printf("%.2f\n", (double)a / b);
    printf("%.2f\n", a / (double)b);
    return 0;
}`,
        output: `3
3.50
3.50`,
        note: '只要除号两边有一个是浮点数，就会做浮点除法。'
      },
      pitfalls: [
        {
          title: 'double 用了 %f 读取',
          bad: String.raw`double x;
scanf("%f", &x);`,
          good: String.raw`double x;
scanf("%lf", &x);`,
          why: 'scanf 的 %f 对应 float，%lf 才对应 double；写错会读到错误的值。'
        },
        {
          title: '整数除法丢了小数',
          bad: String.raw`double avg = sum / count;   // sum、count 都是 int`,
          good: String.raw`double avg = (double)sum / count;`,
          why: '先做整数除法再赋值，小数已经丢了，转换来得太晚。'
        },
        {
          title: '直接比较两个浮点数',
          bad: String.raw`if (0.1 + 0.2 == 0.3)`,
          good: String.raw`if (fabs(0.1 + 0.2 - 0.3) < 1e-9)`,
          why: '浮点表示有误差，精确相等几乎永远不成立。'
        }
      ],
      tip: '浮点数像一把有刻度的尺子：能测得很细，但不是无限精确。',
      related: ['w1-f2c', 'w1-circle', 'w3-heron', 'w5-array-sum', 'w3-taxi']
    },
    {
      id: 'k-char',
      ch: '第2章',
      title: '字符与 ASCII：字符其实是小整数',
      cat: 'data',
      week: 1,
      level: 1,
      read: 4,
      aliases: ['char', 'ASCII', '字符', '大小写转换', '单引号', '编码'],
      summary: 'char 存的是字符的编码值：\'A\' 是 65，\'a\' 是 97，\'0\' 是 48。',
      points: [
        '字符常量用单引号：`\'A\'`；字符串用双引号：`"A"`，两者完全不同。',
        '常见 ASCII：`\'0\'`=48，`\'A\'`=65，`\'a\'`=97；大小写相差 32。',
        '`c - \'a\'` 可以把小写字母变成 0~25 的序号；`c - \'0\'` 可以把数字字符变成数值。',
        '大写转小写：`c + (\'a\' - \'A\')` 或 `c + 32`；小写转大写反之。',
        '用 `%c` 输出字符，用 `%d` 输出它对应的编码。'
      ],
      syntax: String.raw`char c = 'a';
printf("%c %d\n", c, c);        // a 97
char upper = c - 'a' + 'A';     // 'A'
int  digit = '7' - '0';         // 7`,
      example: {
        title: '大小写互换',
        code: String.raw`#include <stdio.h>

int main(void) {
    char c;
    scanf("%c", &c);
    if (c >= 'a' && c <= 'z') {
        c = c - 'a' + 'A';
    } else if (c >= 'A' && c <= 'Z') {
        c = c - 'A' + 'a';
    }
    printf("%c\n", c);
    return 0;
}`,
        output: `输入：a
输出：A`,
        note: '先判断范围再转换，避免把数字或标点也“转换”掉。'
      },
      pitfalls: [
        {
          title: '字符常量用了双引号',
          bad: String.raw`char c = "A";`,
          good: String.raw`char c = 'A';`,
          why: '"A" 是字符串（本质是地址），赋给 char 会得到奇怪的值或警告。'
        },
        {
          title: '把数字字符直接当数字用',
          bad: String.raw`char c = '7';
int n = c * 2;        // 110，不是 14`,
          good: String.raw`int n = (c - '0') * 2;  // 14`,
          why: '\'7\' 的编码是 55，不是 7。'
        }
      ],
      tip: '字符是穿着“字母外衣”的整数；脱掉外衣（减 \'0\' 或 \'a\'）就能做数学。',
      related: ['w1-case', 'w1-letter', 'w3-char-type', 'w7-upper-ptr']
    },
    {
      id: 'k-const',
      ch: '第2章',
      title: '常量、const 与 #define：给魔法数字起名字',
      cat: 'data',
      week: 1,
      level: 2,
      read: 3,
      aliases: ['常量', 'const', 'define', '宏', 'PI', '魔法数字'],
      summary: '把 3.14159 这类“魔法数字”命名成 PI，改一处、处处生效，也更容易读懂。',
      points: [
        '`const double PI = 3.14159;` 有类型、有作用域，编译器会检查类型。',
        '`#define PI 3.14159` 是预处理替换：不占变量空间，但没有类型检查。',
        '宏定义行尾不要写分号，否则分号会被一起替换进去。',
        '常量名习惯全大写：`PI`、`MAX_SIZE`、`EPS`。',
        '能用 const 时优先 const；需要条件编译或数组长度宏时再用 #define。'
      ],
      syntax: String.raw`const double PI = 3.1415926;
#define MAX_N 100

double area = PI * r * r;
int a[MAX_N];`,
      example: {
        title: '用常量计算圆面积',
        code: String.raw`#include <stdio.h>

int main(void) {
    const double PI = 3.1415926;
    double r = 2.0;
    printf("%.2f\n", PI * r * r);
    return 0;
}`,
        output: `12.57`,
        note: '如果以后要改成 3.14，只改一行。'
      },
      pitfalls: [
        {
          title: '宏定义末尾多写分号',
          bad: String.raw`#define PI 3.14;`,
          good: String.raw`#define PI 3.14`,
          why: '宏是文本替换，分号会跟着进到表达式里，导致莫名其妙的语法错误。'
        },
        {
          title: '试图修改 const 常量',
          bad: String.raw`const int N = 10;
N = 20;`,
          good: String.raw`int n = 10;
n = 20;`,
          why: 'const 变量只读，修改会被编译器拒绝。'
        }
      ],
      tip: '魔法数字就像没贴标签的调料瓶：现在知道，三天后就不一定了。',
      related: ['w1-circle', 'w3-sector']
    },

    /* ================= 运算符 ================= */
    {
      id: 'k-operator',
      ch: '第2章',
      title: '算术运算：整除与取余的坑',
      cat: 'op',
      week: 1,
      level: 1,
      read: 4,
      aliases: ['算术', '加减乘除', '取余', '整除', '百分号', '运算符', '优先级'],
      summary: '两个整数相除结果仍是整数（向零截断），% 只能用于整数。',
      points: [
        '`+ - * /` 四则运算；`%` 取余数，要求两边都是整数。',
        '`7 / 2` 得 3，不是 3.5；想要小数，至少一边写成浮点数。',
        '`7 % 2` 得 1；负数取余的结果符号由实现决定，初学阶段先避免负数取余。',
        '优先级：`* / %` 高于 `+ -`，不确定就加括号。',
        '`a / b` 中 b 不能为 0；整数除零会直接崩溃。'
      ],
      syntax: String.raw`int a = 7, b = 2;
printf("%d\n", a / b);    // 3
printf("%d\n", a % b);    // 1
printf("%.2f\n", (double)a / b);  // 3.50`,
      example: {
        title: '把秒数拆成时分秒',
        code: String.raw`#include <stdio.h>

int main(void) {
    int total = 3661;
    int h = total / 3600;
    int m = total % 3600 / 60;
    int s = total % 60;
    printf("%d:%02d:%02d\n", h, m, s);
    return 0;
}`,
        output: `1:01:01`,
        note: '%02d 表示宽度 2、左边补 0。'
      },
      pitfalls: [
        {
          title: '用整数除法求平均',
          bad: String.raw`double avg = (a + b) / 2;`,
          good: String.raw`double avg = (a + b) / 2.0;`,
          why: '如果 a+b 是奇数，整数除法会先丢掉 0.5。'
        },
        {
          title: '对小数取余',
          bad: String.raw`double r = 5.5 % 2;`,
          good: String.raw`double r = fmod(5.5, 2.0);  // 需要 <math.h>`,
          why: '% 只接受整数；浮点取余要用 fmod。'
        }
      ],
      tip: '看到 / 先问一句：两边是整数吗？是整数就只能得到整数。',
      related: ['w1-f2c', 'w1-circle', 'w2-calc']
    },
    {
      id: 'k-assign',
      ch: '第2章',
      title: '赋值与复合赋值：= 不是相等',
      cat: 'op',
      week: 2,
      level: 1,
      read: 3,
      aliases: ['赋值', '等于', '复合赋值', '+=', '==', '自右向左'],
      summary: '`=` 把右边的值放进左边；判断相等要用 `==`，这是初学者第一大坑。',
      points: [
        '赋值表达式 `a = b` 的值就是赋值后的 a，所以可以连续赋值 `a = b = 0`。',
        '复合赋值：`a += 3` 等价于 `a = a + 3`，还有 `-= *= /= %=`。',
        '`=` 的结合方向是从右向左；`a = b = c` 先执行 b = c。',
        '`if (a = 5)` 会把 5 赋给 a，然后条件恒为真；正确写法是 `if (a == 5)`。',
        '为了防止手滑，可以把常量写在左边：`if (5 == a)`，写错成 `5 = a` 会直接编译报错。'
      ],
      syntax: String.raw`int a = 10;
a += 5;        // a = 15
a *= 2;        // a = 30
a = a + 1;     // a = 31

if (a == 31) { ... }   // 判断相等`,
      example: {
        title: '复合赋值累积',
        code: String.raw`#include <stdio.h>

int main(void) {
    int sum = 0;
    for (int i = 1; i <= 4; i++) {
        sum += i;      // sum = sum + i
    }
    printf("%d\n", sum);
    return 0;
}`,
        output: `10`,
        note: 'sum += i 是累加最常用的写法。'
      },
      pitfalls: [
        {
          title: 'if 里把 == 写成 =',
          bad: String.raw`if (score = 100) {
    printf("满分");
}`,
          good: String.raw`if (score == 100) {
    printf("满分");
}`,
          why: '赋值表达式的结果是 100（非零），条件永远为真，而且 score 被意外改成了 100。'
        }
      ],
      tip: '判断相等时把常量放左边：`100 == score`，少一个等号编译器立刻提醒你。',
      related: ['w1-base', 'w4-sum', 'w3-output']
    },
    {
      id: 'k-cast',
      ch: '第2章',
      title: '类型转换：先转再算，还是先算再转',
      cat: 'op',
      week: 3,
      level: 2,
      read: 4,
      aliases: ['类型转换', '强制转换', '隐式转换', 'double', 'int', '截断'],
      summary: '类型转换分隐式和显式；转换发生的时机，决定了结果对不对。',
      points: [
        '隐式转换：`int` 遇到 `double` 会自动提升为 double，例如 `1 + 2.5`。',
        '显式转换：`(double)a`、`(int)x`，明确告诉编译器“我知道在做什么”。',
        'double 转 int 会直接截断小数部分：`(int)3.9` 得 3，不是 4。',
        '`(double)(a / b)` 是先整除再转，已经晚了；`(double)a / b` 才是先转再除。',
        '转换可能丢精度或溢出，尤其是大数转小类型。'
      ],
      syntax: String.raw`int a = 7, b = 2;
double x = (double)a / b;   // 3.50
int y = (int)3.99;          // 3
char c = (char)65;          // 'A'`,
      example: {
        title: '转换时机决定结果',
        code: String.raw`#include <stdio.h>

int main(void) {
    int a = 7, b = 2;
    printf("%.2f\n", (double)(a / b));
    printf("%.2f\n", (double)a / b);
    return 0;
}`,
        output: `3.00
3.50`,
        note: '括号的位置，就是结果的差别。'
      },
      pitfalls: [
        {
          title: '在整除之后才转换',
          bad: String.raw`double avg = (double)(sum / n);`,
          good: String.raw`double avg = (double)sum / n;`,
          why: 'sum / n 已经按整数算完了，再转只是给整数结果补上 .00。'
        },
        {
          title: '以为 (int) 会四舍五入',
          bad: String.raw`int x = (int)2.9;   // 2`,
          good: String.raw`int x = (int)floor(2.9 + 0.5);  // 3`,
          why: '强制转换是截断，不是四舍五入；要四舍五入可用 floor(x + 0.5)。'
        }
      ],
      tip: '转换像换单位：先把米换成厘米再计算，别等算完才换。',
      related: ['w2-calc', 'w3-heron', 'w5-array-sum']
    },
    {
      id: 'k-logic',
      ch: '第2章',
      title: '关系与逻辑运算：条件是怎么“算”出来的',
      cat: 'op',
      week: 2,
      level: 2,
      read: 4,
      aliases: ['关系运算', '逻辑运算', '&&', '||', '!', '短路', '真值', '与或非'],
      summary: '关系表达式的结果是 0（假）或 1（真）；&& 和 || 会短路求值。',
      points: [
        '关系运算符：`> >= < <= == !=`，结果是 int 类型的 0 或 1。',
        '逻辑运算符：`&&`（且）、`||`（或）、`!`（非）；C 中 0 为假，非 0 为真。',
        '短路：`a && b` 若 a 为假，b 不再计算；`a || b` 若 a 为真，b 不再计算。',
        '`0 < x < 10` 在 C 里等价于 `(0 < x) < 10`，结果恒为真，必须写 `x > 0 && x < 10`。',
        '利用短路可以安全判空：`if (p != NULL && *p > 0)`。'
      ],
      syntax: String.raw`if (x > 0 && x < 10) { ... }
if (c == 'y' || c == 'Y') { ... }
if (!flag) { ... }

int leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;`,
      example: {
        title: '闰年判断',
        code: String.raw`#include <stdio.h>

int main(void) {
    int y = 2024;
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) {
        printf("是闰年\n");
    } else {
        printf("不是闰年\n");
    }
    return 0;
}`,
        output: `是闰年`,
        note: '括号把“四年一闰、百年不闰、四百年再闰”翻译成了逻辑表达式。'
      },
      pitfalls: [
        {
          title: '数学写法直接搬进 C',
          bad: String.raw`if (0 < x < 10)`,
          good: String.raw`if (x > 0 && x < 10)`,
          why: 'C 会先算 0 < x 得到 0/1，再和 10 比较，条件几乎总是真。'
        },
        {
          title: '把 && 写成 &',
          bad: String.raw`if (a & b)`,
          good: String.raw`if (a && b)`,
          why: '& 是按位与，不会短路，语义也完全不同。'
        }
      ],
      tip: 'A && B 像两道门都要开；A || B 像两把钥匙有一把就行，而且第一把开了就不找第二把。',
      related: ['w2-leap', 'w2-char']
    },
    {
      id: 'k-inc',
      ch: '第2章',
      title: '自增自减：i++ 和 ++i 到底差在哪',
      cat: 'op',
      week: 4,
      level: 2,
      read: 3,
      aliases: ['自增', '自减', 'i++', '++i', '前置', '后置'],
      summary: '单独成句时 i++ 和 ++i 没区别；混在表达式里时，一个先用后加，一个先加后用。',
      points: [
        '`i++`（后置）：表达式的值是 i 的旧值，然后 i 加 1。',
        '`++i`（前置）：先把 i 加 1，表达式的值是新值。',
        '在 `for (i = 0; i < n; i++)` 中，自增单独执行，用哪个都一样，习惯用 i++。',
        '不要在同一个表达式里对同一变量多次自增：`a = i++ + i++` 是未定义行为。',
        '`i--`、`--i` 同理。'
      ],
      syntax: String.raw`int i = 3;
int a = i++;   // a=3, i=4
int b = ++i;   // i=5, b=5

for (int j = 0; j < n; j++) { ... }`,
      example: {
        title: '两种自增的取值顺序',
        code: String.raw`#include <stdio.h>

int main(void) {
    int i = 3;
    printf("%d\n", i++);
    printf("%d\n", i);
    printf("%d\n", ++i);
    printf("%d\n", i);
    return 0;
}`,
        output: `3
4
5
5`,
        note: 'i++ 先把 3 交给 printf，再变成 4；++i 先变成 5，再把 5 交出去。'
      },
      pitfalls: [
        {
          title: '在表达式里混用多次自增',
          bad: String.raw`int a = i++ + ++i;`,
          good: String.raw`int a = i;
i++;
a += i;
i++;`,
          why: '同一表达式多次修改同一变量属于未定义行为，不同编译器结果可能不同。'
        },
        {
          title: '以为 for 循环里 ++i 更快很多',
          bad: String.raw`// 纠结 i++ 和 ++i 的性能`,
          good: String.raw`// 对 int 来说几乎没差别，选一个团队统一的写法即可`,
          why: '现代编译器会优化；可读性比这点差异重要。'
        }
      ],
      tip: '后置是“先交货再补货”，前置是“先补货再交货”。',
      related: ['w4-az', 'w4-sum']
    },

    /* ================= 输入输出 ================= */
    {
      id: 'k-scanf',
      ch: '第2章',
      title: 'scanf 输入：变量前为什么要有 &',
      cat: 'io',
      week: 1,
      level: 1,
      read: 5,
      aliases: ['scanf', '输入', '取地址', '&', '格式符', '返回值', '缓冲区'],
      summary: 'scanf 按格式串把键盘输入转换成指定类型，并写进变量的地址，所以变量前要加 &。',
      points: [
        '`scanf("%d", &n)` 中的 `&` 是取地址：告诉 scanf 把读到的值放到哪里。',
        '格式符要和类型匹配：`%d` int、`%f` float、`%lf` double、`%c` char、`%s` 字符串。',
        '`&` 不是每个参数都要：数组名本身已经是地址，如 `scanf("%s", name)`。',
        'scanf 返回成功读到的项数；读失败（比如输入字母）会返回 0，可以检查。',
        '格式串里的空格会跳过空白字符；`%c` 不跳过，容易读到上一次留下的回车。'
      ],
      syntax: String.raw`int n;
double x;
char c;

scanf("%d", &n);
scanf("%lf", &x);
scanf(" %c", &c);   // 前面的空格跳过空白和回车`,
      example: {
        title: '读两个整数并求和',
        code: String.raw`#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d%d", &a, &b) != 2) {
        printf("输入有误\n");
        return 1;
    }
    printf("%d\n", a + b);
    return 0;
}`,
        output: `输入：3 5
输出：8`,
        note: '检查返回值，能让程序在输入非法时给出提示，而不是输出垃圾值。'
      },
      pitfalls: [
        {
          title: '忘记写 &',
          bad: String.raw`int n;
scanf("%d", n);`,
          good: String.raw`int n;
scanf("%d", &n);`,
          why: 'n 是值不是地址，scanf 会把它当成地址去写，程序可能直接崩溃。'
        },
        {
          title: 'double 用了 %f',
          bad: String.raw`double x;
scanf("%f", &x);`,
          good: String.raw`double x;
scanf("%lf", &x);`,
          why: 'scanf 必须严格区分 float 和 double；printf 里 %f 和 %lf 都可以。'
        },
        {
          title: '先读数字再读字符',
          bad: String.raw`scanf("%d", &n);
scanf("%c", &c);   // 可能读到回车`,
          good: String.raw`scanf("%d", &n);
scanf(" %c", &c);   // 空格跳过残留的换行`,
          why: '输入数字后按的回车还留在缓冲区里，%c 会把它当成字符读走。'
        }
      ],
      tip: 'scanf 是“送货员”：你必须给地址，他才知道把包裹放哪。',
      related: ['w1-base', 'w1-f2c', 'w1-scanf']
    },
    {
      id: 'k-char-io',
      ch: '第2章',
      title: 'getchar / putchar 与输入缓冲区',
      cat: 'io',
      week: 2,
      level: 2,
      read: 4,
      aliases: ['getchar', 'putchar', '缓冲区', '回车', 'fflush', '字符输入'],
      summary: '输入先进入缓冲区，getchar 一次取一个字符；上一次没读完的回车会留给下一次。',
      points: [
        '`getchar()` 从缓冲区读一个字符，返回 int（为了能表示 EOF）。',
        '`putchar(c)` 输出一个字符，等价于 `printf("%c", c)`。',
        '终端输入通常是行缓冲：按回车后，整行才交给程序。',
        '混用 scanf 和 getchar 时，注意 scanf 留下的换行符。',
        '`fflush(stdin)` 不是标准 C，行为因编译器而异，不要依赖它。'
      ],
      syntax: String.raw`int c;
while ((c = getchar()) != EOF) {
    putchar(c);
}

// 清掉当前行剩余的字符
while ((c = getchar()) != '\n' && c != EOF) { }`,
      example: {
        title: '读一个字符并判断 Y/N',
        code: String.raw`#include <stdio.h>

int main(void) {
    char c;
    c = getchar();
    if (c == 'Y' || c == 'y') {
        printf("Yes\n");
    } else if (c == 'N' || c == 'n') {
        printf("No\n");
    } else {
        printf("Input Error!\n");
    }
    return 0;
}`,
        output: `输入：y
输出：Yes`,
        note: '和 scanf("%c") 相比，getchar 更直接，但同样要小心回车。'
      },
      pitfalls: [
        {
          title: '用 fflush(stdin) 清输入',
          bad: String.raw`fflush(stdin);`,
          good: String.raw`int c;
while ((c = getchar()) != '\n' && c != EOF) { }`,
          why: '标准只允许 fflush 用于输出流；对 stdin 使用是未定义行为，Windows 和 Linux 表现不同。'
        },
        {
          title: '把 getchar 的返回值塞进 char',
          bad: String.raw`char c = getchar();`,
          good: String.raw`int c = getchar();`,
          why: 'getchar 需要返回 EOF（通常是 -1）；char 可能存不下，导致 EOF 判断失效。'
        }
      ],
      tip: '输入缓冲区像传送带：scanf 只取走自己要的，剩下的（包括回车）还在上面。',
      related: ['w2-yn', 'w5-count', 'w7-word-count']
    },

    /* ================= 分支 ================= */
    {
      id: 'k-if',
      ch: '第3章',
      title: 'if / else：让程序走不同的路',
      cat: 'branch',
      week: 2,
      level: 1,
      read: 4,
      aliases: ['if', 'else', '条件', '分支', 'else if', '嵌套', '悬空else'],
      summary: 'if 判断条件真假，真就执行花括号里的语句，假就跳过或走 else。',
      points: [
        '`if (条件) { ... } else { ... }`；条件为 0 是假，非 0 是真。',
        '多情况用 `else if` 链，从上到下依次判断，命中一个就跳出整条链。',
        '即使只有一条语句，也建议写花括号，避免以后加语句时出错。',
        'else 与最近的、尚未配对的 if 结合，缩进不代表配对关系。',
        '判断范围要写成 `x >= 0 && x <= 100`，不能写 `0 <= x <= 100`。'
      ],
      syntax: String.raw`if (score >= 90) {
    printf("优秀\n");
} else if (score >= 60) {
    printf("及格\n");
} else {
    printf("不及格\n");
}`,
      example: {
        title: '成绩等级',
        code: String.raw`#include <stdio.h>

int main(void) {
    int score;
    scanf("%d", &score);
    if (score < 0 || score > 100) {
        printf("错误成绩\n");
    } else if (score >= 90) {
        printf("优秀\n");
    } else if (score >= 60) {
        printf("及格\n");
    } else {
        printf("不及格\n");
    }
    return 0;
}`,
        output: `输入：75
输出：及格`,
        note: '先处理非法值，再处理正常区间，逻辑最清楚。'
      },
      pitfalls: [
        {
          title: 'if 后面多写了一个分号',
          bad: String.raw`if (x > 0);
    printf("正数");`,
          good: String.raw`if (x > 0)
    printf("正数");`,
          why: '分号让 if 的语句体变成空语句，后面的 printf 无论如何都会执行。'
        },
        {
          title: '悬空 else',
          bad: String.raw`if (a > 0)
    if (b > 0)
        printf("ok");
else
    printf("no");`,
          good: String.raw`if (a > 0) {
    if (b > 0) {
        printf("ok");
    }
} else {
    printf("no");
}`,
          why: 'else 会和最近的内层 if 配对，不是和外层。花括号能消除歧义。'
        },
        {
          title: '范围判断写成数学式',
          bad: String.raw`if (0 <= score <= 100)`,
          good: String.raw`if (score >= 0 && score <= 100)`,
          why: 'C 会先算 0 <= score 得到 0/1，再和 100 比较，条件几乎恒真。'
        }
      ],
      tip: 'if 像岔路口的路牌：只选一条路走，走完就汇合。',
      related: ['w2-grade', 'w2-leap', 'w3-age', 'w1-scanf', 'w3-triangle', 'w3-char-type', 'w3-taxi']
    },
    {
      id: 'k-switch',
      ch: '第3章',
      title: 'switch / case：按值分流的开关',
      cat: 'branch',
      week: 2,
      level: 2,
      read: 4,
      aliases: ['switch', 'case', 'break', 'default', '穿透', '菜单', '成绩等级'],
      summary: 'switch 根据整数或字符表达式的值，跳到对应的 case；break 决定是否继续往下穿透。',
      points: [
        'switch 的表达式必须是整数类型（int、char、枚举），不能是浮点或字符串。',
        'case 后面必须是常量，不能写变量或范围。',
        '没有 break 会“穿透”到下一个 case，可以利用它合并多个分支。',
        'default 处理所有未列出的值，位置灵活但通常放最后。',
        '菜单程序常用 `while (1) { 打印菜单; switch (choice) { ... case 0: return; } }`。'
      ],
      syntax: String.raw`switch (choice) {
    case 1:
        printf("矩形\n");
        break;
    case 2:
        printf("梯形\n");
        break;
    default:
        printf("输入有误\n");
}`,
      example: {
        title: '用 switch 判成绩等级',
        code: String.raw`#include <stdio.h>

int main(void) {
    int score;
    scanf("%d", &score);
    switch (score / 10) {
        case 10:
        case 9:
            printf("优秀\n");
            break;
        case 8:
            printf("良好\n");
            break;
        case 7:
            printf("中等\n");
            break;
        case 6:
            printf("及格\n");
            break;
        default:
            printf("不及格\n");
    }
    return 0;
}`,
        output: `输入：85
输出：良好`,
        note: 'case 10 和 case 9 共用一个分支，就是利用穿透。'
      },
      pitfalls: [
        {
          title: '忘记 break',
          bad: String.raw`case 1:
    printf("A");
case 2:
    printf("B");`,
          good: String.raw`case 1:
    printf("A");
    break;
case 2:
    printf("B");
    break;`,
          why: '没有 break 会继续执行下一个 case，输出 "AB"。'
        },
        {
          title: 'switch 里用浮点数或字符串',
          bad: String.raw`switch (score) { case 90.5: ... }`,
          good: String.raw`if (score >= 90 && score < 95) { ... }`,
          why: 'C 的 switch 只支持整数类型；范围和小数判断用 if。'
        }
      ],
      tip: 'switch 像电梯：case 是楼层按钮，break 是“到了就下”；不按 break 就一路坐到底。',
      related: ['w2-yn', 'w2-grade', 'w2-calc', 'w2-switch']
    },
    {
      id: 'k-ternary',
      ch: '第3章',
      title: '条件运算符 ?:：一行写完 if-else',
      cat: 'branch',
      week: 3,
      level: 2,
      read: 3,
      aliases: ['三目', '条件运算符', '?:', '三元', 'max', '嵌套'],
      summary: '`条件 ? 成立时的值 : 不成立时的值`，适合简单的二选一。',
      points: [
        '条件为真取冒号前的值，为假取冒号后的值，整个表达式有类型和值。',
        '适合赋值：`max = a > b ? a : b;`。',
        '可以嵌套，但超过两层就该改用 if-else，可读性更重要。',
        '优先级较低，混在复杂表达式里要加括号。',
        '两个分支的类型会互相转换，例如 int 和 double 混合时结果会是 double。'
      ],
      syntax: String.raw`int max = a > b ? a : b;
int abs = x < 0 ? -x : x;
double fee = isMember ? price * 0.8 : price;`,
      example: {
        title: '三个数找最大值',
        code: String.raw`#include <stdio.h>

int main(void) {
    int a = 3, b = 9, c = 5;
    int max = a > b ? (a > c ? a : c) : (b > c ? b : c);
    printf("%d\n", max);
    return 0;
}`,
        output: `9`,
        note: '嵌套的三目要加括号，否则很难读。'
      },
      pitfalls: [
        {
          title: '用三目执行带副作用的复杂逻辑',
          bad: String.raw`flag ? (a++, b++) : (a--, b--);`,
          good: String.raw`if (flag) {
    a++; b++;
} else {
    a--; b--;
}`,
          why: '三目适合“取值”，不适合堆语句；复杂逻辑用 if 更清楚。'
        },
        {
          title: '忘记加括号导致优先级错误',
          bad: String.raw`int x = a > b ? a : b + 1;`,
          good: String.raw`int x = (a > b ? a : b) + 1;`,
          why: '条件运算符优先级低于 +，不加括号时含义可能和你想的不一样。'
        }
      ],
      tip: '三目是“二选一取值器”，不是“万能 if”。',
      related: ['w2-sort3', 'w3-output']
    },

    /* ================= 循环 ================= */
    {
      id: 'k-for',
      ch: '第3章',
      title: 'for 循环：把重复交给机器',
      cat: 'loop',
      week: 4,
      level: 1,
      read: 4,
      aliases: ['for', '循环', '累加', '循环变量', 'i++', '次数'],
      summary: 'for(初始化; 条件; 更新) 适合“次数已知”的循环，执行顺序是初始化 → 判断 → 循环体 → 更新。',
      points: [
        '初始化只执行一次；条件每轮开始前判断；循环体执行完再执行更新。',
        '循环变量通常从 0 或 1 开始，注意边界是 `< n` 还是 `<= n`。',
        '累加模式：`sum = 0; for (i = 1; i <= n; i++) sum += i;`。',
        '循环变量尽量在 for 里声明：`for (int i = 0; ...)`，作用域更干净。',
        '循环次数 = 满足条件的 i 的个数；不确定时用小数例子手算一遍。'
      ],
      syntax: String.raw`for (int i = 1; i <= n; i++) {
    sum += i;
}

for (int i = 0; i < n; i++) {
    printf("%d ", a[i]);
}`,
      example: {
        title: '1 到 n 求和',
        code: String.raw`#include <stdio.h>

int main(void) {
    int n, sum = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    printf("1+...+%d=%d\n", n, sum);
    return 0;
}`,
        output: `输入：5
输出：1+...+5=15`,
        note: 'sum 必须初始化为 0，否则会从随机值开始累加。'
      },
      pitfalls: [
        {
          title: 'for 后面多写分号',
          bad: String.raw`for (int i = 0; i < n; i++);
    printf("%d", i);`,
          good: String.raw`for (int i = 0; i < n; i++)
    printf("%d", i);`,
          why: '分号让循环体变成空语句，循环空转 n 次后只执行一次 printf。'
        },
        {
          title: '边界差一（off-by-one）',
          bad: String.raw`for (int i = 0; i <= n; i++)  // 多跑一次`,
          good: String.raw`for (int i = 0; i < n; i++)   // 正好 n 次`,
          why: '从 0 开始、要 n 个数，条件应是 i < n；从 1 开始、要 n 个数，条件才是 i <= n。'
        }
      ],
      tip: 'for 的三段像跑步：起点（初始化）、还要不要跑（条件）、跑完一步（更新）。',
      related: ['w4-az', 'w4-sum', 'w4-multiples']
    },
    {
      id: 'k-while',
      ch: '第3章',
      title: 'while 与 do-while：不知道次数时怎么循环',
      cat: 'loop',
      week: 4,
      level: 2,
      read: 4,
      aliases: ['while', 'do while', '哨兵', '直到', '死循环', '先判断', '后判断'],
      summary: 'while 先判断再执行；do-while 先执行一次再判断，至少执行一次。',
      points: [
        '`while (条件) { ... }`：条件为真就继续，适合“读到 -1 为止”这类循环。',
        '`do { ... } while (条件);` 末尾必须有分号，适合“至少做一次”的场景。',
        '哨兵循环：先读一个数，循环里处理，再读下一个，直到遇到结束标记。',
        '循环体内必须有让条件最终变假的语句，否则会死循环。',
        '`while (1) { ... }` 是常见的无限循环，用 break 或 return 退出。'
      ],
      syntax: String.raw`int x;
scanf("%d", &x);
while (x != -1) {
    sum += x;
    scanf("%d", &x);
}

do {
    scanf("%d", &x);
} while (x < 0);`,
      example: {
        title: '读到 -1 为止，统计个数与和',
        code: String.raw`#include <stdio.h>

int main(void) {
    int x, count = 0, sum = 0;
    scanf("%d", &x);
    while (x != -1) {
        count++;
        sum += x;
        scanf("%d", &x);
    }
    printf("count=%d sum=%d\n", count, sum);
    return 0;
}`,
        output: `输入：3 5 2 -1
输出：count=3 sum=10`,
        note: '循环前先读一次，循环末尾再读一次，这是哨兵循环的标准结构。'
      },
      pitfalls: [
        {
          title: '忘记更新循环变量',
          bad: String.raw`int i = 0;
while (i < 10) {
    printf("%d", i);
}`,
          good: String.raw`int i = 0;
while (i < 10) {
    printf("%d", i);
    i++;
}`,
          why: 'i 永远不变，条件永远为真，程序卡死。'
        },
        {
          title: 'do-while 末尾漏分号',
          bad: String.raw`do {
    ...
} while (x > 0)`,
          good: String.raw`do {
    ...
} while (x > 0);`,
          why: 'do-while 的 while(...) 是一条语句的结尾，必须有分号。'
        }
      ],
      tip: 'while 是“先看再进”，do-while 是“先进再看”；拿不准时先用 while 把逻辑写清楚。',
      related: ['w4-stats']
    },
    {
      id: 'k-break',
      ch: '第3章',
      title: 'break 与 continue：跳出与跳过',
      cat: 'loop',
      week: 4,
      level: 2,
      read: 4,
      aliases: ['break', 'continue', '跳出', '跳过', '嵌套循环', '标志变量'],
      summary: 'break 结束当前这一层循环（或 switch）；continue 跳过本次剩余语句，直接进入下一轮。',
      points: [
        'break 只能跳出最近的一层循环或 switch，不会一次跳出所有层。',
        'continue 在 for 中会先执行更新表达式，再判断条件；在 while 中容易跳过更新，导致死循环。',
        '想一次退出多层循环，可以用标志变量，或把循环封装成函数后 return。',
        '在 switch 里 break 是结束分支；在循环里 break 是结束循环，别混淆。',
        '找到答案就 break，是“提前结束”的常见优化。'
      ],
      syntax: String.raw`for (int i = 2; i <= n; i++) {
    if (n % i == 0) {
        is_prime = 0;
        break;          // 找到一个因子就够了
    }
}

for (int i = 0; i < 10; i++) {
    if (i % 2 == 0) continue;  // 跳过偶数
    printf("%d ", i);
}`,
      example: {
        title: '判断素数',
        code: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int is_prime = (n >= 2);
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            is_prime = 0;
            break;
        }
    }
    printf(is_prime ? "是素数\n" : "不是素数\n");
    return 0;
}`,
        output: `输入：97
输出：是素数`,
        note: '只试到 sqrt(n) 就够了，break 让程序不用白跑后面的数。'
      },
      pitfalls: [
        {
          title: '以为 break 能跳出两层循环',
          bad: String.raw`for (...) {
    for (...) {
        if (...) break;   // 只跳出内层
    }
    // 外层还在继续
}`,
          good: String.raw`int found = 0;
for (...) {
    for (...) {
        if (...) { found = 1; break; }
    }
    if (found) break;
}`,
          why: 'break 只作用于最近一层；外层需要用标志变量或 return。'
        },
        {
          title: '在 while 里 continue 忘了更新',
          bad: String.raw`int i = 0;
while (i < 10) {
    if (i == 5) continue;
    i++;
}`,
          good: String.raw`for (int i = 0; i < 10; i++) {
    if (i == 5) continue;
    ...
}`,
          why: 'i 卡在 5，continue 后又回到 while 判断，死循环。'
        }
      ],
      tip: 'break 是“这局不玩了”，continue 是“这轮跳过，下一轮继续”。',
      related: ['w4-prime', 'w4-break']
    },
    {
      id: 'k-loop-pattern',
      ch: '第3章',
      title: '循环四大套路：累加、计数、最值、穷举',
      cat: 'loop',
      week: 4,
      level: 3,
      read: 5,
      aliases: ['循环套路', '累加', '计数', '最值', '穷举', '统计', '模式'],
      summary: '绝大多数循环题都能归到四类：累加求和、计数、找最值、穷举筛选。',
      points: [
        '累加：`sum = 0;` 再在循环里 `sum += x;`。初始值必须是 0。',
        '计数：`count = 0;` 满足条件就 `count++`，注意统计的是“个数”还是“轮数”。',
        '最值：先把第一个元素设为 max/min，再逐个比较；不要习惯性设成 0（全负数会错）。',
        '穷举：在范围内逐个试，用标志变量记录是否找到；注意边界和提前结束。',
        '输入型循环要明确三件事：初始值、终止条件、每轮如何更新。'
      ],
      syntax: String.raw`// 累加
int sum = 0;
for (int i = 1; i <= n; i++) sum += i;

// 最值
int max = a[0];
for (int i = 1; i < n; i++)
    if (a[i] > max) max = a[i];

// 计数
int count = 0;
if (x % 3 == 0) count++;`,
      example: {
        title: '一组数的统计',
        code: String.raw`#include <stdio.h>

int main(void) {
    int x, count = 0, sum = 0, max = 0;
    scanf("%d", &x);
    while (x != -1) {
        if (count == 0 || x > max) max = x;
        count++;
        sum += x;
        scanf("%d", &x);
    }
    if (count > 0)
        printf("count=%d sum=%d max=%d\n", count, sum, max);
    return 0;
}`,
        output: `输入：3 9 2 -1
输出：count=3 sum=14 max=9`,
        note: '第一项特殊处理，避免把 max 初始成 0 导致全负数时出错。'
      },
      pitfalls: [
        {
          title: '累加变量没初始化',
          bad: String.raw`int sum;
for (...) sum += i;`,
          good: String.raw`int sum = 0;
for (...) sum += i;`,
          why: 'sum 的初值是随机数，结果完全不可预测。'
        },
        {
          title: '最大值初始化为 0',
          bad: String.raw`int max = 0;
for (...) if (a[i] > max) max = a[i];`,
          good: String.raw`int max = a[0];
for (int i = 1; i < n; i++) ...`,
          why: '如果所有数都是负数，max 会错误地停留在 0。'
        }
      ],
      tip: '写循环前先回答：我在累积什么？数什么？比什么？试什么？答案就是初始值和更新方式。',
      related: ['w4-stats', 'w4-prime', 'w4-narcissus', 'w4-gcd', 'w7-word-count', 'w8-file-even']
    },
    {
      id: 'k-nested',
      ch: '第3章',
      title: '嵌套循环与图形打印：外层行，内层列',
      cat: 'loop',
      week: 4,
      level: 3,
      read: 5,
      aliases: ['嵌套循环', '双重循环', '九九乘法表', '图形', '金字塔', '行列'],
      summary: '外层循环控制“第几行”，内层循环控制“这一行打印什么”，换行放在外层。',
      points: [
        '打印图形先数关系：第 i 行有多少个空格、多少个星号，用 i 表示出来。',
        '九九乘法表：外层 i 控制行（1~9），内层 j 控制列（1~i）。',
        '内层循环的边界常常依赖外层变量，例如 `j <= i` 形成三角形。',
        '换行 `printf("\\n")` 必须在外层循环里、内层循环结束后。',
        '嵌套层数越多越容易糊涂，先把一行打印对，再套外层。'
      ],
      syntax: String.raw`for (int i = 1; i <= n; i++) {      // 行
    for (int j = 1; j <= i; j++) {  // 列
        printf("*");
    }
    printf("\n");                    // 一行结束
}`,
      example: {
        title: '打印 n 行金字塔',
        code: String.raw`#include <stdio.h>

int main(void) {
    int n = 4;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n - i; j++) printf(" ");
        for (int j = 1; j <= 2 * i - 1; j++) printf("*");
        printf("\n");
    }
    return 0;
}`,
        output: `   *
  ***
 *****
*******`,
        note: '第 i 行：n-i 个空格，2i-1 个星号。'
      },
      pitfalls: [
        {
          title: '换行写在内层循环里',
          bad: String.raw`for (int j = 1; j <= i; j++) {
    printf("*\n");
}`,
          good: String.raw`for (int j = 1; j <= i; j++) printf("*");
printf("\n");`,
          why: '内层负责一行中的列，换行应在一行打印完之后。'
        },
        {
          title: '内外层用了同一个循环变量',
          bad: String.raw`for (int i = 0; i < n; i++)
    for (int i = 0; i < m; i++) ...`,
          good: String.raw`for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++) ...`,
          why: '内层复用了 i，会把外层的进度覆盖掉，循环次数完全错乱。'
        }
      ],
      tip: '把嵌套循环想成日历：外层是月份，内层是这个月的每一天。',
      related: ['w4-9x9', 'w4-pattern']
    },

    /* ================= 数组 ================= */
    {
      id: 'k-array',
      ch: '第5章',
      title: '一维数组：一排带编号的盒子',
      cat: 'array',
      week: 5,
      level: 2,
      read: 5,
      aliases: ['数组', '下标', '越界', '一维数组', '初始化', 'sizeof'],
      summary: '数组是一组同类型变量的集合，下标从 0 开始，长度固定。',
      points: [
        '定义：`int a[5];` 表示 5 个 int，下标是 0、1、2、3、4。',
        '初始化：`int a[5] = {1, 2, 3};` 其余元素自动为 0；`int a[] = {1,2,3};` 长度自动为 3。',
        'C 不会检查下标越界，`a[5]` 可能读写到别的内存，属于未定义行为。',
        '遍历用 `for (int i = 0; i < n; i++)`，注意是 `< n` 不是 `<= n`。',
        '`sizeof(a) / sizeof(a[0])` 可以得到数组长度，但只在数组本体所在作用域有效。'
      ],
      syntax: String.raw`int a[5] = {1, 2, 3, 4, 5};
int n = sizeof(a) / sizeof(a[0]);   // 5

for (int i = 0; i < n; i++) {
    printf("%d ", a[i]);
}`,
      example: {
        title: '读入 n 个数并输出',
        code: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &a[i]);
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\n");
    return 0;
}`,
        output: `输入：3
1 2 3
输出：1 2 3`,
        note: 'n 不超过 100 是使用固定长度数组的前提。'
      },
      pitfalls: [
        {
          title: '下标从 1 开始用',
          bad: String.raw`int a[3];
a[1] = 10; a[2] = 20; a[3] = 30;  // a[3] 越界`,
          good: String.raw`int a[3];
a[0] = 10; a[1] = 20; a[2] = 30;`,
          why: '长度为 3 的数组只有 a[0]~a[2]，a[3] 已经越界。'
        },
        {
          title: '用变量定义数组长度',
          bad: String.raw`int n;
scanf("%d", &n);
int a[n];          // C99 变长数组，部分环境不支持`,
          good: String.raw`int a[100];        // 题目给定上限时更稳妥
scanf("%d", &n);`,
          why: 'VLA 在 C99 才支持，且栈空间有限；初学阶段用固定上限更安全。'
        }
      ],
      tip: '数组下标是“偏移量”：a[0] 是第一个，a[i] 是从开头数 i 步。',
      related: ['w5-array-sum', 'w5-reverse']
    },
    {
      id: 'k-array-algo',
      ch: '第5章',
      title: '数组四件套：求和、最值、逆序、查找',
      cat: 'array',
      week: 5,
      level: 2,
      read: 5,
      aliases: ['数组算法', '求和', '平均值', '最大值', '最小值', '逆序', '查找', '下标'],
      summary: '数组题大多从四个基本动作组合而来：遍历求和、找最值、首尾交换逆序、线性查找。',
      points: [
        '求和：`sum = 0;` 遍历累加；平均值记得转 double。',
        '最值：记录值和下标，初始化为第一个元素；更新时同步更新下标。',
        '逆序：`i` 从 0、`j` 从 n-1 向中间靠拢，交换 `a[i]` 和 `a[j]`。',
        '查找：遍历比较，找到就记录下标并 break；找不到返回 -1。',
        '所有算法都建立在不越界的前提下，循环边界要反复确认。'
      ],
      syntax: String.raw`int sum = 0, max = a[0], maxIdx = 0;
for (int i = 0; i < n; i++) {
    sum += a[i];
    if (a[i] > max) { max = a[i]; maxIdx = i; }
}

for (int i = 0, j = n - 1; i < j; i++, j--) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
      example: {
        title: '最大值与下标',
        code: String.raw`#include <stdio.h>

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
        output: `输入：4
8 3 9 1
输出：max=9 index=2`,
        note: '下标从 0 开始，所以第 3 个数的下标是 2。'
      },
      pitfalls: [
        {
          title: '求平均值时整数除法',
          bad: String.raw`double avg = sum / n;`,
          good: String.raw`double avg = (double)sum / n;`,
          why: 'sum 和 n 都是 int，先整除再赋值，小数已经丢了。'
        },
        {
          title: '逆序循环条件写错',
          bad: String.raw`for (int i = 0, j = n - 1; i < n; i++, j--)`,
          good: String.raw`for (int i = 0, j = n - 1; i < j; i++, j--)`,
          why: 'i < n 会让交换进行两遍，等于又换回去了。'
        }
      ],
      tip: '数组算法先画格子：写下下标 0~n-1，再标出 i、j 往哪走。',
      related: ['w5-array-sum', 'w5-max', 'w5-reverse', 'w7-sum-ptr', 'w8-struct-max']
    },
    {
      id: 'k-sort',
      ch: '第5章',
      title: '冒泡排序与选择排序：把顺序排出来',
      cat: 'array',
      week: 5,
      level: 3,
      read: 5,
      aliases: ['排序', '冒泡排序', '选择排序', '交换', '升序', '降序', 'bubble'],
      summary: '冒泡排序反复比较相邻元素，大的往后冒；n 个数最多需要 n-1 轮。',
      points: [
        '冒泡：外层控制轮数，内层比较相邻的 `a[j]` 和 `a[j+1]`，逆序就交换。',
        '每轮结束，未排序部分的最大值会落到末尾，所以内层边界可以逐渐缩小。',
        '选择排序：每轮找到最小值的下标，再和本轮开头交换，交换次数更少。',
        '时间复杂度都是 O(n²)，数据量小的时候够用；理解原理比背代码重要。',
        '排序方向由比较符决定：`>` 升序，`<` 降序。'
      ],
      syntax: String.raw`for (int i = 0; i < n - 1; i++) {
    for (int j = 0; j < n - 1 - i; j++) {
        if (a[j] > a[j + 1]) {
            int t = a[j];
            a[j] = a[j + 1];
            a[j + 1] = t;
        }
    }
}`,
      example: {
        title: '冒泡排序升序',
        code: String.raw`#include <stdio.h>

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
        output: `输入：5
5 2 9 1 5
输出：1 2 5 5 9`,
        note: '内层边界 n-1-i，因为末尾 i 个元素已经排好。'
      },
      pitfalls: [
        {
          title: '内层循环越界',
          bad: String.raw`for (int j = 0; j < n; j++)
    if (a[j] > a[j + 1]) ...`,
          good: String.raw`for (int j = 0; j < n - 1; j++)
    if (a[j] > a[j + 1]) ...`,
          why: 'j = n-1 时 a[j+1] 是 a[n]，越界访问。'
        },
        {
          title: '交换时丢值',
          bad: String.raw`a[j] = a[j + 1];
a[j + 1] = a[j];`,
          good: String.raw`int t = a[j];
a[j] = a[j + 1];
a[j + 1] = t;`,
          why: '第一次赋值已经把 a[j] 覆盖了，必须先用临时变量保存。'
        }
      ],
      tip: '冒泡像水里的气泡：每一轮把最大的“气泡”推到最上面（末尾）。',
      related: ['w5-bubble', 'w8-student']
    },
    {
      id: 'k-2d',
      ch: '第5章',
      title: '二维数组与矩阵：行和列都从 0 开始',
      cat: 'array',
      week: 5,
      level: 3,
      read: 4,
      aliases: ['二维数组', '矩阵', '行列', '转置', '对角线', 'a[i][j]'],
      summary: '二维数组可以看成一排“行”，`a[i][j]` 表示第 i 行第 j 列，两个下标都从 0 开始。',
      points: [
        '定义：`int a[3][4];` 表示 3 行 4 列，共 12 个 int。',
        '初始化：`int a[2][3] = {{1,2,3}, {4,5,6}};`。',
        '遍历需要两层循环：外层 i 枚举行，内层 j 枚举列。',
        '矩阵转置：`b[j][i] = a[i][j]`，行列互换。',
        '主对角线元素满足 `i == j`，副对角线满足 `i + j == n - 1`。'
      ],
      syntax: String.raw`int a[3][3];
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
        scanf("%d", &a[i][j]);

b[j][i] = a[i][j];   // 转置`,
      example: {
        title: '3×3 矩阵转置',
        code: String.raw`#include <stdio.h>

int main(void) {
    int a[3][3], b[3][3];
    for (int i = 0; i < 3; i++)
        for (int j = 0; j < 3; j++)
            scanf("%d", &a[i][j]);

    for (int i = 0; i < 3; i++)
        for (int j = 0; j < 3; j++)
            b[j][i] = a[i][j];

    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++)
            printf("%d ", b[i][j]);
        printf("\n");
    }
    return 0;
}`,
        output: `输入：
1 2 3
4 5 6
7 8 9
输出：
1 4 7
2 5 8
3 6 9`,
        note: '转置后第 i 行就是原来的第 i 列。'
      },
      pitfalls: [
        {
          title: '行列写反',
          bad: String.raw`printf("%d ", a[j][i]);  // 想输出第 i 行却写了 [j][i]`,
          good: String.raw`printf("%d ", a[i][j]);`,
          why: '第一个下标是行，第二个是列；输出时外层 i 对应行。'
        },
        {
          title: '内层循环忘换行',
          bad: String.raw`for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
        printf("%d ", a[i][j]);`,
          good: String.raw`for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) printf("%d ", a[i][j]);
    printf("\n");
}`,
          why: '不换行会输出成一长串，看不出矩阵形状。'
        }
      ],
      tip: '二维数组像表格：i 是行号，j 是列号，先定位行再定位列。',
      related: ['w5-matrix']
    },

    /* ================= 函数 ================= */
    {
      id: 'k-function',
      ch: '第4章',
      title: '函数：把一段逻辑打包复用',
      cat: 'func',
      week: 6,
      level: 2,
      read: 5,
      aliases: ['函数', '定义', '调用', '参数', '返回值', '声明', 'void', '原型'],
      summary: '函数有名字、参数和返回值，把复杂问题拆成几个小函数，代码立刻清楚。',
      points: [
        '定义格式：`返回类型 函数名(参数列表) { 函数体 }`。',
        '调用时把实参传给形参；函数执行到 return 就结束，并把值交回调用处。',
        '没有返回值写 `void`；有返回值时所有路径都要 return 一个同类型的值。',
        '函数要先声明/定义再使用；多个文件时把声明放进头文件。',
        '一个函数只做一件事，名字用动词或“is/has”开头：`isPrime`、`calcAverage`。'
      ],
      syntax: String.raw`int add(int a, int b) {
    return a + b;
}

int main(void) {
    int sum = add(3, 5);
    printf("%d\n", sum);
    return 0;
}`,
      example: {
        title: '用函数判断素数',
        code: String.raw`#include <stdio.h>

int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}

int main(void) {
    printf("%d %d\n", isPrime(97), isPrime(100));
    return 0;
}`,
        output: `1 0`,
        note: '函数名 isPrime 直接表达“是不是素数”，main 里读起来像英语。'
      },
      pitfalls: [
        {
          title: '函数定义在调用之后却没有声明',
          bad: String.raw`int main(void) { foo(); }
void foo(void) { }`,
          good: String.raw`void foo(void);
int main(void) { foo(); }
void foo(void) { }`,
          why: 'C 编译器从上往下读，调用时还没见过 foo 就会报隐式声明。'
        },
        {
          title: '返回类型和 return 的值不一致',
          bad: String.raw`int f(void) { return 3.14; }`,
          good: String.raw`double f(void) { return 3.14; }`,
          why: '返回值会被截断成 int，调用者拿到的是 3。'
        }
      ],
      tip: '函数像厨房里的料理机：放原料（参数），按开关（调用），取成品（返回值）。',
      related: ['w6-prime-func', 'w6-fact', 'w6-swap-func']
    },
    {
      id: 'k-scope',
      ch: '第4章',
      title: '作用域与值传递：函数为什么改不了外面的变量',
      cat: 'func',
      week: 6,
      level: 3,
      read: 5,
      aliases: ['作用域', '局部变量', '全局变量', '值传递', '形参', '实参', 'swap', '地址传递'],
      summary: 'C 的函数参数是值传递：传进去的是副本，改形参不影响实参；要修改实参就传地址。',
      points: [
        '局部变量只在所在代码块 `{ }` 内有效，函数结束就销毁。',
        '全局变量在所有函数外定义，整个文件可见；初学阶段少用，容易产生隐蔽依赖。',
        '值传递：`swap(a, b)` 只交换了副本，main 里的 a、b 不变。',
        '地址传递：`swap(&a, &b)` 把地址传进去，函数通过 `*` 修改原变量。',
        '不要返回局部变量的地址，函数结束后那块内存就失效了。'
      ],
      syntax: String.raw`void swapWrong(int a, int b) {
    int t = a; a = b; b = t;      // 只改副本
}

void swap(int *a, int *b) {
    int t = *a; *a = *b; *b = t;  // 改地址里的值
}`,
      example: {
        title: '值传递 vs 地址传递',
        code: String.raw`#include <stdio.h>

void swapWrong(int a, int b) {
    int t = a; a = b; b = t;
}

void swapRight(int *a, int *b) {
    int t = *a; *a = *b; *b = t;
}

int main(void) {
    int x = 1, y = 2;
    swapWrong(x, y);
    printf("%d %d\n", x, y);
    swapRight(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}`,
        output: `1 2
2 1`,
        note: 'swapWrong 只交换了函数内部的副本；swapRight 通过地址改到了 main 的变量。'
      },
      pitfalls: [
        {
          title: '以为传入数组就能在函数里求长度',
          bad: String.raw`void f(int a[]) {
    int n = sizeof(a) / sizeof(a[0]);  // 是指针大小
}`,
          good: String.raw`void f(int a[], int n) { ... }`,
          why: '数组传参会退化为指针，sizeof(a) 得到的是指针大小，不是数组总字节数。'
        },
        {
          title: '返回局部数组的地址',
          bad: String.raw`char *f(void) {
    char s[] = "hi";
    return s;
}`,
          good: String.raw`void f(char *out, int size) {
    snprintf(out, size, "hi");
}`,
          why: '函数结束后局部数组被销毁，返回的地址指向无效内存。'
        }
      ],
      tip: '值传递像复印文件：你在复印件上改字，原件不会变；传地址才是把原件柜子的钥匙交出去。',
      related: ['w6-swap-func', 'w6-scope']
    },
    {
      id: 'k-recursion',
      ch: '第4章',
      title: '递归：自己调用自己，但要有出口',
      cat: 'func',
      week: 6,
      level: 3,
      read: 5,
      aliases: ['递归', '阶乘', '斐波那契', '终止条件', '栈', 'recursion'],
      summary: '递归把一个大规模问题化成同类的小规模问题，必须有一个终止条件。',
      points: [
        '递归函数两部分：终止条件（base case）和递归调用（recursive case）。',
        '阶乘：`n! = n * (n-1)!`，终止条件 `0! = 1`。',
        '斐波那契：`f(n) = f(n-1) + f(n-2)`，终止条件 `f(1)=f(2)=1`。',
        '每次递归调用都会占用栈空间，层数太深会栈溢出。',
        '递归代码短，但可能重复计算；初学先用递归理解思路，再考虑迭代优化。'
      ],
      syntax: String.raw`long long fact(int n) {
    if (n <= 1) return 1;      // 出口
    return n * fact(n - 1);    // 向出口靠近
}`,
      example: {
        title: '递归求阶乘',
        code: String.raw`#include <stdio.h>

long long fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}

int main(void) {
    printf("%lld\n", fact(5));
    return 0;
}`,
        output: `120`,
        note: 'fact(5) → 5*fact(4) → ... → 5*4*3*2*1。'
      },
      pitfalls: [
        {
          title: '没有终止条件',
          bad: String.raw`int f(int n) {
    return f(n - 1) + 1;
}`,
          good: String.raw`int f(int n) {
    if (n == 0) return 0;
    return f(n - 1) + 1;
}`,
          why: '递归永远到不了出口，最终栈溢出崩溃。'
        },
        {
          title: '递归方向反了，越跑越远',
          bad: String.raw`return n * fact(n + 1);`,
          good: String.raw`return n * fact(n - 1);`,
          why: '递归参数必须朝着终止条件靠近，n+1 只会离出口越来越远。'
        }
      ],
      tip: '递归像俄罗斯套娃：打开一层还有一层，但最小的那个娃娃必须是实心的（终止条件）。',
      related: ['w6-fact']
    },

    /* ================= 字符串与指针 ================= */
    {
      id: 'k-string',
      ch: '第5章',
      title: '字符数组与字符串：结尾的 \\0 是关键',
      cat: 'string',
      week: 7,
      level: 2,
      read: 5,
      aliases: ['字符串', '字符数组', '\\0', '结束符', 'strlen', '遍历', '回文'],
      summary: 'C 字符串是结尾带 `\\0` 的字符数组；所有字符串函数都靠这个结束符找终点。',
      points: [
        '`char s[] = "abc";` 实际占 4 个字节：a、b、c、`\\0`。',
        '`\\0` 是 ASCII 0，不是字符 \'0\'；它标记字符串结束。',
        '遍历字符串：`for (int i = 0; s[i] != \'\\0\'; i++)`。',
        '`printf("%s", s)` 从 s 开始一直输出到 `\\0`；没有 `\\0` 会越界。',
        '输入字符串用 `fgets(s, sizeof(s), stdin)` 比 `gets` 安全。'
      ],
      syntax: String.raw`char s[] = "hello";
int len = 0;
while (s[len] != '\0') len++;

printf("%s 的长度是 %d\n", s, len);`,
      example: {
        title: '手写 strlen',
        code: String.raw`#include <stdio.h>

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
        output: `输入：hello
输出：5`,
        note: 'scanf 的 %99s 限定最多读 99 个字符，给 \\0 留位置。'
      },
      pitfalls: [
        {
          title: '数组长度不够放 \\0',
          bad: String.raw`char s[3] = "abc";   // 没有空间放 '\0'`,
          good: String.raw`char s[4] = "abc";`,
          why: '字符串字面量末尾还有 \\0；数组至少要多个字节。'
        },
        {
          title: '用 == 比较两个字符串',
          bad: String.raw`if (s1 == s2) { ... }`,
          good: String.raw`if (strcmp(s1, s2) == 0) { ... }`,
          why: '== 比较的是两个数组的地址，不是内容。'
        }
      ],
      tip: '字符串像一列火车：\\0 是车尾标志，函数看到它就知道车厢到哪结束。',
      related: ['w7-strlen', 'w7-palindrome', 'w7-reverse-str', 'w7-streq', 'w7-word-count', 'w7-upper-ptr', 'w8-struct-max']
    },
    {
      id: 'k-string-lib',
      ch: '第5章',
      title: '常用字符串函数与安全输入',
      cat: 'string',
      week: 7,
      level: 2,
      read: 4,
      aliases: ['strlen', 'strcpy', 'strcat', 'strcmp', 'fgets', 'string.h', '字符串函数'],
      summary: '`string.h` 提供长度、复制、拼接、比较等函数；用之前先确认目标数组够大。',
      points: [
        '`strlen(s)`：返回 `\\0` 之前的字符数，不含 `\\0`。',
        '`strcpy(dst, src)`：复制，包含 `\\0`；dst 必须足够大。',
        '`strcat(dst, src)`：把 src 接到 dst 末尾；同样要保证空间。',
        '`strcmp(a, b)`：相等返回 0，a>b 返回正数，a<b 返回负数。',
        '`fgets(s, size, stdin)`：最多读 size-1 个字符，可能把换行也读进来，需要时手动去掉。'
      ],
      syntax: String.raw`#include <string.h>

char name[20];
fgets(name, sizeof(name), stdin);
name[strcspn(name, "\n")] = '\0';   // 去掉换行

if (strcmp(name, "Tom") == 0) { ... }`,
      example: {
        title: '比较与复制',
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char a[20] = "apple";
    char b[20];
    strcpy(b, a);
    printf("%d %d\n", (int)strlen(a), strcmp(a, b));
    return 0;
}`,
        output: `5 0`,
        note: 'strcmp 返回 0 表示两个字符串内容相同。'
      },
      pitfalls: [
        {
          title: '以为 strcmp 返回 1 表示相等',
          bad: String.raw`if (strcmp(a, b) == 1)  // 错`,
          good: String.raw`if (strcmp(a, b) == 0)  // 相等`,
          why: 'strcmp 返回 0 才表示相等；非 0 只表示大小关系。'
        },
        {
          title: '用 strcpy 复制到不够大的数组',
          bad: String.raw`char dst[5];
strcpy(dst, "hello world");`,
          good: String.raw`char dst[32];
snprintf(dst, sizeof(dst), "%s", "hello world");`,
          why: 'strcpy 不检查边界，会覆盖后面的内存，造成缓冲区溢出。'
        }
      ],
      tip: '字符串函数像搬家：先量好新家（目标数组大小），再搬东西，别把墙撑破。',
      related: ['w7-palindrome', 'w7-reverse-str', 'w7-streq']
    },
    {
      id: 'k-pointer',
      ch: '第5章',
      title: '指针基础：地址、解引用与交换',
      cat: 'pointer',
      week: 7,
      level: 3,
      read: 5,
      aliases: ['指针', '地址', '解引用', '&', '*', 'NULL', '野指针'],
      summary: '指针变量保存的是地址；`&` 取地址，`*` 顺着地址找到那个值。',
      points: [
        '定义：`int *p;`，p 是“指向 int 的指针”。',
        '`p = &a;` 让 p 保存 a 的地址；`*p` 就是 a 本身。',
        '`*p = 10;` 等价于 `a = 10;`，通过指针修改原变量。',
        '指针必须指向有效内存再解引用；未初始化或已释放的指针是野指针。',
        '`NULL` 表示空指针，解引用前要判断：`if (p != NULL)`。'
      ],
      syntax: String.raw`int a = 10;
int *p = &a;

printf("%d\n", a);    // 10
printf("%d\n", *p);   // 10
*p = 20;
printf("%d\n", a);    // 20`,
      example: {
        title: '通过指针交换两个数',
        code: String.raw`#include <stdio.h>

void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int main(void) {
    int x = 1, y = 2;
    swap(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}`,
        output: `2 1`,
        note: '传 &x、&y，函数里用 *a、*b 改的就是 main 的 x、y。'
      },
      pitfalls: [
        {
          title: '解引用未初始化的指针',
          bad: String.raw`int *p;
*p = 10;`,
          good: String.raw`int a;
int *p = &a;
*p = 10;`,
          why: 'p 里是随机地址，往里写会破坏未知内存，甚至崩溃。'
        },
        {
          title: '把地址赋给普通 int',
          bad: String.raw`int p = &a;`,
          good: String.raw`int *p = &a;`,
          why: '地址要用指针类型保存；类型不匹配会丢信息或报警告。'
        }
      ],
      tip: '指针是“写着房间号的纸条”：& 是问房间号，* 是拿着号去开门。',
      related: ['w6-swap-func', 'w7-pointer']
    },
    {
      id: 'k-pointer-array',
      ch: '第5章',
      title: '指针与数组：a[i] 的另一副面孔',
      cat: 'pointer',
      week: 7,
      level: 3,
      read: 4,
      aliases: ['指针与数组', '数组名', '指针运算', '*(a+i)', '首地址', '遍历'],
      summary: '数组名在表达式中会退化为首元素地址，`a[i]` 等价于 `*(a + i)`。',
      points: [
        '`int a[5];` 中，`a` 可当作 `&a[0]` 使用。',
        '`*(a + i)` 与 `a[i]` 完全等价；`p[i]` 也与 `*(p + i)` 等价。',
        '指针加法按“元素大小”移动：`p + 1` 指向下一个元素，不是下一个字节。',
        '函数参数里的 `int a[]` 实际是指针，所以需要额外传长度 n。',
        '`sizeof(a)` 在数组本体上是总字节数；在指针上是 8（64 位）或 4（32 位）。'
      ],
      syntax: String.raw`int a[5] = {1, 2, 3, 4, 5};
int *p = a;             // 等价于 &a[0]

printf("%d\n", a[2]);   // 3
printf("%d\n", *(a + 2)); // 3
printf("%d\n", p[2]);   // 3`,
      example: {
        title: '用指针遍历数组',
        code: String.raw`#include <stdio.h>

int main(void) {
    int a[5] = {1, 2, 3, 4, 5};
    int sum = 0;
    for (int *p = a; p < a + 5; p++) {
        sum += *p;
    }
    printf("%d\n", sum);
    return 0;
}`,
        output: `15`,
        note: 'p < a + 5 是尾后指针，不能解引用 a + 5。'
      },
      pitfalls: [
        {
          title: '在函数里用 sizeof 求数组长度',
          bad: String.raw`void f(int a[]) {
    int n = sizeof(a) / sizeof(a[0]);
}`,
          good: String.raw`void f(int a[], int n) { ... }`,
          why: '数组传参会退化为指针，sizeof(a) 变成指针大小。'
        },
        {
          title: '指针越界后继续解引用',
          bad: String.raw`int *p = a + 5;
printf("%d", *p);`,
          good: String.raw`for (int *p = a; p < a + 5; p++) ...`,
          why: '尾后位置不能解引用；越界访问是未定义行为。'
        }
      ],
      tip: 'a[i] 只是语法糖，编译器看到它就想到 *(a + i)。',
      related: ['w7-pointer', 'w7-upper-ptr', 'w7-sum-ptr']
    },

    /* ================= 结构体与文件 ================= */
    {
      id: 'k-struct',
      ch: '拓展',
      title: '结构体：把相关数据打成一个包',
      cat: 'struct',
      week: 8,
      level: 3,
      read: 5,
      aliases: ['结构体', 'struct', 'typedef', '成员', '->', '.', '学生', '记录'],
      summary: '结构体把姓名、分数等不同类型的数据组合成一个整体，适合描述“一个对象”。',
      points: [
        '定义：`struct Student { char name[20]; int score; };`，末尾分号不能少。',
        '访问成员：变量用 `s.name`，指针用 `p->name`。',
        '`typedef struct { ... } Student;` 可以省掉每次写 struct。',
        '结构体可以初始化：`Student s = {"Tom", 90};`，也可以定义数组。',
        '结构体可以整体赋值（`s2 = s1`），但数组/字符串成员要用 strcpy 复制。'
      ],
      syntax: String.raw`typedef struct {
    char name[20];
    int score;
} Student;

Student s = {"Tom", 90};
printf("%s %d\n", s.name, s.score);`,
      example: {
        title: '结构体数组按分数排序',
        code: String.raw`#include <stdio.h>
#include <string.h>

typedef struct {
    char name[20];
    int score;
} Student;

int main(void) {
    Student a[3] = {{"Tom", 90}, {"Amy", 95}, {"Bob", 88}};
    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2 - i; j++) {
            if (a[j].score < a[j + 1].score) {
                Student t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }
    for (int i = 0; i < 3; i++) {
        printf("%s %d\n", a[i].name, a[i].score);
    }
    return 0;
}`,
        output: `Amy 95
Tom 90
Bob 88`,
        note: '结构体可以整体交换，比逐个成员交换方便。'
      },
      pitfalls: [
        {
          title: '定义结构体后漏分号',
          bad: String.raw`struct Point {
    int x, y;
}`,
          good: String.raw`struct Point {
    int x, y;
};`,
          why: '结构体定义是一条语句，右花括号后必须有分号。'
        },
        {
          title: '用 = 给字符数组赋值',
          bad: String.raw`Student s;
s.name = "Tom";`,
          good: String.raw`strcpy(s.name, "Tom");`,
          why: '数组名不是可修改的左值，字符串复制要用 strcpy 或 snprintf。'
        }
      ],
      tip: '结构体像一张学生证：姓名、学号、成绩都印在同一张卡上，不用到处找。',
      related: ['w8-student', 'w8-struct', 'w8-complex', 'w8-struct-max']
    },
    {
      id: 'k-file',
      ch: '拓展',
      title: '文件读写：让数据活过程序结束',
      cat: 'file',
      week: 8,
      level: 3,
      read: 4,
      aliases: ['文件', 'fopen', 'fclose', 'fprintf', 'fscanf', 'FILE', '读写', '持久化'],
      summary: '用 fopen 打开文件拿到 FILE*，再像 printf/scanf 一样读写，最后 fclose 关闭。',
      points: [
        '打开：`FILE *fp = fopen("data.txt", "w");`，失败返回 NULL，必须检查。',
        '模式：`"r"` 读、`"w"` 写（清空）、`"a"` 追加、`"r+"` 读写。',
        '写：`fprintf(fp, "%d\\n", x);`；读：`fscanf(fp, "%d", &x);`。',
        '关闭：`fclose(fp);` 把缓冲区内容真正写入磁盘。',
        '读文件时判断返回值：`while (fscanf(fp, "%d", &x) == 1)` 可以读到文件结束。'
      ],
      syntax: String.raw`FILE *fp = fopen("scores.txt", "w");
if (fp == NULL) {
    printf("打开失败\n");
    return 1;
}
fprintf(fp, "%s %d\n", "Tom", 90);
fclose(fp);`,
      example: {
        title: '写入再读回',
        code: String.raw`#include <stdio.h>

int main(void) {
    FILE *fp = fopen("demo.txt", "w");
    if (fp == NULL) return 1;
    fprintf(fp, "C language\n");
    fclose(fp);

    char line[100];
    fp = fopen("demo.txt", "r");
    if (fp == NULL) return 1;
    while (fgets(line, sizeof(line), fp) != NULL) {
        printf("%s", line);
    }
    fclose(fp);
    return 0;
}`,
        output: `C language`,
        note: '写完后必须 fclose，否则内容可能还留在缓冲区里。'
      },
      pitfalls: [
        {
          title: '不检查 fopen 的返回值',
          bad: String.raw`FILE *fp = fopen("data.txt", "r");
fscanf(fp, "%d", &x);`,
          good: String.raw`FILE *fp = fopen("data.txt", "r");
if (fp == NULL) { perror("data.txt"); return 1; }`,
          why: '文件不存在时 fp 是 NULL，继续读写会崩溃。'
        },
        {
          title: '用 "w" 打开以为会保留原内容',
          bad: String.raw`fopen("log.txt", "w");   // 清空重写`,
          good: String.raw`fopen("log.txt", "a");   // 追加`,
          why: '"w" 会截断文件；想保留旧内容用 "a"。'
        }
      ],
      tip: '文件操作像借书：fopen 是借，读写是用，fclose 是还；不还，别人（和磁盘）就等不到。',
      related: ['w8-file', 'w8-file-even']
    },

    /* ================= 调试 ================= */
    {
      id: 'k-debug',
      ch: '拓展',
      title: '常见错误与调试：先读第一条报错',
      cat: 'debug',
      week: 4,
      level: 2,
      read: 4,
      aliases: ['调试', '报错', 'bug', '常见错误', 'printf调试', '断点', '越界'],
      summary: '调试不是盯着代码发呆，而是提出假设、用最小实验验证，再逐步缩小范围。',
      points: [
        '编译错误先看第一条，修完再编译；不要一次改十处。',
        '运行结果不对时，在关键位置 printf 出变量的值，确认程序走到哪、值是多少。',
        '高频 bug：漏分号、`=` 写成 `==`、scanf 漏 `&`、数组越界、死循环、整数除法。',
        '分而治之：把输入缩小到 1 个元素、把循环改成 1 轮，看问题是否复现。',
        '学会看警告：未初始化、类型不匹配、隐式声明，往往就是 bug 的线索。'
      ],
      syntax: String.raw`printf("debug: i=%d, sum=%d\n", i, sum);

// 编译时打开警告
gcc main.c -Wall -Wextra -g -o main`,
      example: {
        title: '用 printf 定位死循环',
        code: String.raw`int i = 0;
while (i < 5) {
    printf("i=%d\n", i);   // 发现 i 一直是 0
    // 忘了 i++;
}`,
        output: `i=0
i=0
i=0
...`,
        note: '看到重复输出，就能立刻定位到“循环变量没有更新”。'
      },
      pitfalls: [
        {
          title: '一次改很多地方',
          bad: String.raw`同时改循环、改条件、改变量名，然后编译`,
          good: String.raw`一次只改一处，立刻编译/运行验证`,
          why: '一次改多处，出问题时不知道是哪一处引入的。'
        },
        {
          title: '忽略 warning',
          bad: String.raw`warning: 'x' is used uninitialized`,
          good: String.raw`给 x 一个明确的初值`,
          why: '很多 warning 就是未来的 bug，尤其是未初始化与类型不匹配。'
        }
      ],
      tip: '调试像破案：先保护现场（保存能复现的输入），再逐个排除嫌疑人（变量）。',
      related: ['w1-quote', 'w4-break']
    },
    {
      id: 'k-algorithm',
      title: '算法：程序 = 算法 + 数据结构',
      cat: 'algo',
      week: 1,
      level: 1,
      read: 4,
      ch: '第3章',
      aliases: ['algorithm', '算法', '程序', '有穷性', '确定性', '可行性'],
      summary: '算法是“怎么做”的步骤集合，程序是算法用 C 语言写出来的样子；两者分开想，问题会清楚很多。',
      points: [
        '程序 = 数据结构 + 算法：数据结构负责“存什么”，算法负责“怎么算”。',
        '算法是规则的有限集合，是解决问题的方法和步骤；语言只是把它写出来的工具。',
        '五大特性：有穷性（有限步结束）、确定性（每步无二义性）、可行性（每步都能做）、0 个或多个输入、至少一个输出。',
        '同一个算法可以用自然语言、伪代码、流程图或 C 语言来描述，描述方式不同，算法本身不变。',
        '“做什么”是目标（需求），“怎么做”是算法；写代码前先把这两件事分开，才不会一上来就卡在语法上。'
      ],
      syntax: String.raw`/* 算法的五要素写清楚，再动手写代码：
   输入：n（正整数）
   输出：1+2+...+n 的和 s
   步骤：
     1) s = 0, i = 1
     2) 若 i > n 转到 5)
     3) s = s + i, i = i + 1
     4) 回到 2)
     5) 输出 s
*/`,
      example: {
        title: '同一个算法，两种描述',
        code: String.raw`/* 自然语言：把 1 到 n 一个个加到 s 里 */
/* C 语言实现： */
int s = 0;
for (int i = 1; i <= n; i++) {
    s = s + i;
}`,
        output: 'n = 100 时 s = 5050',
        note: '循环只是在“翻译”算法第 2~4 步；算法想清楚了，for 的三部分自然就写出来了。'
      },
      pitfalls: [
        {
          title: '把语法当算法',
          bad: String.raw`拿到题就打开编译器，边写边想 for 怎么写`,
          good: String.raw`先用三句话写出：输入什么、输出什么、分几步算`,
          why: '语法只会掩盖算法的错误；算法错了，再漂亮的代码也跑不出正确答案。'
        },
        {
          title: '算法没有穷尽所有情况',
          bad: String.raw`求最大值：只考虑数组非空`,
          good: String.raw`先判断空数组，再处理非空`,
          why: '算法要确定性：每种合法输入都要有明确结果，边界情况不能“看运气”。'
        }
      ],
      tip: '拿到题先别碰键盘：输入是什么、输出是什么、分几步——这三句话就是算法。',
      related: ['w2-algo']
    },
    {
      id: 'k-algorithm-repr',
      title: '算法的表示：伪代码、流程图与 N-S 图',
      cat: 'algo',
      week: 2,
      level: 1,
      read: 4,
      ch: '第3章',
      aliases: ['流程图', '伪代码', 'N-S图', 'NS图', '算法表示', 'flowchart'],
      summary: '画图比写代码快，改图比改代码便宜：先用流程图把分支和循环画出来，再翻译成 C。',
      points: [
        '常用四种表示：自然语言、伪代码、传统流程图、N-S 结构图（还有直接用编程语言）。',
        '流程图符号固定：椭圆＝开始/结束，矩形＝处理，菱形＝判断，平行四边形＝输入输出，箭头＝流程线。',
        '三种基本结构：顺序、选择（if）、循环（while/do-while），任何算法都能由它们组合而成。',
        'N-S 图去掉流程线，用嵌套的方框表示结构，天生适合表达结构化程序，画出来就能直接对应代码缩进。',
        '伪代码不追求语法正确，用“读入、若…则…否则…、当…重复”把步骤写清楚即可。'
      ],
      syntax: String.raw`/* 传统流程图骨架（文字版） */
[开始]
   |
[输入 n]
   |
< i <= n ? > --否--> [输出 s] --> [结束]
   |是
[ s = s + i ]
[ i = i + 1 ]
   |
 回到判断

/* 伪代码 */
s = 0
i = 1
while i <= n:
    s = s + i
    i = i + 1
print s`,
      example: {
        title: '先画图，再写代码：判断闰年',
        code: String.raw`/* 流程图思路：
   < year % 4 == 0 ? >
      |是            |否
   < year % 100 != 0 ? >   [平年]
      |是      |否
   [闰年]  < year % 400 == 0 ? >
              |是    |否
           [闰年]  [平年]
*/
if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0)
    printf("闰年\n");
else
    printf("平年\n");`,
        output: '2000 → 闰年，1900 → 平年，2024 → 闰年',
        note: '把菱形判断一层层翻译成 && 和 ||，代码和流程图一一对应，不容易漏情况。'
      },
      pitfalls: [
        {
          title: '流程线画成“蜘蛛网”',
          bad: String.raw`箭头到处乱跳，多个入口出口交织`,
          good: String.raw`每个结构只有一个入口、一个出口，自上而下画`,
          why: '乱跳的流程图直接对应 goto 式的面条代码，难读难改。'
        },
        {
          title: '图上漏掉边界',
          bad: String.raw`循环判断只画“正常情况”，不画退出分支`,
          good: String.raw`每个菱形都标清“是/否”两条出路`,
          why: '漏画退出分支，代码里就容易写成死循环或者多算一次。'
        }
      ],
      tip: '作业里的难题，先花 3 分钟画流程图，往往比直接写代码省 30 分钟。',
      related: ['w2-algo']
    },
    {
      id: 'k-structured',
      title: '三种基本结构与 goto：结构化程序设计的由来',
      cat: 'algo',
      week: 2,
      level: 1,
      read: 4,
      ch: '第3章',
      aliases: ['goto', '结构化', '顺序结构', '选择结构', '循环结构', 'Dijkstra'],
      summary: '任何程序都能只用顺序、选择、循环三种结构拼出来；goto 能用但慎用，break/continue/return 是它的“弱化版”。',
      points: [
        '三种基本结构：顺序（一句接一句）、选择（if/switch）、循环（while/do-while/for）。',
        '1968 年 Dijkstra 提出“goto 有害论”，催生了结构化程序设计：自顶向下、逐步求精。',
        'goto 可以跳到程序任意位置，读起来像一团乱麻；Knuth 的结论是“慎用，但不必彻底废弃”。',
        'break 跳出本层循环，continue 结束本次循环，return 结束函数——它们是受限制的 goto，位置可预测。',
        '结构化不是不许用 goto，而是让控制流“从哪进、从哪出”一目了然。'
      ],
      syntax: String.raw`/* goto 版：用 if + goto 实现循环 */
int i = 1, s = 0;
Loop:
    s = s + i;
    i++;
    if (i <= 100) goto Loop;
printf("s=%d\n", s);

/* 结构化版：同样的功能，一眼能看懂 */
int s = 0;
for (int i = 1; i <= 100; i++)
    s = s + i;`,
      example: {
        title: 'break / continue / return 的边界',
        code: String.raw`for (int i = 1; i <= 10; i++) {
    if (i == 3) continue;  // 跳过 3
    if (i == 8) break;     // 到 8 就整体结束
    printf("%d ", i);
}
/* 输出：1 2 4 5 6 7 */`,
        output: '1 2 4 5 6 7',
        note: 'continue 只影响“这一次”，break 结束“整个循环”，return 直接离开函数。'
      },
      pitfalls: [
        {
          title: '用 goto 从循环里往外跳',
          bad: String.raw`if (失败) goto cleanup;  // 层层向外跳`,
          good: String.raw`把循环包成函数，用 return 提前返回`,
          why: '函数级 return 只有一条出口，比跨层 goto 更容易理解和测试。'
        },
        {
          title: 'break 只跳出内层',
          bad: String.raw`两层循环里 break，以为两层都退出了`,
          good: String.raw`置标志位，外层再判断；或者把内层写成函数 return`,
          why: 'break 只作用于最内层循环，嵌套循环要两层都退出得另想办法。'
        }
      ],
      tip: '写循环先想清楚“什么时候退出”，退出条件比循环体更重要。',
      related: ['w2-algo', 'w4-break']
    },
    {
      id: 'k-simulate',
      title: '手工模拟循环：在纸上跟一遍变量表',
      cat: 'loop',
      week: 4,
      level: 2,
      read: 5,
      ch: '第3章',
      aliases: ['模拟', '推演', '变量表', 'trace', '手工执行'],
      summary: '循环看不明白时，别盯着代码发呆：画一张“变量随每轮变化”的表，答案自己会浮出来。',
      points: [
        '循环四要素：初值、循环条件、循环体、更新循环变量——四件事都要能明确指出来。',
        '手工模拟就是逐轮记录关键变量的值：轮次、i、s、条件判断结果。',
        'while 先判断后执行，可能一次都不执行；do-while 先执行后判断，至少执行一次。',
        '数循环次数看“更新语句执行了几次”，而不是看循环体写了几行。',
        '出现死循环，先检查循环变量有没有更新、条件是否最终会变假。'
      ],
      syntax: String.raw`int n = 5, i, s;
i = 1; s = 0;
while (i <= n) {
    s = s + i;
    i++;
}
printf("s=%d\n", s);

/* 变量表：
   轮次  i   条件 i<=5   s      i++
   初值  1   真          0      -
   1     1   真          1      2
   2     2   真          3      3
   3     3   真          6      4
   4     4   真          10     5
   5     5   真          15     6
   退出  6   假          15     -
*/`,
      example: {
        title: 'do-while 至少执行一次',
        code: String.raw`int x = 10;
do {
    printf("执行了一次，x=%d\n", x);
    x++;
} while (x < 5);   // 条件一开始就是假
/* 输出：执行了一次，x=10 */`,
        output: '执行了一次，x=10',
        note: 'do-while 的判断在尾部，所以循环体先跑一遍再问“还要不要继续”。'
      },
      pitfalls: [
        {
          title: '循环变量忘记更新',
          bad: String.raw`while (i <= n) { s = s + i; }  // 忘了 i++`,
          good: String.raw`while (i <= n) { s = s + i; i++; }`,
          why: '条件永远为真，程序卡死；先在纸上模拟两轮就能发现。'
        },
        {
          title: '多算一次/少算一次',
          bad: String.raw`sum 循环用 i <= n，还要再单独加 n`,
          good: String.raw`确认 “<= 还是 <”，让循环自己把 n 算进去`,
          why: '边界差一（off-by-one）是循环最高频的错误，靠变量表一眼看穿。'
        }
      ],
      tip: '考试和作业里，先在草稿纸画 4 列：轮次、i、条件、s，比盯着屏幕快得多。',
      related: ['w4-fib', 'w4-digits']
    },
    {
      id: 'k-comma',
      title: '逗号运算符与逗号表达式',
      cat: 'op',
      week: 2,
      level: 2,
      read: 3,
      ch: '第3章',
      aliases: ['逗号', 'comma', '逗号表达式', '顺序求值'],
      summary: '逗号表达式从左到右依次执行，整个表达式的值是最后一个；它最适合塞进 for 的增量和初值里。',
      points: [
        '形式：表达式1, 表达式2, …, 表达式n；从左到右依次求值，整体结果是表达式n的值。',
        '逗号运算符的优先级最低，比赋值 = 还低，所以 d = (a=10, b=a+2, c=b*3) 要加括号。',
        'd=(a=10,b=a+2,c=b*3)：先 a=10，再 b=12，再 c=36，最后 d=36。',
        'for 的三个部分都只能放一个表达式，需要多条语句时用逗号连接。',
        '别和函数参数的分隔逗号混淆：f(a, b) 里的逗号是参数分隔符，不是逗号运算符。'
      ],
      syntax: String.raw`/* 逗号表达式：从左到右，取最后一个 */
int a, b, c, d;
d = (a = 10, b = a + 2, c = b * 3);
/* a=10  b=12  c=36  d=36 */

/* for 里一次写两件事 */
for (i = 0, sum = 0; i < n; sum += i, i++)
    ;

/* 等价的更清晰写法 */
for (i = 0; i < n; i++)
    sum += i;`,
      example: {
        title: '逗号在 for 中的典型用法',
        code: String.raw`int sum = 0;
int i, j;
for (i = 1, j = 10; i < j; i++, j--)
    sum = sum + i + j;
printf("sum=%d\n", sum);
/* i:1..5  j:10..6  sum=11+11+11+11+11=55 */`,
        output: 'sum=55',
        note: 'i 从 1 递增、j 从 10 递减，两个变量用一个逗号表达式同时更新。'
      },
      pitfalls: [
        {
          title: '忘加括号，结果被“截断”',
          bad: String.raw`d = a = 10, b = a + 2;   // d 只拿到 10`,
          good: String.raw`d = (a = 10, b = a + 2);  // d 拿到 b 的值`,
          why: '赋值优先级高于逗号，不加括号时逗号把整个式子切成两段。'
        },
        {
          title: '为了炫技把逻辑塞进一行',
          bad: String.raw`for (i = 0, j = n - 1; i < j; a[i++] = a[j--]);`,
          good: String.raw`拆成普通循环，或至少加注释说明`,
          why: '逗号表达式可读性差，团队代码里除非约定俗成，否则优先写清楚。'
        }
      ],
      tip: '考试里逗号表达式常考“每个变量最后的值”，按从左到右的顺序逐个算就会。',
      related: ['w2-comma']
    },
    {
      id: 'k-binary-search',
      title: '二分查找：每问一次，范围减半',
      cat: 'array',
      week: 5,
      level: 3,
      read: 5,
      ch: '第5章',
      aliases: ['二分查找', '折半查找', 'binary search', 'bisect'],
      summary: '在有序数组里找数：比较中点，每次把范围砍一半，100 万个数据最多问 20 次。',
      points: [
        '前提：数组必须已经排好序，否则二分不成立。',
        '维护区间 [low, high]：mid = (low + high) / 2；相等就找到，key 大就去右半，key 小就去左半。',
        '跳出条件写 while (low <= high)；最后没找到说明 key 不在数组里。',
        '中点写成 low + (high - low) / 2 可避免 low+high 溢出（虽然小数据看不出来）。',
        '复杂度 O(log n)：范围每次减半，1000 个元素最多 10 次比较。'
      ],
      syntax: String.raw`int binarySearch(int a[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (a[mid] == key) return mid;      // 找到，返回下标
        else if (a[mid] < key) low = mid + 1;  // 去右半
        else high = mid - 1;                // 去左半
    }
    return -1;                              // 没找到
}`,
      example: {
        title: '在有序数组里找 23',
        code: String.raw`int a[] = {3, 7, 11, 23, 29, 41, 53};
int key = 23, n = 7;
int pos = binarySearch(a, n, key);
printf("pos=%d\n", pos);   // a[3] = 23

/* 过程：low=0 high=6 mid=3 → a[3]=23，命中 */`,
        output: 'pos=3',
        note: '第一次就命中；如果找 41：mid=3(23)<41 → low=4，mid=5 命中。'
      },
      pitfalls: [
        {
          title: '对无序数组用二分',
          bad: String.raw`直接拿未排序的数组二分`,
          good: String.raw`先排序（qsort / 冒泡），再二分`,
          why: '二分靠“有序”来保证淘汰一半，无序时答案随机。'
        },
        {
          title: '边界写成 low < high 或 mid 不 ±1',
          bad: String.raw`while (low < high) 或 low = mid`,
          good: String.raw`while (low <= high)，更新用 mid ± 1`,
          why: '不 ±1 会让 mid 原地打转，出现死循环；< 会漏掉最后一个元素。'
        }
      ],
      tip: '手算二分时把 low、high、mid 三个数写在纸上，每次更新都写一行，绝不会错。',
      related: ['w5-binary']
    },
    {
      id: 'k-random',
      title: '随机数：rand / srand 与伪随机',
      cat: 'array',
      week: 5,
      level: 2,
      read: 3,
      ch: '第5章',
      aliases: ['随机数', 'rand', 'srand', '伪随机', '种子', 'time'],
      summary: 'C 产生的不是真随机，而是一串“看起来乱”的伪随机数；种子相同，序列就完全相同。',
      points: [
        'rand() 返回 0 ~ RAND_MAX 的整数，需要 #include <stdlib.h>。',
        '不调用 srand 时，rand 的种子默认为 1，每次运行序列都一样——调试时这反而是优点。',
        'srand(time(0)) 用当前时间做种子，需要 #include <time.h>，每次运行才算不同。',
        '生成 [1, 100]：rand() % 100 + 1；生成 [a, b]：rand() % (b - a + 1) + a。',
        '判题题目里如果要随机数，通常固定 srand(1) 或给定种子，保证结果可复现。'
      ],
      syntax: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    srand(time(0));               // 用时间当种子（每次不同）
    /* srand(1);                   // 固定种子（每次相同） */
    for (int i = 0; i < 5; i++)
        printf("%d ", rand() % 100 + 1);   // 1~100
    return 0;
}`,
      example: {
        title: '固定种子，结果可复现',
        code: String.raw`srand(1);
for (int i = 0; i < 3; i++)
    printf("%d ", rand() % 10);
/* 同一台机器、同一个种子：序列永远一样 */`,
        output: '3 6 7（示例，具体值由实现决定）',
        note: '不同编译器的 rand 算法可能不同，跨平台不能假设序列相同。'
      },
      pitfalls: [
        {
          title: '循环里反复 srand(time(0))',
          bad: String.raw`for (...) { srand(time(0)); printf("%d", rand()); }`,
          good: String.raw`整个程序只调用一次 srand`,
          why: '短时间内 time(0) 不变，反复播种会得到一串相同的数。'
        },
        {
          title: '忘了取模导致范围不对',
          bad: String.raw`rand() 直接当作 1~100`,
          good: String.raw`rand() % 100 + 1`,
          why: 'rand 的范围是 0~RAND_MAX，不取模会得到巨大的数。'
        }
      ],
      tip: '调试随机相关的程序，先固定种子；确认逻辑对了，再换成 time(0)。',
      related: ['w5-random']
    },
    {
      id: 'k-2d-param',
      title: '数组与二维数组作为函数参数',
      cat: 'array',
      week: 5,
      level: 3,
      read: 4,
      ch: '第5章',
      aliases: ['数组传参', '二维数组传参', '形参', 'int a[]'],
      summary: '数组传参传的是首地址，函数里改数组会改到原数组；但函数不知道长度，必须额外传 n。',
      points: [
        'int a[] 和 int *a 作为形参完全等价，都只接收首地址，不复制整个数组。',
        '函数里 sizeof(a) 得到的是指针大小（8 字节），不是数组长度，所以长度必须用参数传。',
        '二维数组传参：形参写 int a[][4]，第二维（列数）不能省略，第一维可省略。',
        '数组元素本身作为参数时是值传递，改形参不影响原数组。',
        '想保护原数组不被修改，可以在形参前加 const。'
      ],
      syntax: String.raw`/* 一维数组：长度要单独传 */
int sumArray(const int a[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += a[i];
    return s;
}

/* 二维数组：列数必须写死 */
int sumMatrix(int a[][4], int rows) {
    int s = 0;
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < 4; j++)
            s += a[i][j];
    return s;
}`,
      example: {
        title: '在函数里改数组，调用者看得见',
        code: String.raw`void addOne(int a[], int n) {
    for (int i = 0; i < n; i++) a[i]++;
}
int main(void) {
    int x[3] = {1, 2, 3};
    addOne(x, 3);
    printf("%d %d %d\n", x[0], x[1], x[2]);
    return 0;
}`,
        output: '2 3 4',
        note: '传的是地址，函数内 a[i]++ 直接改到 main 的 x 上——这和值传递正好相反。'
      },
      pitfalls: [
        {
          title: '函数里用 sizeof 求长度',
          bad: String.raw`int n = sizeof(a) / sizeof(a[0]);  // 形参里算错`,
          good: String.raw`把 n 作为参数传进来`,
          why: '形参 a 已退化为指针，sizeof(a) 是指针大小，不是数组总字节数。'
        },
        {
          title: '二维数组形参省略列数',
          bad: String.raw`int sum(int a[][], int rows)`,
          good: String.raw`int sum(int a[][4], int rows)`,
          why: '编译器要靠列数计算 a[i][j] 的地址偏移，列数省略就无法定位。'
        }
      ],
      tip: '一维传“首地址 + 长度”，二维传“首地址 + 行数 + 固定的列数”，记住这个搭配就不会错。',
      related: ['w5-2d-param']
    },
    {
      id: 'k-pointer-op',
      title: '指针的三种基本运算：p++、p-- 与指针相减',
      cat: 'pointer',
      week: 7,
      level: 2,
      read: 4,
      ch: '第5章',
      aliases: ['指针运算', 'p++', '指针相减', '指针比较', '指针遍历'],
      summary: '指针只能做三种运算：加减整数（移动几个元素）、两指针相减（隔几个元素）、比较大小；不能乘除。',
      points: [
        'p + 1 移动的不是 1 个字节，而是 1 个“元素大小”：int* 加 1 前进 4 字节。',
        'p++ / p-- 让指针指向下一个/上一个元素，是遍历数组最常用的写法。',
        '两个同类型指针相减，得到它们之间相差的元素个数（不是字节数）。',
        '指针可以比较（==、<、>），常用来判断是否走到数组末尾。',
        '指针不能乘除、不能相加；不同类型的指针之间也不能直接相减。'
      ],
      syntax: String.raw`int a[5] = {10, 20, 30, 40, 50};
int *p = a;          // 等价于 &a[0]

printf("%d\n", *p);      // 10
p++;                     // 指向 a[1]
printf("%d\n", *p);      // 20

int *q = &a[4];
printf("%d\n", q - p);   // 3（a[4] 与 a[1] 相隔 3 个元素）`,
      example: {
        title: '用指针遍历数组求和',
        code: String.raw`int a[5] = {1, 2, 3, 4, 5};
int sum = 0;
for (int *p = a; p < a + 5; p++)
    sum += *p;
printf("sum=%d\n", sum);`,
        output: 'sum=15',
        note: 'a + 5 是“最后一个元素的下一个位置”，循环用 p < a + 5 刚好不多不少。'
      },
      pitfalls: [
        {
          title: '把 p++ 理解成移动 1 字节',
          bad: String.raw`以为 int *p 加 1 只跳过 1 个字节`,
          good: String.raw`p+1 前进 sizeof(int) 个字节，指向下一个 int`,
          why: '指针运算按“元素”计步，编译器会自动乘上元素大小。'
        },
        {
          title: '越界后还解引用',
          bad: String.raw`for (p = a; p <= a + 5; p++) sum += *p;`,
          good: String.raw`for (p = a; p < a + 5; p++) sum += *p;`,
          why: 'a[5] 已经越界，读到的是未知内存，结果不可预测。'
        }
      ],
      tip: '指针遍历记住一句：起点是 a，终点是 a + n（不含），条件写 p < a + n。',
      related: ['w7-pointer', 'w7-sum-ptr']
    },
    {
      id: 'k-function-trace',
      title: '函数栈帧：调用时发生了什么',
      cat: 'func',
      week: 6,
      level: 2,
      read: 4,
      ch: '第4章',
      aliases: ['栈帧', '调用栈', '函数调用', '嵌套调用', 'stack frame'],
      summary: '每次函数调用都会在栈上分一块“临时房间”放参数和局部变量，函数返回时整块回收。',
      points: [
        '函数调用 = 压栈：参数、返回地址、局部变量依次放进新栈帧。',
        '函数返回 = 弹栈：整块空间回收，里面的局部变量随之消失。',
        '嵌套调用时栈帧层层叠加，所以“递归太深会栈溢出”。',
        '不同函数有各自的局部变量，名字相同也互不干扰。',
        '栈帧大小在编译时由参数和局部变量的类型、数量决定。'
      ],
      syntax: String.raw`int b(int x, int y) {   // 新栈帧：x、y
    return x + y;
}
void a(int x) {          // 新栈帧：x、y
    int y = 1;
    int r = b(x, y);     // 再压一层 b 的栈帧
    printf("%d\n", r);
}
int main(void) {
    int x = 5;           // main 的栈帧
    a(x);                // 压 a 的栈帧
    return 0;
}`,
      example: {
        title: '同名变量互不影响',
        code: String.raw`int x = 100;          // main 的 x
void f(void) {
    int x = 1;        // f 自己的 x
    printf("f: %d\n", x);
}
int main(void) {
    f();
    printf("main: %d\n", x);
    return 0;
}`,
        output: 'f: 1\nmain: 100',
        note: '两个 x 在各自栈帧里，f 返回后它的 x 就没了。'
      },
      pitfalls: [
        {
          title: '返回局部变量的地址',
          bad: String.raw`int *f(void) { int x = 5; return &x; }`,
          good: String.raw`返回 static 变量的地址，或由调用者传数组进来`,
          why: '函数结束时栈帧被回收，返回的地址指向已失效的空间。'
        },
        {
          title: '以为形参会改到实参',
          bad: String.raw`void f(int x) { x = 99; }  // main 里的数不变`,
          good: String.raw`void f(int *x) { *x = 99; }`,
          why: '值传递复制的是副本，改副本不影响原件。'
        }
      ],
      tip: '理解栈帧，就理解了“值传递”和“局部变量为什么调完就没了”。',
      related: ['w6-rec-trace']
    },
    {
      id: 'k-storage',
      title: '存储类型：auto、static、extern、register',
      cat: 'func',
      week: 6,
      level: 2,
      read: 4,
      ch: '第4章',
      aliases: ['存储类型', 'static', 'extern', 'register', 'auto', '静态局部变量'],
      summary: 'auto 是默认（用完就没），static 让变量“记住上次的值”，extern 声明“别处定义”，register 只是建议放寄存器。',
      points: [
        '局部变量默认 auto：进函数创建，出函数销毁。',
        'static 局部变量只初始化一次，函数返回后值仍保留，下次调用接着用。',
        'static 全局变量/函数只在本文件可见，是 C 语言实现“私有”的手段。',
        'extern 用于声明“这个变量/函数在别的文件里定义”，让编译器先放行。',
        'register 只是建议编译器放寄存器，现代编译器基本自己决定，考试了解即可。'
      ],
      syntax: String.raw`void counter(void) {
    static int n = 0;   // 只初始化一次
    n++;
    printf("第 %d 次调用\n", n);
}

int main(void) {
    counter();  // 第 1 次
    counter();  // 第 2 次
    counter();  // 第 3 次
    return 0;
}`,
      example: {
        title: 'static 与普通局部变量的区别',
        code: String.raw`void f(void) {
    int a = 0;          // 每次进来都重新变成 0
    static int b = 0;   // 只在第一次初始化为 0
    a++; b++;
    printf("a=%d b=%d\n", a, b);
}
/* 调用 3 次输出：
   a=1 b=1
   a=1 b=2
   a=1 b=3 */`,
        output: 'a=1 b=1\na=1 b=2\na=1 b=3',
        note: 'a 每次都被重新赋值，b 则“记住”了上一次的值。'
      },
      pitfalls: [
        {
          title: '以为 static 局部变量每次重新初始化',
          bad: String.raw`static int n = 0; 以为每次调用都归零`,
          good: String.raw`记住：初始化只执行一次，之后靠上次的值`,
          why: 'static 局部变量存放在静态区，生命周期贯穿整个程序。'
        },
        {
          title: '在头文件里定义全局变量',
          bad: String.raw`int g; 直接写在 .h 里被多个 .c 包含`,
          good: String.raw`头文件用 extern int g; 定义放某一个 .c`,
          why: '头文件被多处包含会造成重复定义（链接错误）。'
        }
      ],
      tip: '要“跨调用记住一个值”，第一反应就该是 static 局部变量。',
      related: ['w6-static']
    },
    {
      id: 'k-preprocess',
      title: '编译预处理：宏、文件包含与条件编译',
      cat: 'func',
      week: 6,
      level: 2,
      read: 4,
      ch: '第4章',
      aliases: ['预处理', '#define', '宏', '带参宏', '条件编译', '#ifdef', '#include'],
      summary: '预处理在编译之前做“文本替换”：宏是替换，include 是粘贴，条件编译是“按开关留代码”。',
      points: [
        '#define 是纯文本替换，不是函数调用，没有类型检查，也不计算参数。',
        '带参宏要整体加括号：#define MAX(a,b) ((a)>(b)?(a):(b))，否则展开后优先级出错。',
        '#include <stdio.h> 把标准头文件内容“粘贴”进来；"my.h" 先找当前目录。',
        '条件编译 #ifdef / #ifndef / #endif 用来做平台适配、调试开关、头文件防重复包含。',
        '宏名习惯全大写；能用 const 常量或 inline 函数时，优先不用宏。'
      ],
      syntax: String.raw`#define PI 3.14159
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define SQUARE(x) ((x) * (x))

#include <stdio.h>

int main(void) {
    printf("%d\n", MAX(3, 5));        // 5
    printf("%d\n", SQUARE(2 + 1));    // 9（括号保证先加后乘）
    return 0;
}

/* 条件编译：调试开关 */
#ifdef DEBUG
    printf("debug: x=%d\n", x);
#endif`,
      example: {
        title: '少一层括号就出错',
        code: String.raw`#define SQUARE(x) x * x
printf("%d\n", SQUARE(2 + 1));   // 展开为 2 + 1 * 2 + 1 = 5，不是 9

#define FIX(x) ((x) * (x))
printf("%d\n", FIX(2 + 1));      // 展开为 ((2+1) * (2+1)) = 9`,
        output: '5\n9',
        note: '宏是“文本替换”，不是“先算参数再传进去”，所以每个参数都要包括号。'
      },
      pitfalls: [
        {
          title: '带参宏参数不加括号',
          bad: String.raw`#define MUL(a,b) a*b`,
          good: String.raw`#define MUL(a,b) ((a)*(b))`,
          why: 'MUL(1+2, 3) 展开成 1+2*3 = 7，而不是 9。'
        },
        {
          title: '宏末尾加分号',
          bad: String.raw`#define N 10;`,
          good: String.raw`#define N 10`,
          why: '分号会一起被替换进去，if (x > N;) 之类会直接语法错误。'
        }
      ],
      tip: '宏定义记住两条：整体加括号、末尾不加分号；条件编译记住 #ifdef 包住调试代码。',
      related: ['w6-macro']
    }
  ];

  (window.CSTART = window.CSTART || {}).KNOWLEDGE = K;
})();
