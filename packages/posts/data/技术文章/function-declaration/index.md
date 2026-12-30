---
title: 函数声明与函数表达式
pathname: posts/function-declaration
create: 2016/02/18
update: 2026/12/30
description: 给同一个函数起了两个名字，在外面叫 test，在里面叫 ss。假如把 test 改掉，ss 还找得到自己吗？
tags: [前端技术, JavaScript]
---

函数声明和函数表达式，这俩哥们是 JavaScript 初学者非常容易弄混淆的概念。它们虽然都可以用来定义函数，但是它们之间也有些微妙的区别。
它们在代码中通常都是这样的。

```javascript
// 函数声明
function fn1(a) {
    console.log(a);
}

// 函数表达式
var fn2 = function (a) {
    console.log(a);
};
```

- 函数声明直接使用了 `function` 声明并指定函数名称。
- 下面这种写法是先定义了一个函数，然后将这个函数赋值给了一个变量。

这就是一般意义上的函数声明和函数表达式了，但是实际上这并不准确。比如说，假如我并不想把这个函数赋值给谁呢？

# 语法

先来看看 [ES6 规范中函数的定义](https://262.ecma-international.org/6.0/#sec-function-definitions)。只考虑上面这样的普通脚本，函数声明得有个名字，函数表达式的名字则可有可无。模块里还有个例外，`export default function () {}` 可以省略名字。
那么，单独写这么一句行不行？

```javascript
function () {}
```

试试看，语法错误。
函数表达式明明可以是匿名的，怎么到了这里又非得给它起个名字呢？
翻到[表达式语句](https://262.ecma-international.org/6.0/#sec-expression-statement)那一节，会发现有个限制，表达式语句不能以 `function` 开头。上面那个 `function` 写在语句的开头，按函数声明来读，读到 `(` 的时候，函数名哪儿去了？

比如在语句开头使用一元运算符，又比如将它放在 `if` 的条件之中，只要按照规则将它放在应该是表达式的地方，下面这些写法就都是合法的。

```javascript
!function () { /* code */ };
~function () { /* code */ };
-function () { /* code */ };
+function () { /* code */ };

if (function () { /* code */ }) {}
```

这里一个函数都没调用。最后一句 `if` 判断的是那个函数对象本身，条件成立，进了大括号，里面啥都没有……
当然，函数表达式最常见的用法还是 `var test = function () {}`，函数表达式赋值。

# 声明提升

请看下面的两段代码，猜猜看，最后的 `fn2()` 分别会打印出什么？这两段要分开跑，按普通脚本运行，别放在模块的顶层。

```javascript
// A
function fn1() {
    console.log("1");
}
var fn2 = fn1;
function fn1() {
    console.log("2");
}
fn2();
```

```javascript
// B
function fn1() {
    console.log("1");
}
var fn2 = fn1;
fn1 = function () {
    console.log("2");
};
fn2();
```

上面打印出 `2`，下面打印出 `1`。
这两段代码的区别就在于 `fn1` 第二次定义的时候，上面采用的是函数声明，而下面是函数表达式。

我们就盯着中间那句 `var fn2 = fn1` 看好了。轮到它运行的时候，`fn1` 究竟是哪个函数？
在 A 里，还没开始逐句运行，两个同名的函数声明就已经[处理过了](https://262.ecma-international.org/6.0/#sec-globaldeclarationinstantiation)，后面那个生效。所以即便把 `fn2` 的赋值挪到最前面去，得到的依旧是打印 `2` 的那个函数。
在 B 里，下面那句 `fn1 = function () { ... }` 得等到运行到那里才会赋值。此时 `fn2` 早就拿到了打印 `1` 的那个函数。再把 `fn1` 改了，跟 `fn2` 有什么关系呢？

## 赋值之前

再来看下面三段，依旧是各自单独运行。
用函数声明，前后都可以调用。

```javascript
test(); // test

function test() {
    console.log("test");
}

test(); // test
```

换成给 `var` 声明的变量赋值。

```javascript
console.log(typeof test); // "undefined"
test();                   // TypeError

var test = function () {
    console.log("test");
};
```

这回发生了类型错误。`test` 已经有值了，值就是 `undefined`。你要把 `undefined` 当作函数来调用，当然就出错了。

再把 `var` 换成 `let`，别的地方一概不动。

```javascript
console.log(typeof test); // ReferenceError
test();

let test = function () {
    console.log("test");
};
```

这回连第二行都没走到，第一行就报错了。`test` 已经属于这个作用域，但还没初始化，这时读它，哪怕前面加个 `typeof` 也不行。

> **2026 年订正**　这一节原来叫“函数表达式赋值的死区”。当年举的是 `var` 的例子，我把“有个变量，函数还没赋给它”也叫作了死区。上面新加的 `let` 这个例子才涉及[暂时性死区](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/let#暂时性死区)。把右边的函数换成数字 `1` 也一样。

# 函数表达式的匿名与具名

很多人可能都没有注意到这一点，毕竟大多数使用函数表达式赋值的人，通常使用的都是匿名函数。
但是，假如你在使用函数表达式赋值的时候，这个函数是具名的，那么这个函数标识符的作用域是属于哪里的？

```javascript
var test = function ss() {
    console.log("test");
};

ss();
```

来猜猜它的结果如何？
我就不卖关子了，这里会抛出 `ReferenceError`，也就是引用错误。外面压根儿找不到 `ss` 这个名字。

为什么会这样？给函数表达式中的函数加上标识符，这种形式叫作具名函数表达式。翻了一下[函数表达式的求值过程](https://262.ecma-international.org/6.0/#sec-function-definitions-runtime-semantics-evaluation)，会发现它在这里多做了一件事情。
它用 `NewDeclarativeEnvironment` 新建了一个词法环境，嵌套在当前环境里面。在这个新环境中给函数起了个名字，叫 `ss`。函数内部可以顺着作用域找到 `ss`，外面却只能拿到这个函数的值，我们又把这个值赋给了 `test`。

至于这么设计的原因，我觉得可能是为了解决两个问题。

1. 防止函数表达式的标识符污染外部作用域。
2. 让函数内部可以引用自己，比如递归。

# 立即执行函数

常见的立即执行函数有两种写法，很多人对这两种形式到底有什么区别比较感兴趣，我在这里简单说说。

```javascript
(function () { console.log(1); })();
(function () { console.log(2); }());
```

第一种是先把函数表达式用括号括起来，然后在外面调用它。第二种把调用用的那对小括号也一起括进去了。无论哪一种，开头都是个 `(`，也就没有了第一节中匿名函数单独写在行首的问题。
为了验证这点，我当时选用了 `uglify-js`，由它内置的分析器来构建语法树。略掉函数体、源码位置等细节，只看外面这几层，两次看到的都是这么个东西。

```text
Program
└── ExpressionStatement
    └── CallExpression
        ├── callee: FunctionExpression
        └── arguments: []
```

最后都是函数调用。至于用哪种工具、保不保留括号的位置，那是另一回事了。
