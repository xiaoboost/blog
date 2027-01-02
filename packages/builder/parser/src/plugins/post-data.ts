import type { Mdx, PostConfig } from '@blog/types';
import type { Plugin } from 'unified';
import { createExport, createJsonExpression } from '../ast/mdx';
import { visit } from '../ast/walk';

/** 汉字按字计，连续的西文或数字按词计。只统计正文和行内代码。 */
function countWords(tree: Mdx.Root) {
  let count = 0;
  visit(tree, (node) => {
    if (node.type === 'text' || node.type === 'inlineCode') {
      count += node.value.match(/[\p{Script=Latin}\p{N}]+|\p{L}/gu)?.length ?? 0;
    }
  });
  return count;
}

/** 在写入导出声明前保存文章树并生成初始配置。 */
export const remarkPostData: Plugin<[], Mdx.Root> = () => (tree, file) => {
  // 与资源插件一致，仅在收到文章配置时导出文章数据。
  if (typeof file.data.template !== 'string') {
    return;
  }

  // 仅精简导出的快照，编译中的原树保留位置和 ESTree 信息。
  const json = JSON.stringify(
    { ...file.data, ast: tree },
    (key, value) => key === 'position' || key === 'data' ? undefined : value,
  );
  const config = {
    ...(file.data.template !== 'slide' && { wordCount: countWords(tree) }),
  } satisfies PostConfig;
  tree.children.push(
    createExport('data', createJsonExpression(JSON.parse(json)), json),
    createExport('config', createJsonExpression(config), JSON.stringify(config)),
  );
};
