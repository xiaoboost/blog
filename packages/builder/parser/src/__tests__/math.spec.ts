import { expect, describe, it } from '@blog/test-toolkit';
import { visit } from '../ast/walk';
import { compile } from '../core/parser';
import { compilePost } from './helpers';

async function getFormulas(content: string) {
  const { data: { ast } } = await compilePost(content);
  const values: string[] = [];
  visit(ast, (node) => {
    if (node.type === 'mdxTextExpression' || node.type === 'mdxFlowExpression') {
      values.push(JSON.parse(node.value));
    }
  });
  return { ast, values };
}

describe('math', () => {
  it('保留 aligned 环境的花括号、反斜杠和换行', async () => {
    const formula = String.raw`\begin{aligned}
e(\gamma) &= (\delta, g) \\
g(\delta) &\simeq \gamma
\end{aligned}`;
    const input = `$$$\n${formula}\n$$$`;
    expect((await getFormulas(input)).values).deep.eq([formula]);
  });

  it('支持行内公式和双美元符号块级公式', async () => {
    const { values } = await getFormulas('状态 $\\gamma$，执行 $e$。\n\n$$\nx^{2}\n$$');
    expect(values).deep.eq(['\\gamma', 'e', 'x^{2}']);
  });

  it('代码、转义美元符号、链接地址和 MDX 表达式保持原样', async () => {
    const content = [
      '`$x$`',
      '```js\nconst text = "$x$";\n```',
      '~~~text\n$$$\n\\begin{aligned}\n$$$\n~~~',
      String.raw`价格 \$5 和 \$10，单个 $ 符号。`,
      '[链接](https://example.com/$x$)',
      'export const text = "$x$";',
      '<Widget label="$x$" />',
      '{"$x$"}',
    ].join('\n\n');
    expect((await compilePost(content)).resources.getAssetNames()).not.include('@blog/mdx-katex');
    expect(await compile(content)).not.contain('@blog/mdx-katex');
  });

  it('引用和列表中的公式保留容器结构', async () => {
    const input = '> $$$\n> x^{2}\n> $$$\n\n- 行内 $y$';
    const { ast, values } = await getFormulas(input);
    expect(values).deep.eq(['x^{2}', 'y']);
    expect(ast.children.map((node) => node.type)).include.members(['blockquote', 'list']);
  });

  it('公式中的引号和模板表达式作为字符串保留', async () => {
    const formula = 'x + "quoted" + `tick` + ${value}';
    expect((await getFormulas(`$$$\n${formula}\n$$$`)).values).deep.eq([formula]);
  });
});
