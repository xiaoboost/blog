---
title: “简单”的 Promise
pathname: posts/simple-promise
create: 2016/10/20
update: 2026/12/30
description: 每个 then 都会返回一个新的 Promise。只好给它们挨个编上号，不然回调函数到处跑，你根本不知道当前运行的函数是属于哪个实例的。
tags: [前端技术, JavaScript, 异步]
---

Promise 是在 ES6 引入的。它解决了回调金字塔的问题，还能够让我们更好地控制异步程序的流程。但我在使用它的过程中，却总觉得实在是有点难以理解。说是用来解决回调的问题，它本身却又是依赖回调实现的，使用过程中各个函数跳来跳去的，实在是让我感到头晕。
即便是在阅读了规范之后也觉得有点云里雾里，于是乎就决定自己尝试实现一个简单的 Promise，以增进对它的理解。本文就是个人对于 Promise 的笔记。

> **2026 年修订**　这篇用的是 2016 年的长稿。大段的规范摘录换成了链接，补齐了原来漏贴的函数，修了几处错误。为了能和原生的 `Promise` 放在一起跑，下面把自己写的这个叫作 `SimplePromise`。想先看那三张图的，可以直接翻到[运行原理](#运行原理)。

# 简述

在这里我们只考虑实现一个最为简单的 Promise 类，它只有构造函数本身以及 `then` 方法。对照的是 [ES6 规范里 Promise 这一节](https://262.ecma-international.org/6.0/#sec-promise-objects)。
Promise 最为常见的用法就是将异步操作用 `then` 链式调用串联到一起。

```javascript
var p = new Promise(function (resolve) {
    console.log('executor');
    resolve(1);
});

var q = p.then(function (value) {
    console.log(value);
    return value + 1;
});

console.log(p === q);
```

上面的代码依次打印 `executor`、`false` 和 `1`。
有两件事情很容易搞混。第一，传给构造函数的那个函数（`executor`）马上就执行了。传给 `then` 的回调，即便 `p` 已经有结果了，也得等当前这段代码跑完才会执行。
第二，`then` 立即返回了一个**新的** Promise。等到运行回调的时候，`p` 早就有值了，回调返回的 `2` 给谁呢？给 `q`。

这样看起来，它更像是个链表，从第一个 Promise 开始，每个 `then` 都会返回一个新的 Promise，它们一环套一环将所有的回调串联了起来。
有了上述的感性认识，下面我们就来实现一个 Promise 吧。

# 构造函数

先来看看[规范对于构造函数的描述](https://262.ecma-international.org/6.0/#sec-promise-executor)。
开头就有个 `NewTarget`。比如这里用 `new SimplePromise(executor)` 创建实例，在构造函数里，[`new.target`](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/new.target) 指向 `SimplePromise`，`this` 指向刚刚创建的实例。要是把 `new` 漏了，直接调用 `SimplePromise(executor)`，`new.target` 就是 `undefined`。
接下来初始化几个内部属性，再用 `CreateResolvingFunctions` 创建一对函数 `resolve` 和 `reject`。这里创建出来的两个函数非常特殊，至于它们特殊在哪里，我先卖个关子，之后再告诉大家。
最后将这一对函数当作参数输入 `executor`，并运行 `executor`。如果运行出错，那么直接运行 `reject`。

```javascript
function isFunction(func) {
    return typeof func === 'function';
}

function SimplePromise(executor) {
    if (!new.target || !isFunction(executor)) {
        throw new TypeError();
    }

    this.PromiseState = 'pending';
    this.PromiseResult = undefined;
    this.PromiseFulfillReactions = [];
    this.PromiseRejectReactions = [];

    const { resolve, reject } = createResolvingFunctions(this);
    try {
        executor(resolve, reject);
    } catch (e) {
        reject(e);
    }
}
```

在这里，因为 `IsCallable` 方法之后还会陆续用上，所以我把它单独抽了出来，改名字叫 `isFunction`，实际上里面就是简单地用 `typeof` 判断是不是函数。
规范里用两层方括号括起来的东西，我就直接当作属性挂在 `this` 上面了。其中 `PromiseState` 是当前状态，`PromiseResult` 保存最后的值或者出错的原因，`PromiseFulfillReactions` 和 `PromiseRejectReactions` 就是两种回调的队列。

# resolve 和 reject

先来看比较简单的 [RejectPromise](https://262.ecma-international.org/6.0/#sec-rejectpromise)。把出错的原因记下来，状态改成 `rejected`，取出失败时要运行的那一队回调，两条队列就都可以清空了。
[FulfillPromise](https://262.ecma-international.org/6.0/#sec-fulfillpromise) 的逻辑与之类似，同样是取出队列，清空队列属性，状态改变为 `fulfilled`，然后回调加入任务队列异步运行。那这俩干脆就写在一起好了。

```javascript
function enqueueJob(job) {
    queueMicrotask(job);
}

function settle(promise, state, result) {
    const reactions = state === 'fulfilled'
        ? promise.PromiseFulfillReactions
        : promise.PromiseRejectReactions;

    promise.PromiseResult = result;
    promise.PromiseState = state;
    promise.PromiseFulfillReactions = undefined;
    promise.PromiseRejectReactions = undefined;

    for (const reaction of reactions) {
        enqueueJob(function () {
            promiseReactionJob(reaction, result);
        });
    }
}
```

实际上在这个队列里，除了回调，还存着运行完回调以后要用到的东西。所以这里运行任务还是用了个单独的函数来做，这个函数叫 `promiseReactionJob`，它的内容我会在 `then` 那一节说明，大家先记着这个名字就行了。

> 当年我用的是 `setTimeout(job, 0)`。上面这行是 2026 年改用的 `queueMicrotask(job)`，这俩有什么区别，[后面还有个实验](#EnqueueJob)。

那么，`reject` 就调用 `settle` 把状态改为 `rejected`，`resolve` 就调用 `settle` 把状态改为 `fulfilled`，完事？
麻烦就麻烦在 [resolve 的参数](https://262.ecma-international.org/6.0/#sec-promise-resolve-functions)上了。假如我传进去的又是一个 Promise，而且它还没运行完呢？
这时候就得等它。具体的做法是取出它的 `then`，把我们这边的 `resolve` 和 `reject` 交给它。只要是个有可调用的 `then` 方法的对象或者函数就行了，哪怕是自己随手写的一个普通对象。

还有个问题。假如我先 `resolve(一个还在等的 Promise)`，紧跟着又 `reject('出错了')`，哪个算数？
第一次算数。此时 `PromiseState` 明明还是 `pending`，再去检查它有没有变就来不及了。所以这两个函数得合用一个标记 `alreadyResolved`，谁先被调用，谁就把它改成 `true`。

```javascript
function createResolvingFunctions(promise) {
    let alreadyResolved = false;

    function reject(reason) {
        if (alreadyResolved) return;
        alreadyResolved = true;
        settle(promise, 'rejected', reason);
    }

    function resolve(resolution) {
        if (alreadyResolved) return;
        alreadyResolved = true;

        if (resolution === promise) {
            settle(promise, 'rejected', new TypeError());
            return;
        }

        let then;
        if (resolution !== null &&
            (typeof resolution === 'object' || isFunction(resolution))) {
            try {
                then = resolution.then;
            } catch (e) {
                settle(promise, 'rejected', e);
                return;
            }
        }

        if (!isFunction(then)) {
            settle(promise, 'fulfilled', resolution);
            return;
        }

        enqueueJob(function () {
            const next = createResolvingFunctions(promise);
            try {
                Reflect.apply(then, resolution, [next.resolve, next.reject]);
            } catch (e) {
                next.reject(e);
            }
        });
    }

    return { resolve, reject };
}
```

这里有个挺绕的地方。既然我们刚才已经把 `alreadyResolved` 改成了 `true`，再把原来的 `resolve` 和 `reject` 传过去，等对方运行完了，叫谁谁都不理它。
所以在 [PromiseResolveThenableJob](https://262.ecma-international.org/6.0/#sec-promiseresolvethenablejob) 里，又调用了一次 `createResolvingFunctions`。还是原来那个实例，给它新建一对函数，合用一个新的标记。`Reflect.apply` 那一句就是用刚才取出来的 `then`，以 `resolution` 为 `this`，把这两个新函数传进去。

规范把实例记在这两个函数的内部槽里，我在这里用了闭包。嘛……这纯粹是个人习惯问题，总之，不管把这一对函数传到什么地方去，它们操作的依旧是当初那个实例。这也就是上面提过的，所谓“特殊之处”。

# then 方法

主体部分完成之后，我们再来看看 [Promise.prototype.then](https://262.ecma-international.org/6.0/#sec-promise.prototype.then)。
开头的例子里，调用的是 `p.then`，得到的却是个新的 `q`。这个 `q` 是怎么来的？
规范用的是 [NewPromiseCapability](https://262.ecma-international.org/6.0/#sec-newpromisecapability)。定义 Promise 的实例需要输入一个函数，然而在使用 `then` 的时候，我们并没有给这个新实例写过什么 `executor` 啊？
自己给它写一个就行了。还记得构造函数会立即运行 `executor` 吗？正好趁这个时候把新实例的 `resolve` 和 `reject` 拿出来。

```javascript
function newPromiseCapability() {
    const result = {};
    result.promise = new SimplePromise(function (resolve, reject) {
        result.resolve = resolve;
        result.reject = reject;
    });
    return result;
}
```

接下来的 [PerformPromiseThen](https://262.ecma-international.org/6.0/#sec-performpromisethen) 才是整个 `then` 方法的核心。
如果 `p` 的状态是 `pending`，说明前面的任务还没有执行完毕，现在我们还不知道到底要调用哪个回调，所以我们需要将现场保存起来。把成功的回调和 `q` 那一套东西打个包，放进 `p` 的成功队列。失败的回调也来一遍，放进另一个队列。
如果 `p` 已经是 `fulfilled` 或者 `rejected`，那就简单了，选中相应的那个包，直接把运行它的任务排上去。
最后，把 `q` 交出去。

```javascript
SimplePromise.prototype.then = function (onFulfilled, onRejected) {
    const next = newPromiseCapability();
    const fulfillReaction = {
        next,
        handler: isFunction(onFulfilled) ? onFulfilled : value => value
    };
    const rejectReaction = {
        next,
        handler: isFunction(onRejected) ? onRejected : reason => {
            throw reason;
        }
    };

    if (this.PromiseState === 'pending') {
        this.PromiseFulfillReactions.push(fulfillReaction);
        this.PromiseRejectReactions.push(rejectReaction);
    } else {
        const reaction = this.PromiseState === 'fulfilled'
            ? fulfillReaction
            : rejectReaction;
        const result = this.PromiseResult;
        enqueueJob(function () {
            promiseReactionJob(reaction, result);
        });
    }

    return next.promise;
};
```

接下来就只剩 [PromiseReactionJob](https://262.ecma-international.org/6.0/#sec-promisereactionjob) 这个到处出现的家伙了。

```javascript
function promiseReactionJob(reaction, argument) {
    const { handler, next } = reaction;
    try {
        const handlerResult = handler(argument);
        next.resolve(handlerResult);
    } catch (e) {
        next.reject(e);
    }
}
```

回调顺利执行，那么就把返回值交给新实例的 `resolve`。抛出了异常，就把异常交给新实例的 `reject`。
这也就能解释为什么前面没传成功回调时，默认写的是 `value => value`，没传失败回调时，却要把错误再扔出去。假如两处都写成 `value => value`，前面出错了，后面经过一个空的 `then()`，错误居然就成了一个正常的返回值……

到此为止，我们就实现了个最为简单的 Promise。从构造函数开始，把上面六段代码依次拼起来就行了。为了方便看清楚回调是怎么跑的，内部属性都露在外面，也没去管子类和未处理的拒绝等问题。

# 运行原理

下面我将以这段代码为例，实际讲讲我对 Promise 原理的理解。这段代码的效果很简单，就是差不多每隔一秒顺序打印出里面的字符串。

```javascript
function delay(time, value) {
    return new SimplePromise(function executor(resolve) {
        setTimeout(function asyn() {
            console.log(value);
            resolve();
        }, time);
    });
}

function log(value) {
    return function handler() {
        return delay(1000, value);
    };
}

log("start:")()
    .then(log('Step 1;'))
    .then(log('Step 2;'))
    .then(log('End.'))
    .then();
```

为了方便讲解，上面的函数全部都是具名函数。另外我还给每个 Promise 实例进行了编号。实际做法就是在全局设置一个名为 `index` 的变量，每当创建一个新的实例，就把 `++index` 记在它身上。在 Promise 运行的过程中，异步过程再加上回调函数到处跑，不标记清楚的话，你根本不知道当前运行的函数是属于哪个实例。

> **2026 年补记**　原稿写到 `End.` 就停了，下面三张图却都画到了 `promise05`。为了沿用当年的编号，这里补了最后一个空的 `.then()`。去掉它，打印的内容不变，从 `promise06` 起的编号都得往前挪一位。

## 同步过程

那么，让我们从头开始。
首先是 `log("start:")()`，这句很好理解，先是 `log("start:")` 返回了内部的 `handler` 函数，然后紧跟着一个括号运算符 `()`，立马运行了 `handler`，然后就是运行 `delay` 返回其中的值。
`delay` 之中返回了个 Promise 实例，这个实例的编号是 `1`，为了方便，我们就叫它 `promise01` 吧。创建实例将会立即运行输入的函数 `executor`，在这里这个函数内部只注册了个定时器，其余啥都没有，随后就直接返回了。

接下来就到了第一个 `then`。
在这里依旧是 `log('Step 1;')` 首先运行，当然它也返回了 `handler` 函数，为了以示区别，这个 `handler` 函数我们就叫它 `handler01` 好了。注意，这回后面可没跟着一对小括号。
然后 `then` 运行，在这之中首先调用了 `newPromiseCapability`，创建了一个新的 Promise 实例，它的编号是 `2`。由于 `promise01` 的状态依旧是 `pending`，所以 `handler01` 就和新实例 `promise02` 那一套东西一起，被打包保存到了 `promise01` 的队列之中。
最后，`then` 方法返回了 `promise02`。

接下来就都是一样的操作了。每个 `then` 都会返回一个新的 Promise，而后面的回调总是会连着新的 Promise 实例被打包到前一个实例的队列之中。就这样，一个由 Promise 构成的操作链表就形成了。用图片的形式我觉得会更清晰明了一点。

![同步建立调用链，promise01 到 promise05 依次相连](./images/promise-then-chain.png)

上面的代码中没有涉及错误捕获的过程，所以在图中我只画出了 `resolve` 函数，`reactions` 特指 `PromiseFulfillReactions` 队列。顺着箭头看，`handler01` 和 `promise02` 放在一起，箭头指回 `promise01`，意思是这一包东西存放在 `promise01` 里。

另外，由于 `PromiseFulfillReactions` 和 `PromiseRejectReactions` 都是数组，所以每个 Promise 都可以接出好几条调用链来。比如像这样。

```javascript
var start = log("start:")();

start
    .then(log('Step 1.1;'))
    .then(log('Step 1.2;'))
    .then(log('End1.'));

start
    .then(log('Step 2.1;'))
    .then(log('Step 2.2;'))
    .then(log('End2.'));
```

上面两个操作链都是接在 `start` 之后的。`start` 只打印一次，两边的第一步都得等它，但第二条链不必等第一条链打印完 `End1.` 才开始。

## 异步过程

回到最开始那条链。等了大约一秒，第一个定时器的回调 `asyn` 运行了。
先打印出 `"start:"` 这个字符串，然后运行 `resolve()`。
在这里 `resolve()` 的输入参数是空的，也就是 `undefined`，所以会直接将 `promise01` 的状态改为 `fulfilled`，取出队列中的任务，安排 `promiseReactionJob` 稍后运行。

在这个任务中，会首先运行刚才保存的回调 `handler01`。这个回调之中会运行 `delay`，它将新建一个 Promise，这个新实例的编号是 `6`，并且会同时注册新的定时器。再来看一眼 `promiseReactionJob` 里那两行代码。

```javascript
const handlerResult = handler(argument);
next.resolve(handlerResult);
```

此时的 `handlerResult` 就是刚刚返回的 `promise06`。
好了，现在问题来了，现在马上就要运行的这个 `resolve`，是和哪个实例绑定的？

答案是 `promise02`。
翻回去看看第一张图。和 `handler01` 打包放在一起的是谁？`promise02` 嘛。`promise01` 已经完事了，`promise06` 又是刚刚才生出来的。

`promise02` 中还存着后面的 `handler02` 呢，当然不能就这么丢下它。刚才那个 `resolve` 发现 `promise06` 有个 `then` 方法，于是排了一个任务，等到这个任务运行时，就拿着为 `promise02` 新建的一对 `resolve` 和 `reject` 去调用 `promise06.then`。
当然，这个 `then` 也会生成一个新的 Promise，这个新实例的编号是 `7`。不过这里没人接它的返回值，后面也就什么都没跟着了。

![promise06 的回调会把结果交给 promise02，调用 then 又生成了 promise07](./images/promise-then-chain-asyn-01.png)

看图中 `promise07` 头顶那个 `handler`，它和 `promise07` 一起存在 `promise06` 的队列里，干的活却是改变 `promise02` 的状态。画到这里，想必大家也就知道我为啥非得给它们挨个编号了……

又等待了一秒，`promise06` 那个定时器的回调运行了。它打印出了 `"Step 1;"`，然后运行它的 `resolve()`。
接下来轮到图中那个 `handler`，它把结果交给 `promise02`，这才轮到 `handler02` 排队。至于 `promise07`，这个 `handler` 返回了 `undefined`，它也就拿了个 `undefined`，后面啥也没有了。
`handler02` 运行时同样会创建 `promise08`，等它的 `then` 被调用，又创建了 `promise09`。经过这些操作之后，新的调用链就变成了这样。

![轮到 promise03 等待 promise08 的结果，promise09 没有后续回调](./images/promise-then-chain-asyn-02.png)

之后的操作就都是重复上面的过程了。后两张图里的 `handlerEnd1` 和第一张里的 `handlerEnd` 是同一个回调，轮到它的时候就要去安排打印 `End.` 了。

## 小测验

经过了上述的讲解，相信你对 Promise 的运行过程已经有了一定程度的理解。那么我在这里出几个问题，顺着上面的思路和代码想想它们是如何运行的吧。
下面换回原生的 Promise。

```javascript
function doSomething() {
    console.log('doSomething(): start');
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log('doSomething(): end');
            resolve();
        }, 1000);
    });
}

function doSomethingElse() {
    console.log('doSomethingElse(): start');
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log('doSomethingElse(): end');
            resolve();
        }, 1000);
    });
}

function nextStep() {
    console.log('下一步');
}
```

下面四段分开运行。试着猜猜看，`doSomethingElse` 什么时候开始？打印“下一步”的时候，它结束了没有？

```javascript
// 1
doSomething().then(function () {
    return doSomethingElse();
}).then(nextStep);
```

```javascript
// 2
doSomething().then(function () {
    doSomethingElse();
}).then(nextStep);
```

```javascript
// 3
doSomething().then(doSomethingElse()).then(nextStep);
```

```javascript
// 4
doSomething().then(doSomethingElse).then(nextStep);
```

第一题和第四题，等 `doSomething` 结束再开始 `doSomethingElse`，等它也结束了才打印“下一步”。第四题干脆把函数本身传了进去。在这个例子里，它也用不着前面传来的参数。

第二题同样是等 `doSomething` 结束再开始 `doSomethingElse`。但是，那个回调少了个 `return`，它交给后面的是 `undefined`。所以 `doSomethingElse` 刚刚开始，“下一步”就打印出来了。

第三题多了一对小括号，`doSomethingElse()` 在给 `then` 传参数的时候就已经执行了，两个定时器一前一后都注册好了。传进去的是它返回的 Promise，`then` 一看，这玩意儿又不能当函数调用，就把它忽略了。“下一步”只等 `doSomething`。至于另一个定时器，就算把它改成十秒，也没人等它。

# EnqueueJob

如果你还记得的话，其实在上面的讲解中，还有个东西我没说过——ES6 规范里的 [EnqueueJob](https://262.ecma-international.org/6.0/#sec-enqueuejob)。前面用到它的时候，加入 `PromiseJobs` 队列的任务都是留待稍后执行的。我最开始想，反正都是把函数留着等一会儿再运行，那用个 `setTimeout` 不就好了？
先来看看下面的代码。

```javascript
var start = +new Date();
var index = 0;
(function foo() {
    setTimeout(function () {
        index++;
        if ((+new Date()) - start < 1000) {
            foo();
        } else {
            console.log(index);
        }
    }, 0);
}());
```

上面这段测试用的代码就是在一秒的时间内不断运行 `setTimeout`，最后打印出运行次数。不同的电脑、浏览器可能结果有些不同，在我当年的电脑中结果是 `244` 左右，平均每次大概花费了 `4ms`。
定时器这件事在 ECMAScript 里是查不到的，得去翻 [HTML 规范](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers)。注意这里是一个定时器套着下一个定时器，嵌套层级大于 5 以后，如果给出的延时小于 4 毫秒，浏览器就会把它调到 4 毫秒。单独写一句 `setTimeout(fn, 0)` 可推不出这么个结论来。

那要是换成 Promise 呢？我们可以构造出一个极为简单但是却非常长的调用链来。

```javascript
console.time("Testing with promise");
let next = new Promise(function (res) {
    res();
});
for (let i = 0; i < 1000; i++) {
    next = next.then(function () {
        return new Promise(function (res) {
            res();
        });
    });
}
next.then(function () {
    console.timeEnd("Testing with promise");
});
```

在上面的代码中，我们建立了个长达 1000 个 `then` 的调用链。每个回调里都没有要特意等的东西，返回的新 Promise 也是马上就调用了 `resolve`。我当时把原生的和自己用 `setTimeout` 写的各跑了一遍，结果相差得相当夸张。

```text
// 2016 年，原生 Promise
Testing with promise: 45.292ms

// 2016 年，用 setTimeout 写的版本
Testing with promise: 12446.450ms
```

当时我还拿 `45ms` 除以自己数出来的 3000 个任务，算出一个 `15μs`，说这就是 `EnqueueJob` 的延迟。

> **2026 年订正**　计时器从创建第一个 Promise 之前就开了。中间建了一大堆对象，挂了一大堆回调，又把这些回调挨个跑了一遍。最后一除，怎么就单把排队的时间给算出来了呢？

其实在浏览器里，把两个东西放到一起，看谁先打印就够了。

```javascript
setTimeout(function () {
    console.log('定时器');
}, 0);

Promise.resolve().then(function () {
    console.log('then');
});

console.log('结束');
```

先打印 `结束`，然后是 `then`，最后才是 `定时器`。明明定时器还先注册的。
浏览器里，Promise 的回调排进了[微任务队列](https://developer.mozilla.org/zh-CN/docs/Web/API/HTML_DOM_API/Microtask_guide)。当前这段脚本跑完，浏览器会先处理微任务，再去取下一个任务。定时器的回调还得再等等。这也就是前面那个 `enqueueJob` 如今改用 `queueMicrotask` 的缘故。

# 2016 年的总结

Promise 解决的不仅仅是缩进的问题，更为重要的是它提供了更加安全的反转控制机制，我们终于能和线性编程一样，随意控制异步编程的流程了。我在使用过几次之后也能体会到它带来的爽快感。

但是相对的，我也不得不承认 Promise 并不是完美的。虽然它的确比回调模式要好，但是这就好像是二十步比百步的感觉，它的确是略有优势，但是如果我有选择，我会选择 Python 的 `async/await`（笑。
即便我花了很长时间自己实现了它，并写下了这篇文章，我现在依然觉得它难以理解并且容易误用。虽然它已经尽力去贴近线性编程的代码模式，但是我在使用中也不得不一再对自己强调这是“异步”的，这和同步不一样……这让我觉得比较痛苦。

即便我有这么多牢骚，在等待 ES7 的日子里，Promise 依旧是我们必须掌握的工具之一。
但是我觉得我们也可以换个角度来看待这件事情，理解某个困难的知识点，学习到某个新奇的知识，甚至只是 Promise 这样奇怪的控制思路，这些东西本身不也能让人感到高兴吗。

# 2026 年重读

原稿里有这么一句话。

> 完整版代码自己把上面的代码拼拼就是啦，我在这里就不贴了。

好的，我拼了。
`ReferenceError: newPromiseCapability is not defined`
……你倒是贴全了啊！

还有上面那四道题，原来是没有 `.then(nextStep)` 的。我把第一题和第二题各跑了两遍，明明差了个 `return`，打印出来的东西却一模一样。想了想，后面又没人等它，我出这道题让人看啥呢？所以这次给它们都接了一步。

当年我还想着 Python 的 `async/await`，第二年 JavaScript 也把它写进了 [ES2017](https://262.ecma-international.org/8.0/#sec-async-function-definitions)。那就借用上面小测验里的三个函数，再出一道题好了。

```javascript
async function run() {
    await doSomething();
    doSomethingElse();
    nextStep();
}

run();
```

猜猜看，这是第几题？
