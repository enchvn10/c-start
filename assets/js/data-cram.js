/* C·START 期末周突击速成：按期末高频考点组织的速成讲解、必背模板与实战练习 */
(function () {
  const CSTART = (window.CSTART = window.CSTART || {});

  CSTART.CRAM = {
    title: '期末周突击速成',
    subtitle: '不追求学完所有细节，只把期末最常考、最容易被卡住的部分讲明白，配能直接跑的代码和判题练习。',
    plan: [
      {
        id: 'plan3',
        name: '3 天保底版',
        desc: '时间只剩两三天，先把「必考」吃下来，能拿到大部分基础分。',
        badge: '时间紧就选这个',
        days: [
          { day: '第 1 天', focus: '把程序跑起来 + 会写分支循环', modules: ['c-basic', 'c-branch', 'c-loop'], goal: '能独立写出：输入输出、闰年/分段判断、求和与素数' },
          { day: '第 2 天', focus: '数组、字符串、函数', modules: ['c-array', 'c-string', 'c-function'], goal: '能独立写出：数组求和与排序、字符串长度、函数与递归' },
          { day: '第 3 天', focus: '指针、结构体、文件 + 保底卷', modules: ['c-pointer', 'c-struct', 'c-file', 'c-exam'], goal: '看懂指针与结构体、会读写文件，做一遍「保底卷」' }
        ]
      },
      {
        id: 'plan7',
        name: '7 天稳过版',
        desc: '每天 1.5～2 小时，一个专题一个专题过，配对应练习，基础更扎实。',
        badge: '想稳一点就选这个',
        days: [
          { day: '第 1 天', focus: '程序骨架 + 输入输出', modules: ['c-basic'], goal: '把 printf / scanf 与格式符彻底用熟' },
          { day: '第 2 天', focus: '分支 + 循环', modules: ['c-branch', 'c-loop'], goal: '分段判断、穷举、累加累乘三类套路' },
          { day: '第 3 天', focus: '数组与排序查找', modules: ['c-array'], goal: '下标、冒泡排序、二分查找' },
          { day: '第 4 天', focus: '字符与字符串', modules: ['c-string'], goal: '手写一个 strlen、会处理字符分类' },
          { day: '第 5 天', focus: '函数与递归', modules: ['c-function'], goal: '值传递、递归出口、static' },
          { day: '第 6 天', focus: '指针 + 结构体 + 文件', modules: ['c-pointer', 'c-struct', 'c-file'], goal: '地址与解引用、结构体数组、文件读写' },
          { day: '第 7 天', focus: '读程序 + 三套模拟卷', modules: ['c-exam'], goal: '过速查表，做完保底卷与提分卷' }
        ]
      }
    ],

    modules: [
      {
        id: 'c-basic',
        title: '程序骨架与输入输出',
        subtitle: '第一件事：让程序能读入数据、把结果打出来',
        icon: 'terminal',
        priority: '必考',
        mins: 25,
        analogy: '把程序想成一家「小卖部」：scanf 是收顾客给的钱（输入），printf 是把找零和收据递出去（输出），main 就是开门营业的店员。没有 main，店根本不开门。',
        why: '任何一道编程题都要从读入数据开始、以打印结果结束；选择题和填空题也常考格式符与取地址符号。这部分丢了分，后面全受影响。',
        points: [
          { h: '一个 C 程序长什么样', text: '必须有 main 函数，它是程序开始的地方。每条语句以英文分号 ; 结尾；用 { } 把一组语句包起来。', code: '#include <stdio.h>\n\nint main(void) {\n    int a = 3;\n    printf("a = %d\\n", a);\n    return 0;\n}' },
          { h: 'printf：把结果打印出来', text: '引号里写「格式 + 文字」，%d 位置会被后面的变量值顶替。想换行就写 \\n，别写成 /n，也别用中文引号。', code: 'int a = 3, b = 5;\nprintf("%d + %d = %d\\n", a, b, a + b);' },
          { h: 'scanf：把数据读进来', text: '普通变量前必须加 &（取地址），意思是「把读到的数放进这个变量的格子里」。read 进来的数字不会自己变成字符串或小数。', code: 'int n;\nscanf("%d", &n);   // 注意 &，新手最常漏\nprintf("你输入的是 %d\\n", n);' },
          { h: '格式符对照（先记这 5 个）', text: 'int 用 %d；float 用 %f；double 用 %lf（scanf 必须 %lf，printf 用 %f 也行）；单个字符 char 用 %c；字符串用 %s。', code: 'int a; double x; char c; char s[50];\nscanf("%d %lf %c %s", &a, &x, &c, s);\nprintf("%d %.2f %c %s\\n", a, x, c, s);' }
        ],
        template: {
          title: '万能起手式：读两个数，求和输出',
          code: '#include <stdio.h>\n\nint main(void) {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("%d\\n", a + b);\n    return 0;\n}',
          note: '考试时先照着这个写出框架，再往中间填自己的逻辑；& 和分号写完立刻检查一遍。'
        },
        pitfalls: [
          { wrong: 'scanf("%d", n);', right: 'scanf("%d", &n);', why: 'scanf 需要知道变量的「地址」才能往里写值，漏掉 & 轻则结果错、重则程序崩溃。唯一例外是字符数组名 s，它本身就是地址：scanf("%s", s)。' },
          { wrong: 'double x; scanf("%f", &x);', right: 'double x; scanf("%lf", &x);', why: 'double 在 scanf 里必须用 %lf；%f 是给 float 用的。printf 打印 double 则用 %f。' },
          { wrong: 'printf("结果：%d", a)；', right: 'printf("结果：%d", a);', why: '分号和引号都必须是英文半角。中文标点会直接编译报错，肉眼又很难看出来。' },
          { wrong: 'char c; scanf("%d", &c);', right: 'char c; scanf(" %c", &c);', why: '读字符用 %c；前面加一个空格可以跳过上一次输入留下的换行符，避免读到「空行」。' }
        ],
        exam: {
          q: '输入圆的半径 r（double），输出面积，保留 2 位小数。圆周率取 3.14159。',
          input: '2.0',
          solution: '#include <stdio.h>\n\nint main(void) {\n    double r, area;\n    scanf("%lf", &r);\n    area = 3.14159 * r * r;\n    printf("%.2f\\n", area);\n    return 0;\n}',
          output: '12.57',
          explain: 'double 读入用 %lf；「保留 2 位小数」写 %.2f。面积公式 r*r 不必调用 pow，直接相乘更简单也不容易错。'
        },
        checks: ['我会默写 main 和 #include <stdio.h>', '我知道 %d / %f / %lf / %c / %s 分别配什么类型', '我写 scanf 会先检查有没有漏 &', '我输出的每一行都记得加 \\n'],
        exercises: ['w1-hello', 'w1-scanf', 'w1-printf', 'w1-f2c', 'w1-base'],
        knowledge: ['k-hello', 'k-printf', 'k-scanf']
      },

      {
        id: 'c-branch',
        title: '分支判断：if 与 switch',
        subtitle: '让程序会根据条件做不同决定',
        icon: 'map',
        priority: '必考',
        mins: 30,
        analogy: '走到岔路口看路牌：如果满足某个条件就走左边，否则走右边。多个条件像「先查高分档、再查中分档」，顺序错了就会把人分错班。',
        why: '期末几乎必有「分段计价 / 成绩等级 / 闰年判断 / 菜单选择」这类题，考的就是条件写得对不对、边界有没有漏。',
        points: [
          { h: 'if / else if / else 一条链', text: '条件从上往下依次判断，谁先成立就执行谁，后面的都不看了。所以范围判断要么从大到小排，要么写清上下界。', code: 'if (score >= 90) printf("A\\n");\nelse if (score >= 80) printf("B\\n");\nelse if (score >= 60) printf("C\\n");\nelse printf("D\\n");' },
          { h: '判断相等用 ==，不是 =', text: '一个等号是「赋值」（把右边塞给左边），两个等号才是「比较」。C 里 if (a = 5) 会把 5 赋给 a，并且永远为真，编译器只给警告不一定报错。', code: 'if (a == 5) { /* 判断 a 是不是 5 */ }\na = 5;        /* 把 5 放进 a */' },
          { h: '逻辑与、或、非', text: '`&&` 是「并且」（两边都成立）；`||` 是「或者」（一边成立就行）；`!` 是「取反」。判断字符范围必须写成 `ch >= \'a\' && ch <= \'z\'`，不能照数学写 `\'a\' <= ch <= \'z\'`。', code: 'if (ch >= \'0\' && ch <= \'9\') printf("数字\\n");\nif (year % 4 == 0 && year % 100 != 0 || year % 400 == 0) printf("闰年\\n");' },
          { h: 'switch 适合「离散选项」', text: '菜单、等级、单个字符这类一个值对应一种情况，用 switch 更整齐。每个 case 末尾一般要写 break，不然会「一路往下掉」。', code: 'switch (op) {\ncase \'+\': printf("%d\\n", a + b); break;\ncase \'-\': printf("%d\\n", a - b); break;\ndefault:  printf("未知操作\\n");\n}' }
        ],
        template: {
          title: '万能起手式：分段判断（以成绩等级为例）',
          code: '#include <stdio.h>\n\nint main(void) {\n    int score;\n    scanf("%d", &score);\n    if (score >= 90)      printf("A\\n");\n    else if (score >= 80) printf("B\\n");\n    else if (score >= 60) printf("C\\n");\n    else                  printf("D\\n");\n    return 0;\n}',
          note: '换成任何分段题（出租车计费、水电费、年龄分段），只改条件里的数字和输出内容即可。'
        },
        pitfalls: [
          { wrong: 'if (60 <= score <= 80)', right: 'if (score >= 60 && score <= 80)', why: 'C 会先算 60 <= score 得到 0 或 1，再拿这个 0/1 去和 80 比较，结果永远成立。' },
          { wrong: 'if (score >= 60) ... else if (score >= 80) ...', right: '先判断 >= 80，再判断 >= 60', why: '90 分也满足 >= 60，会先命中第一个分支直接结束，80 分以上永远被判成「及格」。' },
          { wrong: 'case 1: printf("one"); case 2: printf("two");', right: 'case 1: printf("one"); break;', why: '没有 break 会继续执行下一个 case，输出叠在一起。' },
          { wrong: 'if (x = 0) printf("等于 0");', right: 'if (x == 0) printf("等于 0");', why: '赋值表达式的值是 0，被当成「假」，这句话永远不打印，还悄悄把 x 改成了 0。' }
        ],
        exam: {
          q: '出租车起步价 8 元（含 3 公里）；超过 3 公里但不超过 10 公里的部分每公里 2 元；超过 10 公里的部分每公里 3 元。输入里程（整数公里），输出车费（整数）。',
          input: '12',
          solution: '#include <stdio.h>\n\nint main(void) {\n    int km, fee;\n    scanf("%d", &km);\n    if (km <= 3) fee = 8;\n    else if (km <= 10) fee = 8 + (km - 3) * 2;\n    else fee = 8 + (10 - 3) * 2 + (km - 10) * 3;\n    printf("%d\\n", fee);\n    return 0;\n}',
          output: '28',
          explain: '分段题最稳的写法是「每一段只算属于这一段的那部分」：12 公里 = 起步 8 元 + 3~10 公里的 7×2 = 14 元 + 10~12 公里的 2×3 = 6 元，共 28 元。'
        },
        checks: ['我写条件会用 == 而不是 =', '我知道 && 和 || 的意思', '我会按边界从大到小排 if 顺序', '我写 switch 会记得加 break'],
        exercises: ['w2-grade', 'w2-leap', 'w2-switch', 'w2-char', 'w3-taxi', 'w3-age'],
        knowledge: ['k-if', 'k-switch', 'k-ternary', 'k-logic']
      },

      {
        id: 'c-loop',
        title: '循环三板斧：for / while / break',
        subtitle: '求和、穷举、打印图形全靠它',
        icon: 'refresh',
        priority: '必考',
        mins: 35,
        analogy: '循环像操场跑圈：先定好「从哪一圈开始、跑到第几圈、每圈加几」，再决定每圈干什么（累加、打印、判断）。少了结束条件就会一直跑到天黑（死循环）。',
        why: '累加、累乘、统计、找素数、打印乘法表、穷举鸡兔同笼……编程大题里一半以上都是循环题，而且常和分支、数组组合出现。',
        points: [
          { h: 'for 最适合「已知次数」', text: 'for(起点; 继续条件; 每圈变化){ 要做的事 }。三块用分号隔开，别写成逗号。', code: 'int sum = 0;\nfor (int i = 1; i <= 100; i++) {\n    sum += i;      // 等价于 sum = sum + i;\n}\nprintf("%d\\n", sum);' },
          { h: 'while 最适合「不知道要跑几圈」', text: '只要条件成立就一直做，读入直到文件结束、不断逼近精度这类题用它。记得在循环体里改变条件，否则死循环。', code: 'int n = 1, sum = 0;\nwhile (sum < 100) {\n    sum += n;\n    n++;\n}' },
          { h: 'break 立刻跳出，continue 跳过本圈', text: 'break 是「这圈不跑了，直接离开操场」；continue 是「这圈剩下的不做了，直接去下一圈」。', code: 'for (int i = 1; i <= 10; i++) {\n    if (i % 2 == 0) continue;  // 跳过偶数\n    printf("%d ", i);\n}' },
          { h: '套循环：外层管行，内层管列', text: '打印图形和九九乘法表时，外层 i 控制第几行，内层 j 控制这一行里的第几个。内层条件常写成 j <= i（三角形）或 j <= 9（矩形）。', code: 'for (int i = 1; i <= 9; i++) {\n    for (int j = 1; j <= i; j++)\n        printf("%d*%d=%-2d  ", j, i, i * j);\n    printf("\\n");\n}' }
        ],
        template: {
          title: '万能起手式：1 到 n 求和 / 判断素数',
          code: '#include <stdio.h>\n\nint main(void) {\n    int n, sum = 0;\n    scanf("%d", &n);\n    for (int i = 1; i <= n; i++) sum += i;\n    printf("%d\\n", sum);\n    return 0;\n}',
          note: '求积把 sum=0 改成 product=1、+= 改成 *=；判断素数则是从 i=2 试到 i*i<=n，只要有一个能整除就 break。'
        },
        pitfalls: [
          { wrong: 'int sum; for (i=1;i<=n;i++) sum += i;', right: 'int sum = 0;', why: '局部变量不初始化，里面是随机垃圾值，累加结果必然错。' },
          { wrong: 'for (int i = 0; i < n; i++)', right: '看清题目是「前 n 项」还是「1 到 n」', why: 'i < n 从 0 跑到 n-1，一共 n 次；i <= n 从 1 跑到 n，也是 n 次。下标与项数差 1 是最高频丢分点。' },
          { wrong: 'for (int i = 1; i <= n; i--)', right: 'for (int i = 1; i <= n; i++)', why: '变化方向和结束条件反了就是死循环；交卷前扫一眼三个表达式。' },
          { wrong: 'if (n % i == 0) break;  // 没给标志', right: 'int isPrime = 1; ... if (n % i == 0) { isPrime = 0; break; }', why: '循环结束后 i 的值不能可靠地说明「有没有被整除」，要用一个变量记录结果。' }
        ],
        exam: {
          q: '输入一个正整数 n（n >= 2），判断它是不是素数，是输出 Yes，不是输出 No。',
          input: '17',
          solution: '#include <stdio.h>\n\nint main(void) {\n    int n, isPrime = 1;\n    scanf("%d", &n);\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) { isPrime = 0; break; }\n    }\n    printf("%s\\n", isPrime ? "Yes" : "No");\n    return 0;\n}',
          output: 'Yes',
          explain: '只需要试除到 √n（写成 i*i <= n 避免用浮点 sqrt）；找到因子就把标志改成 0 并 break。n=2 时循环一次都不进，标志仍是 1，输出 Yes，正确。'
        },
        checks: ['我知道累加前变量要初始化为 0、累乘初始化为 1', '我能分清 break 和 continue', '我会写「外层行、内层列」的双层循环', '我会用标志变量记录「是否找到」'],
        exercises: ['w4-sum', 'w4-9x9', 'w4-prime', 'w4-loop', 'w4-break', 'w4-narcissus'],
        knowledge: ['k-for', 'k-while', 'k-break', 'k-loop-pattern']
      },

      {
        id: 'c-array',
        title: '数组与排序查找',
        subtitle: '一次存下很多个数，再挨个处理',
        icon: 'list',
        priority: '必考',
        mins: 35,
        analogy: '数组是一排带编号的储物柜：柜子从 0 号开始编号，a[0] 是第一个、a[n-1] 是最后一个。想找第 i 个数，直接按编号 i 开柜，不用从头数。',
        why: '「输入 n 个数求平均 / 找最大 / 逆序 / 排序 / 二分查找」几乎是每学期大题标配。数组下标和边界错了，整题就崩。',
        points: [
          { h: '定义与读写', text: 'int a[100]; 表示最多放 100 个整数，下标只能是 0～99。注意 C 不检查越界，a[100] 会悄悄改坏别的内存。', code: 'int a[100], n;\nscanf("%d", &n);\nfor (int i = 0; i < n; i++) scanf("%d", &a[i]);' },
          { h: '找最大值：先假设第一个最大', text: '不要凭空给 max 赋 0（万一全是负数就错）。用 a[0] 打底，再从 a[1] 比到 a[n-1]。', code: 'int max = a[0], pos = 0;\nfor (int i = 1; i < n; i++) {\n    if (a[i] > max) { max = a[i]; pos = i; }\n}' },
          { h: '冒泡排序：相邻两两比，大的往后挪', text: 'n 个数需要 n-1 趟；第 i 趟只需要比到 n-1-i，因为末尾已经排好了。', code: 'for (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n        if (a[j] > a[j + 1]) {\n            int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;\n        }\n    }\n}' },
          { h: '二分查找的前提：数组必须有序', text: '每次看中间那个数，比目标大就搜左半边，小就搜右半边。左边界 left、右边界 right 要同步收缩，否则死循环。', code: 'int left = 0, right = n - 1, found = -1;\nwhile (left <= right) {\n    int mid = (left + right) / 2;\n    if (a[mid] == key) { found = mid; break; }\n    else if (a[mid] < key) left = mid + 1;\n    else right = mid - 1;\n}' }
        ],
        template: {
          title: '万能起手式：读 n 个数，输出最大值',
          code: '#include <stdio.h>\n\nint main(void) {\n    int a[100], n;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    int max = a[0];\n    for (int i = 1; i < n; i++)\n        if (a[i] > max) max = a[i];\n    printf("%d\\n", max);\n    return 0;\n}',
          note: '求和把 max 换成 sum=0；找最小值把 > 换成 <；逆序输出就从 i=n-1 倒着打到 0。'
        },
        pitfalls: [
          { wrong: 'int a[10]; for (i=0;i<=10;i++) scanf("%d", &a[i]);', right: 'for (i=0;i<10;i++)', why: '大小为 10 的数组合法下标只有 0~9，i<=10 会写到 a[10]，越界。' },
          { wrong: 'int max = 0;', right: 'int max = a[0];', why: '如果输入全是负数，max 一直是 0，答案就错了。' },
          { wrong: 'scanf("%d", a[i]);', right: 'scanf("%d", &a[i]);', why: 'a[i] 是一个具体元素，需要取地址；只有数组名 a 本身已经是地址。' },
          { wrong: '排序内层写成 j < n', right: 'j < n - 1 - i', why: 'j+1 会访问到 a[n]，越界；用 n-1-i 既安全又少做无用比较。' }
        ],
        exam: {
          q: '输入 5 个整数，按升序（从小到大）输出，用空格分隔。',
          input: '5 3 9 1 4',
          solution: '#include <stdio.h>\n\nint main(void) {\n    int a[5];\n    for (int i = 0; i < 5; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < 4; i++) {\n        for (int j = 0; j < 4 - i; j++) {\n            if (a[j] > a[j + 1]) {\n                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;\n            }\n        }\n    }\n    for (int i = 0; i < 5; i++) {\n        if (i) printf(" ");\n        printf("%d", a[i]);\n    }\n    printf("\\n");\n    return 0;\n}',
          output: '1 3 4 5 9',
          explain: '输出时用 if (i) printf(" ") 控制空格，最后一个数后面不会多出空格——这招在判题里非常实用。'
        },
        checks: ['我知道数组下标从 0 开始', '我不会让下标等于数组长度', '我先假设 a[0] 是最大/最小值', '我能默写冒泡排序的双重循环'],
        exercises: ['w5-array-sum', 'w5-reverse', 'w5-max', 'w5-bubble', 'w5-select', 'w5-binary', 'w5-matrix'],
        knowledge: ['k-array', 'k-sort', 'k-binary-search', 'k-2d']
      },

      {
        id: 'c-string',
        title: '字符与字符串',
        subtitle: '把文字当成一串字符，末尾藏着结束标记',
        icon: 'file',
        priority: '必考',
        mins: 30,
        analogy: '字符串像一串糖葫芦：每颗山楂是一个字符，最后一根竹签上什么也不挂，用 \\0 表示「到这儿就结束了」。C 靠这个 \\0 才知道字符串有多长。',
        why: '「统计字符种类、字符串逆序、判断回文、手写 strlen / strcmp」几乎是必考大题，填空题也爱考 \\0 和字符常量。',
        points: [
          { h: '字符常量用单引号，字符串用双引号', text: '\'A\' 是一个字符（本质是数字 65），"A" 是两个字符（\'A\' 和末尾的 \\0）。字符可以做加减：\'a\' - \'A\' 正好是 32。', code: 'char c = \'a\';\nc = c - 32;        // 变成 \'A\'\nif (c >= \'0\' && c <= \'9\') ...' },
          { h: '字符数组要留出 \\0 的位置', text: '想存最多 99 个字符，数组要开 char s[100]。读入一串不带空格的单词用 scanf("%s", s)，不加 &；读一整行（含空格）用 fgets(s, sizeof(s), stdin)。', code: 'char s[100];\nscanf("%s", s);            // 读到空格为止，s 本身就是地址\nfgets(s, sizeof(s), stdin); // 读一整行，会连换行一起读进来' },
          { h: '遍历字符串：遇到 \\0 就停', text: '手写 strlen 的套路就是从下标 0 一直数，直到 s[i] == \'\\0\' 为止。', code: 'int len = 0;\nwhile (s[len] != \'\\0\') len++;\nprintf("%d\\n", len);' },
          { h: '常用库函数（#include <string.h>）', text: 'strlen 求长度（不含 \\0）；strcpy 复制；strcat 拼接；strcmp 比较。strcmp(a,b)==0 才表示两个字符串相等，千万别写 a == b。', code: '#include <string.h>\nif (strcmp(s, "yes") == 0) printf("相同\\n");\nstrcpy(t, s);' }
        ],
        template: {
          title: '万能起手式：字符串逆序输出',
          code: '#include <stdio.h>\n\nint main(void) {\n    char s[100];\n    int len = 0;\n    scanf("%s", s);\n    while (s[len] != \'\\0\') len++;\n    for (int i = len - 1; i >= 0; i--) putchar(s[i]);\n    putchar(\'\\n\');\n    return 0;\n}',
          note: '判断回文：左右两个下标 l=0、r=len-1，比较 s[l] 与 s[r]，不一样就标记失败，一样就往中间靠。'
        },
        pitfalls: [
          { wrong: 'char s[5]; scanf("%s", s);  // 输入 hello', right: 'char s[6]; 或更大', why: 'hello 有 5 个字符，还要额外 1 格放 \\0，开 s[5] 会越界。' },
          { wrong: 'if (s1 == s2)', right: 'if (strcmp(s1, s2) == 0)', why: '数组名比较的是两个数组的首地址，永远不相等；要比内容必须用 strcmp。' },
          { wrong: 'if (c >= \'a\' <= \'z\')', right: 'if (c >= \'a\' && c <= \'z\')', why: '和分支专题一样，C 不支持数学上的连写不等式。' },
          { wrong: 'gets(s);', right: 'fgets(s, sizeof(s), stdin);', why: 'gets 不限制长度、已被标准移除，容易越界；fgets 更安全，但记得它把换行符也读进来了。' }
        ],
        exam: {
          q: '输入一行字符（可能含空格，长度不超过 80），分别统计英文字母、数字、空格和其他字符的个数，依次输出，用空格分隔。',
          input: 'a1 B!',
          solution: '#include <stdio.h>\n\nint main(void) {\n    char s[100];\n    int letter = 0, digit = 0, space = 0, other = 0;\n    fgets(s, sizeof(s), stdin);\n    for (int i = 0; s[i] != \'\\0\'; i++) {\n        char c = s[i];\n        if (c == \'\\n\') continue;\n        if ((c >= \'a\' && c <= \'z\') || (c >= \'A\' && c <= \'Z\')) letter++;\n        else if (c >= \'0\' && c <= \'9\') digit++;\n        else if (c == \' \') space++;\n        else other++;\n    }\n    printf("%d %d %d %d\\n", letter, digit, space, other);\n    return 0;\n}',
          output: '2 1 1 1',
          explain: 'fgets 会把行尾的 \\n 一起收进数组，所以必须跳过 \\n，否则它会被算进「其他字符」。'
        },
        checks: ['我给字符串数组多留了 1 格放 \\0', '我知道字符用单引号、字符串用双引号', '我会手写 strlen 遍历到 \\0', '我知道比较字符串内容要用 strcmp'],
        exercises: ['w7-strlen', 'w7-palindrome', 'w7-reverse-str', 'w5-count', 'w7-streq', 'w7-word-count', 'w3-char-type'],
        knowledge: ['k-char', 'k-string', 'k-string-lib', 'k-char-io']
      },

      {
        id: 'c-function',
        title: '函数与递归',
        subtitle: '把大问题拆小；递归是「自己调用自己」',
        icon: 'code',
        priority: '高频',
        mins: 30,
        analogy: '函数像一道工序：给它原料（参数），它按步骤加工，最后交出成品（返回值）。普通的值传递只给了它「复印件」，你在工序里改复印件，原件不会变；想改原件就得给地址（指针）。',
        why: '编程大题常要求「写函数完成某功能」，选择题和读程序题爱考值传递、局部变量、static 和递归调用过程。',
        points: [
          { h: '函数的三段：声明、定义、调用', text: '函数写在 main 后面时，前面要先写一条原型声明，否则 main 不认识它。返回值类型要和 return 的内容一致；void 函数不返回值。', code: '#include <stdio.h>\n\nint add(int a, int b);          /* 原型声明 */\n\nint main(void) {\n    printf("%d\\n", add(3, 5));\n    return 0;\n}\n\nint add(int a, int b) { return a + b; }' },
          { h: '值传递改不了外面的变量', text: '调用 swap(a, b) 时，形参 x、y 只是 a、b 的副本；在 swap 里交换 x、y，main 里的 a、b 纹丝不动。要真的交换，必须传地址 &a、&b。', code: 'void swap(int *x, int *y) {\n    int t = *x; *x = *y; *y = t;\n}\n/* 调用：swap(&a, &b); */' },
          { h: '递归三要素：出口 + 缩小 + 自己调自己', text: '没有出口就是无限套娃（栈溢出）。写递归先写 if (最小情况) return ...; 再写「把问题变小一点」那一句。', code: 'int fact(int n) {\n    if (n <= 1) return 1;   // 出口\n    return n * fact(n - 1); // 缩小\n}' },
          { h: 'static 局部变量会记住上次的值', text: '普通局部变量每次调用函数都重新创建；static 变量只在第一次初始化，之后一直保留，常用来统计「被调用了几次」。', code: 'void count(void) {\n    static int c = 0;\n    c++;\n    printf("%d\\n", c);  // 1, 2, 3...\n}' }
        ],
        template: {
          title: '万能起手式：写一个求阶乘的函数',
          code: '#include <stdio.h>\n\nint fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    printf("%d\\n", fact(n));\n    return 0;\n}',
          note: '递归题先确定「n 最小到几能直接给答案」，再写 f(n) 与 f(n-1) 的关系；能用循环写时，循环通常更省内存。'
        },
        pitfalls: [
          { wrong: 'void swap(int x, int y) { int t=x; x=y; y=t; }', right: 'void swap(int *x, int *y) { ... } 并传 &a, &b', why: '值传递只改副本，这是期末最经典的陷阱题。' },
          { wrong: 'int fact(int n) { return n * fact(n-1); }', right: '先写 if (n <= 1) return 1;', why: '缺少递归出口，程序会一直调用自己直到崩溃。' },
          { wrong: '函数定义在 main 后面且未声明', right: '在 main 前加原型声明，或把函数整个写到 main 前面', why: 'C 从上往下编译，main 里遇到没见过的函数名会报错。' },
          { wrong: 'int f() { return; }', right: 'void f() { return; } 或 int f() { return 0; }', why: '返回类型是 int 就必须 return 一个整数；void 函数才可以直接 return;。' }
        ],
        exam: {
          q: '写一个函数 isPrime(int n) 判断 n 是否为素数（是返回 1，否返回 0），在 main 中读入 n 并输出 Yes 或 No。',
          input: '25',
          solution: '#include <stdio.h>\n\nint isPrime(int n) {\n    if (n < 2) return 0;\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) return 0;\n    }\n    return 1;\n}\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    printf("%s\\n", isPrime(n) ? "Yes" : "No");\n    return 0;\n}',
          output: 'No',
          explain: '函数在找到因子时可以立刻 return 0，不用等循环结束；把 n<2 单独挡掉，逻辑更严谨。'
        },
        checks: ['我知道值传递改不了 main 里的变量', '我写递归会先写出口', '我记得函数放 main 后面要先声明', '我知道 static 局部变量会保留上次的值'],
        exercises: ['w6-prime-func', 'w6-fact', 'w6-swap-func', 'w6-scope', 'w6-rec-trace', 'w6-static'],
        knowledge: ['k-function', 'k-scope', 'k-recursion', 'k-storage']
      },

      {
        id: 'c-pointer',
        title: '指针入门：地址与解引用',
        subtitle: '最容易晕，但抓住 & 和 * 就通了',
        icon: 'target',
        priority: '必考',
        mins: 35,
        analogy: '把内存想成一栋宿舍楼：变量是「房间里放的东西」，地址是「门牌号」。&a 是查 a 的门牌号；int *p = &a; 是把门牌号抄在纸条 p 上；*p 是按纸条找到房间、取（或改）里面的值。',
        why: '指针是 C 语言的招牌，期末几乎必出 1～2 道题：指针交换、指针遍历数组、选择题问 *p++ 的含义。',
        points: [
          { h: '两个符号各管一件事', text: '& 取地址（变量 → 门牌号）；* 解引用（门牌号 → 房间里的内容）。定义 int *p; 时星号表示「p 是个指向 int 的指针」，不是乘号。', code: 'int a = 10;\nint *p = &a;      // p 存的是 a 的地址\nprintf("%d\\n", *p); // 10：按地址取出 a 的值\n*p = 20;          // 改的是 a 本身\nprintf("%d\\n", a); // 20' },
          { h: '指针怎么改外面的变量', text: '想让函数修改 main 里的 a，就传 &a，函数用 int *x 接收，改 *x 而不是改 x。', code: 'void inc(int *p) { (*p)++; }\n/* main 里 inc(&a); 执行后 a 加 1 */' },
          { h: '数组名就是首元素地址', text: '对数组 a，a 等价于 &a[0]；a + i 指向 a[i]；所以 *(a + i) 就是 a[i]。指针和数组下标可以互相转换。', code: 'int a[5] = {1, 2, 3, 4, 5};\nint *p = a;\nprintf("%d %d\\n", a[2], *(p + 2)); // 都是 3' },
          { h: '指针移动一步，跨过「一个元素」的大小', text: 'int *p 加 1 跳 4 字节（一个 int），char *p 加 1 跳 1 字节。所以指针类型决定了它怎么走、怎么解释取出来的数据。', code: 'for (int *p = a; p < a + 5; p++)\n    printf("%d ", *p);' }
        ],
        template: {
          title: '万能起手式：用指针遍历数组求和',
          code: '#include <stdio.h>\n\nint main(void) {\n    int a[100], n, sum = 0;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int *p = a; p < a + n; p++) sum += *p;\n    printf("%d\\n", sum);\n    return 0;\n}',
          note: '指针交换模板：void swap(int *x, int *y){ int t=*x; *x=*y; *y=t; }，调用时一定写 swap(&a, &b)。'
        },
        pitfalls: [
          { wrong: 'int *p; *p = 10;', right: 'int a; int *p = &a; *p = 10;', why: 'p 没初始化时指向随机地址，往里写值可能直接破坏程序，这叫「野指针」。' },
          { wrong: 'void f(int *p) { p++; }  // 想改调用处的指针', right: 'void f(int **p) 或用返回值传回', why: 'p 本身也是副本，改 p 只改了副本；要改 p 指向的内容才写 *p = ...。' },
          { wrong: '*p++ 当成 (*p)++', right: '记住：*p++ 等价于 *(p++)', why: '后缀 ++ 优先级比 * 高：先取出 *p 的值，再让 p 指向下一个元素。想给值加 1 要写 (*p)++。' },
          { wrong: 'int a[5]; a++;', right: '用指针变量 int *p = a; p++;', why: '数组名是地址常量，不能自增或被赋值。' }
        ],
        exam: {
          q: '输入两个整数 a、b，写一个函数 swap 用指针把它们交换后输出（先输出交换后的 a，再输出 b，空格分隔）。',
          input: '3 8',
          solution: '#include <stdio.h>\n\nvoid swap(int *x, int *y) {\n    int t = *x;\n    *x = *y;\n    *y = t;\n}\n\nint main(void) {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    swap(&a, &b);\n    printf("%d %d\\n", a, b);\n    return 0;\n}',
          output: '8 3',
          explain: '传 &a、&b 把地址给函数；函数里 *x 和 *y 才代表 main 里的 a 和 b，交换的是「房间里的值」。'
        },
        checks: ['我能说清 &a 和 *p 的区别', '我知道数组名 a 等价于 &a[0]', '我知道 *(a+i) 就是 a[i]', '我不写未初始化的指针'],
        exercises: ['w7-pointer', 'w6-swap-func', 'w7-upper-ptr', 'w7-sum-ptr'],
        knowledge: ['k-pointer', 'k-pointer-array', 'k-pointer-op']
      },

      {
        id: 'c-struct',
        title: '结构体：把相关数据打包',
        subtitle: '一个学生有学号、姓名、成绩，放一起更好管',
        icon: 'layers',
        priority: '高频',
        mins: 25,
        analogy: '结构体就像一张「学生登记表」的空白模板：表格里规定了有哪些栏（学号、姓名、成绩），每填一张就是一个学生。数组则是把很多张这样的表按顺序订在一起。',
        why: '期末大题常出「学生成绩排序 / 找最高分 / 复数求和」，考结构体定义、成员访问、结构体数组与结构体指针。',
        points: [
          { h: '定义类型，再定义变量', text: 'struct Student { ... }; 只是造了张「空白表格」，不占内存；struct Student s; 才是真正填一张表。', code: 'struct Student {\n    int id;\n    char name[20];\n    double score;\n};\nstruct Student s = {1, "Tom", 88.5};' },
          { h: '普通变量用点，指针用箭头', text: 's.score 访问 s 的成绩；如果 p 是指向结构体的指针（struct Student *p = &s;），就写 p->score。（*p).score 也行，但 -> 更简洁。', code: 'struct Student *p = &s;\nprintf("%s %.1f\\n", p->name, p->score);' },
          { h: '结构体数组：一批记录', text: 'struct Student stu[50]; 可以存 50 个学生。排序时交换的是「整条记录」，用一个临时 struct Student t 承接。', code: 'struct Student t = stu[i];\nstu[i] = stu[j];\nstu[j] = t;' },
          { h: '字符串成员要用 strcpy', text: 'name 是字符数组，不能写 s.name = "Tom";，要 #include <string.h> 后用 strcpy(s.name, "Tom");。', code: '#include <string.h>\nstrcpy(s.name, "Tom");' }
        ],
        template: {
          title: '万能起手式：读 n 个学生，找成绩最高者',
          code: '#include <stdio.h>\n\nstruct Student {\n    int id;\n    char name[20];\n    double score;\n};\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    struct Student s[50], best;\n    for (int i = 0; i < n; i++)\n        scanf("%d %19s %lf", &s[i].id, s[i].name, &s[i].score);\n    best = s[0];\n    for (int i = 1; i < n; i++)\n        if (s[i].score > best.score) best = s[i];\n    printf("%d %s %.1f\\n", best.id, best.name, best.score);\n    return 0;\n}',
          note: '%19s 限制最多读 19 个字符，给 name[20] 留一个 \\0 的位置；读入 name 时不加 &。'
        },
        pitfalls: [
          { wrong: 's.name = "Tom";', right: 'strcpy(s.name, "Tom");', why: '数组名是常量地址，不能被赋值；复制字符串内容要用 strcpy。' },
          { wrong: 'p.score  // p 是指针', right: 'p->score', why: 'p 里存的是地址，要先解引用才能访问成员；-> 就是「先解引用再取成员」的简写。' },
          { wrong: 'scanf("%lf", s[i].score);', right: 'scanf("%lf", &s[i].score);', why: 'score 是 double 成员，读入仍需取地址；但 name 是数组，不加 &。' },
          { wrong: 'struct Student s; 忘了 typedef 就写 Student s;', right: 'struct Student s; 或 typedef struct { ... } Student;', why: '不加 typedef 时类型名是 struct Student，不能省略 struct。' }
        ],
        exam: {
          q: '用结构体表示复数（实部 real、虚部 imag，均为整数），输入两个复数的实部与虚部，输出它们的和，格式为「实部+虚部i」（虚部为负时直接输出如 3-2i）。',
          input: '1 2 3 -5',
          solution: '#include <stdio.h>\n\nstruct Complex {\n    int real;\n    int imag;\n};\n\nint main(void) {\n    struct Complex a, b, c;\n    scanf("%d %d %d %d", &a.real, &a.imag, &b.real, &b.imag);\n    c.real = a.real + b.real;\n    c.imag = a.imag + b.imag;\n    printf("%d%+di\\n", c.real, c.imag);\n    return 0;\n}',
          output: '4-3i',
          explain: '%+d 会让非负数带 + 号、负数自带 - 号，正好符合复数书写习惯，省掉一个 if 判断。'
        },
        checks: ['我能定义 struct 类型并声明变量', '我知道普通变量用 . 、指针用 ->', '我知道字符串成员用 strcpy', '我会用结构体数组保存多条记录'],
        exercises: ['w8-struct', 'w8-student', 'w8-complex', 'w8-struct-max'],
        knowledge: ['k-struct']
      },

      {
        id: 'c-file',
        title: '文件读写',
        subtitle: '把数据存进磁盘，再从磁盘读回来',
        icon: 'download',
        priority: '高频',
        mins: 20,
        analogy: '文件像一本借来的笔记本：fopen 是「借本子并翻开」（要确认真的借到了），fprintf / fscanf 是往本子上写、从本子上读，fclose 是「合上并还回去」。不还会丢内容。',
        why: '文件题通常是送分题，格式固定：打开 → 判断是否为 NULL → 读写 → 关闭。只要模板背熟，基本不会失分。',
        points: [
          { h: '三步固定流程', text: '用 FILE *fp 接住 fopen 的返回值；一定判断 fp == NULL（打不开就别继续读写）；结束后 fclose(fp)。', code: 'FILE *fp = fopen("data.txt", "w");\nif (fp == NULL) return 1;\nfprintf(fp, "%d\\n", 10);\nfclose(fp);' },
          { h: '打开模式要记牢', text: '"r" 只读（文件必须已存在）；"w" 只写（文件不存在就新建，存在就清空！）；"a" 追加（在末尾接着写）；"r+" 读写。', code: 'fopen("a.txt", "r");   // 读\nfopen("a.txt", "w");   // 覆盖写\nfopen("a.txt", "a");   // 追加写' },
          { h: '读写函数和标准输入输出很像', text: 'fprintf(fp, ...) 比 printf 多一个 fp；fscanf(fp, ...) 比 scanf 多一个 fp，变量前照样要 &；fgets(buf, n, fp)、fputs(s, fp) 同理。', code: 'int x;\nfscanf(fp, "%d", &x);\nfprintf(fp, "%d\\n", x * 2);' },
          { h: '读到文件末尾', text: '用 fscanf 返回值判断是否读到：fscanf(fp, "%d", &x) == 1 表示成功读到一个整数；读不到就退出循环。', code: 'while (fscanf(fp, "%d", &x) == 1) sum += x;' }
        ],
        template: {
          title: '万能起手式：写入几个数，再读回来求和',
          code: '#include <stdio.h>\n\nint main(void) {\n    FILE *fp = fopen("data.txt", "w");\n    if (fp == NULL) return 1;\n    for (int i = 1; i <= 3; i++) fprintf(fp, "%d\\n", i * 10);\n    fclose(fp);\n\n    fp = fopen("data.txt", "r");\n    if (fp == NULL) return 1;\n    int x, sum = 0;\n    while (fscanf(fp, "%d", &x) == 1) sum += x;\n    fclose(fp);\n    printf("%d\\n", sum);\n    return 0;\n}',
          note: '写完必须 fclose 再用 "r" 打开，否则内容可能还留在缓冲区里没真正落盘。'
        },
        pitfalls: [
          { wrong: 'FILE *fp = fopen("data.txt", "r");  // 不判 NULL', right: 'if (fp == NULL) return 1;', why: '文件不存在或路径不对时 fopen 返回 NULL，直接读写会崩溃。' },
          { wrong: '想追加却用 "w"', right: '用 "a"', why: '"w" 会把原文件清空，之前写的数据全没了。' },
          { wrong: 'fscanf(fp, "%d", x);', right: 'fscanf(fp, "%d", &x);', why: '和 scanf 一样，普通变量要取地址。' },
          { wrong: '读写完不 fclose', right: '每次打开都配对一次 fclose', why: '不关闭可能导致写入内容丢失，也浪费系统资源。' }
        ],
        exam: {
          q: '把 1 到 10 写入文件 data.txt（每行一个数），再读回来统计其中偶数的个数并输出。',
          input: '（无输入）',
          solution: '#include <stdio.h>\n\nint main(void) {\n    FILE *fp = fopen("data.txt", "w");\n    if (fp == NULL) return 1;\n    for (int i = 1; i <= 10; i++) fprintf(fp, "%d\\n", i);\n    fclose(fp);\n\n    fp = fopen("data.txt", "r");\n    if (fp == NULL) return 1;\n    int x, cnt = 0;\n    while (fscanf(fp, "%d", &x) == 1) {\n        if (x % 2 == 0) cnt++;\n    }\n    fclose(fp);\n    printf("%d\\n", cnt);\n    return 0;\n}',
          output: '5',
          explain: '写用 "w"、读用 "r"，两次打开都要判 NULL、都要 fclose；用 fscanf 的返回值当循环条件，不用事先知道有几个数。'
        },
        checks: ['我知道 fopen 要判断 NULL', '我分得清 "r" / "w" / "a"', '我记得写和读之间要 fclose', '我知道 fscanf 变量前也要 &'],
        exercises: ['w8-file', 'w8-file-even'],
        knowledge: ['k-file']
      },

      {
        id: 'c-exam',
        title: '读程序、运算符与考场保命',
        subtitle: '选择题、填空题、输出预测题的通用解法',
        icon: 'bulb',
        priority: '提分',
        mins: 25,
        analogy: '读程序题不是「猜」，是当一回人肉计算机：拿张草稿纸，画一个表格记录每个变量在每一行的值，一行一行往下走，别凭感觉跳步。',
        why: '试卷里选择题、填空题、输出预测题往往占 30～40 分，靠的不是写大程序，而是运算符优先级、自增自减、宏展开、static 这几个小知识点。',
        points: [
          { h: '输出预测三步法', text: '① 从 main 第一行开始，给每个变量写初值；② 每执行一行就更新草稿纸上的值；③ 特别注意循环最后一次的条件判断和 printf 里的格式符。', code: 'int i = 0;\nwhile (i < 3) {\n    i++;\n    printf("%d ", i);\n}\n/* 草稿：i=0→1 打印 1；1→2 打印 2；2→3 打印 3；3<3 假，结束 */' },
          { h: '++i 与 i++ 的区别', text: '单独写成一句时两者效果一样；放进表达式里：++i 是「先加再用」，i++ 是「先用再加」。', code: 'int a = 3, b;\nb = a++;  // b=3, a=4\nb = ++a;  // a=5, b=5' },
          { h: '逗号表达式取最后一项', text: '(a, b, c) 依次算 a、b、c，整个表达式的值等于最后一项 c 的值。', code: 'int x = (1 + 2, 3 + 4, 5 * 6);\nprintf("%d\\n", x);  // 30' },
          { h: '带参宏一定加括号', text: '宏是「原样替换」，不是函数调用。参数不加括号，遇到乘法就会算错。', code: '#define MAX(a, b) ((a) > (b) ? (a) : (b))\n#define SQUARE(x) ((x) * (x))' },
          { h: '看懂第一条编译报错', text: '报错里的 main.c:5:3 表示「第 5 行第 3 列附近」。本站在编译失败时会把常见英文报错翻成中文并支持点一下跳到对应行，别慌。', code: 'main.c:5:3: error: expected \';\' before \'return\'\n// 意思：第 5 行附近少了分号，回去看上一行结尾' }
        ],
        template: {
          title: '万能起手式：人肉运行草稿纸',
          code: '#include <stdio.h>\n\nint main(void) {\n    int a = 1, b = 2;\n    a = a + b;   /* a=3, b=2 */\n    b = a - b;   /* a=3, b=1 */\n    a = a - b;   /* a=2, b=1 */\n    printf("%d %d\\n", a, b);  /* 输出 2 1 */\n    return 0;\n}',
          note: '遇到嵌套循环或递归，把每一层/每一轮写成一行，不要靠脑子「一次想明白」。'
        },
        pitfalls: [
          { wrong: '#define SQUARE(x) x * x  然后 SQUARE(1+2)', right: '#define SQUARE(x) ((x) * (x))', why: '不加括号会被替换成 1+2*1+2 = 5，而不是 9。' },
          { wrong: '以为 static 变量每次调用都重新变回 0', right: 'static 只在第一次初始化，之后保留上次的值', why: '读程序题最爱考这个：static int x = 0; 连续调用三次会依次输出 1、2、3。' },
          { wrong: 'switch 里漏 break', right: '每个 case 末尾写 break（除非题目故意考穿透）', why: '没有 break 会继续执行后面所有 case 的语句。' },
          { wrong: '把 = 和 ==、&& 和 & 混用', right: '判断用 == 和 &&，赋值用 =，位运算才是单个 &', why: '单个 & 是按位与，不是逻辑与；虽然有时结果碰巧一样，但语义完全不同。' }
        ],
        exam: {
          q: '写出下面程序的输出（提示：注意 static 与循环次数）。',
          input: '（无输入）',
          solution: '#include <stdio.h>\n\nvoid f(void) {\n    static int x = 0;\n    x++;\n    printf("%d ", x);\n}\n\nint main(void) {\n    for (int i = 0; i < 3; i++) f();\n    return 0;\n}',
          output: '1 2 3 ',
          explain: 'x 是 static 局部变量，只在第一次进入 f 时初始化为 0；三次调用分别把 x 加到 1、2、3 并打印。'
        },
        checks: ['我会用草稿纸一行一行推输出', '我能分清 ++i 和 i++', '我知道逗号表达式取最后一项', '我知道带参宏要加括号', '我知道 static 变量会保留值'],
        exercises: ['w3-output', 'w4-break', 'w2-comma', 'w6-macro', 'w6-static', 'w6-rec-trace', 'w2-algo'],
        knowledge: ['k-debug', 'k-preprocess', 'k-storage', 'k-comma', 'k-inc', 'k-algorithm']
      }
    ],

    cheats: [
      {
        id: 'cheat-format',
        title: '格式符速查',
        desc: '写 printf / scanf 前先看一眼，最不容易丢分',
        rows: [
          ['%d', 'int 整数'],
          ['%f', 'float（printf 打印 double 也可用）'],
          ['%lf', 'double 在 scanf 中必须用 %lf'],
          ['%c', '单个字符 char'],
          ['%s', '字符串（字符数组，不加 &）'],
          ['%p', '指针地址'],
          ['%.2f', '保留 2 位小数'],
          ['%-8d', '左对齐、占 8 格（默认右对齐）'],
          ['%08d', '不足 8 位前面补 0'],
          ['%%', '打印一个 % 号']
        ]
      },
      {
        id: 'cheat-func',
        title: '常用头文件与函数',
        desc: '忘了引头文件会直接编译报错',
        rows: [
          ['stdio.h', 'printf、scanf、getchar、putchar、fgets、puts、fopen、fclose、fprintf、fscanf'],
          ['string.h', 'strlen、strcpy、strncpy、strcat、strcmp、strchr、memset'],
          ['math.h', 'sqrt、pow、fabs、ceil、floor（链接时可能需要 -lm）'],
          ['stdlib.h', 'malloc、free、rand、srand、atoi、exit'],
          ['time.h', 'time(NULL) 常配 srand 做随机种子']
        ]
      },
      {
        id: 'cheat-op',
        title: '运算符优先级（记常用的就够）',
        desc: '不确定就加括号，括号永远最保险',
        rows: [
          ['()  []  ->  .', '括号、下标、成员访问（最高）'],
          ['!  ++  --  &  *  sizeof', '单目：取反、自增、取地址、解引用'],
          ['*  /  %', '乘除取余'],
          ['+  -', '加减'],
          ['<  <=  >  >=', '关系比较'],
          ['==  !=', '相等判断'],
          ['&&', '逻辑与'],
          ['||', '逻辑或'],
          ['?:', '三目条件'],
          ['=  +=  -=  *=', '赋值（最低）']
        ]
      },
      {
        id: 'cheat-pair',
        title: '数组 / 字符串 / 指针对照',
        desc: '这几组关系搞清楚，指针题就通了一半',
        rows: [
          ['a[i]', '等价于 *(a + i)'],
          ['a', '数组首元素地址，等价于 &a[0]，不能 a++'],
          ['&a[i]', '等价于 a + i'],
          ['int *p = a', 'p 指向 a[0]，可以 p++'],
          ['*p++', '等价于 *(p++)：先取值，再移动指针'],
          ['(*p)++', 'p 指向的值加 1，指针不动'],
          ['字符串长度', 'strlen(s) 不含末尾 \\0，char s[n] 最多存 n-1 个字符'],
          ['字符串比较', 'strcmp(a, b) == 0 表示相等，不能用 a == b']
        ]
      },
      {
        id: 'cheat-escape',
        title: '常用转义字符与文件模式',
        desc: '打印格式和文件打开方式一览',
        rows: [
          ['\\n', '换行'],
          ['\\t', '横向制表符（对齐输出）'],
          ['\\0', '字符串结束标记'],
          ['\\\\', '打印一个反斜杠'],
          ['\\"', '打印一个双引号'],
          ['fopen "r"', '只读，文件必须存在'],
          ['fopen "w"', '只写，清空或新建'],
          ['fopen "a"', '追加写，不清空原内容'],
          ['fopen "r+"', '可读可写，文件必须存在']
        ]
      }
    ],

    papers: [
      {
        id: 'paper-base',
        title: '保底卷 · 基础题',
        desc: '覆盖输入输出、分支、循环、数组、字符串与文件，时间紧先做这一套。',
        badge: '必做',
        exercises: ['w1-hello', 'w1-scanf', 'w2-grade', 'w2-leap', 'w4-sum', 'w4-prime', 'w5-array-sum', 'w5-bubble', 'w7-strlen', 'w8-file']
      },
      {
        id: 'paper-up',
        title: '提分卷 · 综合题',
        desc: '加入分段计费、二分、递归、指针与结构体，适合想稳拿高分。',
        badge: '提分',
        exercises: ['w3-taxi', 'w4-9x9', 'w5-binary', 'w6-fact', 'w6-swap-func', 'w7-palindrome', 'w7-streq', 'w8-student', 'w8-struct-max', 'w8-file-even']
      },
      {
        id: 'paper-mock',
        title: '全真模拟卷 · 混合题型',
        desc: '选择、填空、输出预测与编程混合，按真实试卷节奏练一遍。',
        badge: '模拟',
        exercises: ['w1-printf', 'w2-char', 'w3-output', 'w4-break', 'w4-loop', 'w6-scope', 'w6-macro', 'w7-pointer', 'w8-struct', 'w4-chicken', 'w5-count', 'w8-complex']
      }
    ],

    finalCheck: [
      { group: '交卷前 10 秒扫一眼', items: ['每个语句末尾有没有英文分号 ;', '所有引号、括号、大括号是否配对（全用英文半角）', 'scanf 的普通变量前有没有 &', 'if 里判断相等写的是 == 不是 =', '数组下标是不是从 0 开始、有没有等于数组长度'] },
      { group: '运行不对时按这个顺序查', items: ['先看编译报错的行号，常常是它上一行少了分号', 'printf 加一行打印中间变量，看哪一步开始不对', '检查循环初值、结束条件、步长有没有写反', '字符串留没留 \\0 的位置，fgets 有没有跳过 \\n', '文件打开后判没判 NULL、写完有没有 fclose'] },
      { group: '考场心态', items: ['先做会做的题，别在一道卡壳的题上耗光时间', '大题先写 main 框架和输入输出，再补中间逻辑', '机试允许的话，交卷前一定跑一遍样例输入'] }
    ]
  };
})();
