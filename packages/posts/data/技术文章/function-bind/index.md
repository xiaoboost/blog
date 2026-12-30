---
title: 闭包真比 bind 快 14 倍吗？
pathname: posts/function-bind
create: 2016/06/08
update: 2026/12/30
description: 写矩阵求解器的时候，把 bind 换成了闭包，速度快了不少。为了弄明白这件事，我写了个小实验，又从头翻了一遍规范。十年后，我把两段代码换了个位置。
tags: [前端技术, JavaScript]
---

这个东西是我偶然想到的。之前在写矩阵求解器的时候，给每个元素封装了很多接口，其中一个是某种特殊的运算，这个运算根据元素不同，内部的参数也不同。最开始直接用 `bind` 绑定参数，那速度简直太惨了，后来经人提醒换成了闭包，效果才比较能接受。于是我就有了探究 `bind` 方法的想法。
JavaScript 中的函数也是值，当然也可以到处传递。经常会有这样的需求，根据不同情况生成不同的函数，函数的主体结构是一样的，只是内部有些参数不同。
实现这样的需求并不难。比如我要在函数中使用一个对象，可以用闭包把它保存下来，也可以用 `bind` 将它绑定为函数的 `this`。

# 实验

先做个简单的实验。

```javascript
function func(method) {
    var obj = { "name": 1 };

    if (method === 1) {
        return (function (i) {
            obj.name = i;
        });
    } else if (method === 2) {
        return (function (i) {
            this.name = i;
        }.bind(obj));
    }
}

function test(func) {
    let i;
    for (i = 0; i < 10000000; i++) {
        func(i);
    }
}

console.time('Closure');
test(func(1));
console.timeEnd('Closure');

console.time('Bind');
test(func(2));
console.timeEnd('Bind');

// Closure: 6.058ms
// Bind: 86.811ms
```

每次调用 `func` 都会创建一个对象 `obj`。当 `method === 1` 的时候，返回一个直接操作 `obj` 的函数。当 `method === 2` 的时候，返回一个操作 `this` 的函数，而这个函数将绑定 `obj` 为它的 `this`。
结果差异非常显著。由于电脑性能的不同，在不同电脑上运行的结果可能会有差异，但是这个近14倍的差距确是毋容置疑的。

> **2026 年补记**　上面是我当年的测试结果和原话。至于这句“毋容置疑”，先把两段计时的代码换个位置试试。[复测结果](#2026%20年重读)放在了文末。

到底是什么造成了这样的差距？

# 函数调用

调用一个函数，实际上就是去执行这个函数对象内置的 `[[Call]]` 方法。[ES6 规范里普通函数的调用过程](https://262.ecma-international.org/6.0/#sec-ecmascript-function-objects-call-thisargument-argumentslist)写了好长一串，拿上面的例子来说，其实很简单。

1. 保存调用者的执行上下文，给要运行的函数准备一个新的执行上下文。
2. 绑定当前函数的 `this`。
3. 运行函数体，取得运行结果。
4. 回到调用者那里。这里两个函数都没写 `return`，正常执行完毕，返回的就是 `undefined`。

我们都知道，`bind` 能给函数指定一个 `this`。上文中我们也看到，普通函数调用也是要绑定 `this` 的，那么我们先看看它是如何在运行时绑定 `this` 的。
在上述步骤中，绑定 `this` 的是 [OrdinaryCallBindThis](https://262.ecma-international.org/6.0/#sec-ordinarycallbindthis) 这个函数。这里就比较复杂了，变量也比较多，咱们挨个来。
`thisMode` 来自函数内部的 `[[ThisMode]]`，它代表着函数内 `this` 的取值方式，一共有三个取值。

- `lexical`，比如箭头函数，它自己不绑定 `this`，用到的时候往外层找。
- `strict`，传进来的 `thisArgument` 是什么，`this` 就是什么。
- `global`，如果传进来的是 `null` 或者 `undefined`，就用这个函数所属环境的全局 `this` 值。如果传进来的是数字、字符串之类的原始值，就把它包装成对象。

`calleeContext` 是这个函数的执行上下文，`localEnv` 是其中的词法环境。在后两种情况下，最后会把得到的 `thisValue` 绑定到这个环境的记录 `envRec` 中。
说了这么一大堆，上面的 `obj` 本身就是个对象，交给后两种普通函数，拿到的也就还是这个对象。

# bind 方法

那么，我们现在再来看看 [Function.prototype.bind](https://262.ecma-international.org/6.0/#sec-function.prototype.bind) 都做了什么。

```javascript
function setName(i) {
    this.name = i;
}

var obj = {};
var set = setName.bind(obj);
```

在调用 `bind` 的时候，`bind` 自己的 `this` 是 `setName`，而我们希望以后调用 `set` 的时候，`setName` 里面的 `this` 是 `obj`。这两个 `this` 可别弄混了。

`bind` 在这里创建并返回了个新的函数。它还要给这个新函数设置 `length` 和 `name`，比如这里 `set.name` 就是 `"bound setName"`。我们感兴趣的是构造这个新函数的方法 [BoundFunctionCreate](https://262.ecma-international.org/6.0/#sec-boundfunctioncreate)。
新函数和原函数有相同的原型（`[[Prototype]]`），不过它有自己的一套 `[[Call]]`，还多了三个内部槽。把上面的例子代进去就清楚了。

- `[[BoundTargetFunction]]`，绑定的目标函数，也就是 `setName`。
- `[[BoundThis]]`，绑定的 `this`，也就是 `obj`。
- `[[BoundArguments]]`，预先绑定的参数。上面只传了 `obj`，所以这里是个空列表。

这个新函数在规范中的名字叫 [bound function](https://262.ecma-international.org/6.0/#sec-bound-function-exotic-objects)。好直白……绑定函数……

# 绑定函数的调用

既然有了自己的一套 `[[Call]]`，那么这个新的 `[[Call]]` 又是什么样的呢？

```javascript
set(1);
console.log(obj.name); // 1
```

先把刚才保存的三个值取出来，把预先绑定的参数放在前面，调用时输入的参数放在后面，拼成一个新的参数列表。然后就调用了 `Call(target, boundThis, args)`。在这里也就是拿 `obj` 当 `this`，把 `1` 传给 `setName`。
这个 [Call](https://262.ecma-international.org/6.0/#sec-call) 是 JavaScript 内部的抽象操作，并没有对外暴露。它检查目标能不能调用，然后就去调用目标的 `[[Call]]`。这个目标就是原来我们绑定的那个函数，这里就又回到普通函数调用那里了。

# 2016 年的结论

顺着规范绕了这么一圈，我当时在文章最后写道——

> 也就是说`bind`方法生成的函数最后在调用的时候，比普通的函数调用多了2个步骤。那么它比闭包的函数速度慢也确实是理所当然的。

# 2026 年重读

我把开头的代码复制下来跑了一遍。嗯，闭包快。
然后把从 `console.time('Bind')` 开始的三行剪切下来，粘贴到 `console.time('Closure')` 前面。
嗯，`bind` 快。

这次用的是 Windows 下的 Node.js 24.15.0。每次都重新启动一个 Node 进程，两种顺序各跑了七次，取各自的中位数。单位是毫秒。

| 先测哪个 | 闭包 | bind |
| --- | ---: | ---: |
| 闭包 | 7.291 | 62.316 |
| bind | 48.261 | 6.905 |

十四次，谁先跑谁快。
两段代码共用一个 `test`，里面一千万次调用都在同一行 `func(i)` 上。等轮到第二个函数，这行代码已经拿另一个函数跑过一千万次了。光是换个顺序就能把结果整个倒过来，这个实验哪能分得出闭包和 `bind` 到底谁快。至于规范里多写了几步，也算不出引擎实际要花多长时间。
十年前的我，连 `this` 是怎么绑到 `envRec` 上的都翻出来了，愣是没想起来把这三行代码挪个位置。

所以当年那个矩阵求解器到底慢在哪儿呢？
……以后有空再研究吧！
