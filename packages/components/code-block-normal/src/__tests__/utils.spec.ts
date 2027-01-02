import { describe, expect, it } from '@blog/test-toolkit';
import {
  addSplitLabel,
  formatCode,
  getHighlightCode,
  getLangLabel,
  getMinSpaceWidth,
} from '../utils';

describe('代码块展示', () => {
  it('去掉公共缩进，空行沿用上一层的缩进线', () => {
    const input = '\r\n    if (a) {\r\n      if (b) {\r\n        run();\r\n      \r\n      }\r\n    }\r\n';
    const code = formatCode(input);
    expect(addSplitLabel(code, getMinSpaceWidth(code), '|')).deep.eq([
      'if (a) {',
      '|  if (b) {',
      '|  |  run();',
      '|  |',
      '|  }',
      '}',
    ]);
  });

  it('多行注释保留星号前未满一层的空格', () => {
    const code = '  /**\n   * 注释\n   */';
    expect(addSplitLabel(code, 2, '|')).deep.eq(['|  /**', '|  | * 注释', '|  | */']);
  });

  it('缩进混用时取最小宽度，没有缩进时回退到两格', () => {
    expect(getMinSpaceWidth('a\n    b\n        c')).eq(4);
    expect(getMinSpaceWidth('a\n    b\n  c')).eq(2);
    expect(getMinSpaceWidth('a\nb')).eq(2);
  });

  it('只去掉有效的高亮标记，行号从去掉首部空行后的第一行开始', () => {
    const code = '\nfirst(); /***hl ***/\nsecond(); /***  hl ***/\nthird(); /*** hl  ***/';
    expect(getHighlightCode(code)).deep.eq({
      code: 'first(); /***hl ***/\nsecond();\nthird();',
      highlightLines: { 2: true, 3: true },
    });
  });

  it('识别本地名称和语言别名，未知语言保留原名', () => {
    expect(getLangLabel('TSX')).eq('TypeScript React');
    expect(getLangLabel(' sh ')).eq('Bash');
    expect(getLangLabel('My DSL')).eq('My DSL');
  });
});
