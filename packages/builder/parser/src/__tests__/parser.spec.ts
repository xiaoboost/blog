import { expect, describe, it } from '@blog/test-toolkit';
import { visit } from '../ast/walk';
import { compile, parse } from '../core/parser';
import { compilePost } from './helpers';

describe('parser stages', () => {
  it('自定义组件会收到内部的 Markdown 段落与强调', async () => {
    const post = await compilePost("import { Intro } from '@blog/mdx-typo';\n\n<Intro>\n\n正文 **粗体**\n\n</Intro>");
    expect(post.default()).deep.eq({
      type: '@blog/mdx-typo.Intro',
      props: { children: { type: 'p', props: { children: ['正文 ', { type: 'strong', props: { children: '粗体' } }] } } },
    });
  });

  it('普通 MDX 编译仍执行组件插件，不生成文章专属导出', async () => {
    const code = await compile('$x$\n\n```ts\nconst a = 1;\n```', false, { lsp: true });
    expect(code).contain('<MathInline>');
    expect(code).contain('<TsCodeBlock');
    expect(code).not.contain('@blog/template-');
    expect(code).not.contain('export const resources');
    expect(code).not.contain('export const data');
    expect(code).not.contain('export const config');
  });

  it('parse 只返回原始语法树，不转换组件或注入 import', async () => {
    const source = '$x$\n\n```ts\nconst a = 1;\n```\n\n| 标题 |\n| --- |\n| 值 |';
    const ast = await parse('/test/post.mdx', source, { lsp: true });
    const types: string[] = [];
    visit(ast, (node) => types.push(node.type));
    expect(types).include.members(['inlineMath', 'code', 'table']);
    expect(types).not.include('mdxjsEsm');
    expect(types).not.include('mdxJsxFlowElement');
  });
});
