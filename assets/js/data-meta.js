/* C·START 基础元数据：分类、周计划、题型 */
(function () {
  const CSTART = (window.CSTART = window.CSTART || {});

  CSTART.CATEGORIES = [
    { id: 'start', name: '起步', color: '#6366f1', icon: 'spark', desc: '程序结构、输出与编译' },
    { id: 'algo', name: '算法与结构', color: '#0891b2', icon: 'map', desc: '算法特性、流程图与结构化' },
    { id: 'data', name: '数据与类型', color: '#0ea5e9', icon: 'layers', desc: '变量、整数、浮点、字符' },
    { id: 'op', name: '运算符', color: '#8b5cf6', icon: 'braces', desc: '算术、关系、逻辑、优先级' },
    { id: 'io', name: '输入输出', color: '#14b8a6', icon: 'terminal', desc: 'scanf、getchar 与缓冲区' },
    { id: 'branch', name: '分支', color: '#f59e0b', icon: 'map', desc: 'if、switch 与条件运算符' },
    { id: 'loop', name: '循环', color: '#ec4899', icon: 'refresh', desc: 'for、while、嵌套与套路' },
    { id: 'array', name: '数组', color: '#10b981', icon: 'list', desc: '批量数据、排序与矩阵' },
    { id: 'func', name: '函数', color: '#3b82f6', icon: 'code', desc: '拆分问题、作用域与递归' },
    { id: 'string', name: '字符串', color: '#06b6d4', icon: 'file', desc: '字符数组与常用字符串函数' },
    { id: 'pointer', name: '指针', color: '#a855f7', icon: 'target', desc: '地址、解引用与指针运算' },
    { id: 'struct', name: '结构体', color: '#f97316', icon: 'layers', desc: '把相关数据打包在一起' },
    { id: 'file', name: '文件', color: '#64748b', icon: 'download', desc: '把数据保存到磁盘' },
    { id: 'debug', name: '调试', color: '#ef4444', icon: 'alert', desc: '读懂报错、定位常见 bug' }
  ];

  CSTART.WEEKS = [
    {
      n: 1,
      title: '开口说话',
      subtitle: '从第一个程序到键盘输入',
      ch: '第1章',
      goal: '能独立写出「输入 → 计算 → 输出」的小程序，读懂编译报错，知道程序 = 算法 + 数据结构。',
      topics: ['k-hello', 'k-printf', 'k-variable', 'k-int', 'k-const', 'k-char', 'k-scanf', 'k-compile', 'k-style', 'k-algorithm'],
      color: '#6366f1'
    },
    {
      n: 2,
      title: '让程序做选择',
      subtitle: '条件、分支、流程图与菜单',
      ch: '第2–3章',
      goal: '先画流程再写代码，用 if / switch 处理多情况，写出带菜单的小工具。',
      topics: ['k-if', 'k-switch', 'k-logic', 'k-assign', 'k-char-io', 'k-ternary', 'k-algorithm-repr', 'k-structured', 'k-comma'],
      color: '#f59e0b'
    },
    {
      n: 3,
      title: '把逻辑写严谨',
      subtitle: '多分支、交换、公式与边界',
      ch: '第2–3章',
      goal: '处理边界值、非法输入与数学公式，养成先判断再计算的习惯。',
      topics: ['k-if', 'k-cast', 'k-float', 'k-operator', 'k-structured'],
      color: '#f97316'
    },
    {
      n: 4,
      title: '让代码重复干活',
      subtitle: 'for / while / 穷举、迭代与嵌套',
      ch: '第3章',
      goal: '用循环完成累加、计数、最值、穷举、迭代与图形打印，并能手工推演循环。',
      topics: ['k-for', 'k-while', 'k-break', 'k-loop-pattern', 'k-inc', 'k-nested', 'k-simulate', 'k-debug'],
      color: '#ec4899'
    },
    {
      n: 5,
      title: '批量处理数据',
      subtitle: '数组、排序、查找与矩阵',
      ch: '第5章',
      goal: '用数组保存一组数据，完成求和、最值、逆序、排序、二分查找与矩阵运算。',
      topics: ['k-array', 'k-array-algo', 'k-sort', 'k-2d', 'k-binary-search', 'k-random', 'k-2d-param'],
      color: '#10b981'
    },
    {
      n: 6,
      title: '把问题拆小',
      subtitle: '函数、栈帧、存储类型与递归',
      ch: '第4章',
      goal: '把大问题拆成小函数，理解值传递与栈帧，掌握存储类型和预处理，能用递归解决问题。',
      topics: ['k-function', 'k-scope', 'k-recursion', 'k-function-trace', 'k-storage', 'k-preprocess'],
      color: '#3b82f6'
    },
    {
      n: 7,
      title: '字符串与指针',
      subtitle: '字符数组、地址与指针运算',
      ch: '第5章',
      goal: '理解字符串以 \\0 结尾，能用指针遍历数组、修改调用者的变量。',
      topics: ['k-string', 'k-string-lib', 'k-pointer', 'k-pointer-array', 'k-pointer-op'],
      color: '#a855f7'
    },
    {
      n: 8,
      title: '组织真实数据',
      subtitle: '结构体与文件',
      ch: '综合',
      goal: '用结构体描述学生、商品等对象，并能把数据写入文件再读回来。',
      topics: ['k-struct', 'k-file'],
      color: '#64748b'
    }
  ];

  CSTART.TYPES = {
    code: { label: '编程题', cls: 'type-code', icon: 'code', action: '写代码并运行' },
    choice: { label: '选择题', cls: 'type-choice', icon: 'target', action: '选出正确答案' },
    fill: { label: '填空题', cls: 'type-fill', icon: 'edit', action: '补全代码' },
    output: { label: '输出预测', cls: 'type-output', icon: 'terminal', action: '写出运行结果' }
  };

  CSTART.LEVELS = ['入门', '基础', '进阶'];
  CSTART.STORAGE_KEY = 'cstart.state.v1';
})();
