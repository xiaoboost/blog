import { describe, expect, it } from '@blog/test-toolkit';

import { resolveSelector } from '../nested';

describe('嵌套选择器', () => {
  const classes = { child: 'child-hash' };

  it('区分同元素、后代和显式提高优先级', () => {
    expect(resolveSelector('&:hover $child', '.btn', classes)).eq('.btn:hover .child-hash');
    expect(resolveSelector('& code$child', '.btn', classes)).eq('.btn code.child-hash');
    expect(resolveSelector('&&&', '.btn', classes)).eq('.btn.btn.btn');
  });

  it('父子选择器都有逗号时逐项展开，再嵌套时保留父级', () => {
    const lists = resolveSelector('& ul, & ol', '.a, .b', classes);
    expect(lists).eq('.a ul, .a ol, .b ul, .b ol');
    expect(resolveSelector('&:last-child', lists, classes)).eq(
      '.a ul:last-child, .a ol:last-child, .b ul:last-child, .b ol:last-child',
    );
  });
});
