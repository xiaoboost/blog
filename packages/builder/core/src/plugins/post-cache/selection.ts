import {
  dirname,
  isAbsolute,
  relative,
  sep,
} from 'node:path';
import { visit } from '@blog/parser/walk';
import type { IPage, Mdx } from '@blog/types';

export function isInside(dir: string, file: string) {
  const path = relative(dir, file);
  return path !== '' && path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

/** 仅当整批变化都在同一篇已有文章的目录内，且归属唯一时尝试复用。 */
export function findChangedPost(entries: Iterable<string>, files: Set<string>) {
  if (!files.size) {
    return;
  }

  const changes = [...files];
  let target: string | undefined;

  for (const entry of entries) {
    const dir = dirname(entry);

    if (changes.some((file) => isInside(dir, file))) {
      if (target || !changes.every((file) => isInside(dir, file))) {
        return;
      }

      target = entry;
    }
  }

  return target;
}

/** 跨文链接可能引用目标文章的路径和章节，章节顺序也影响重名锚点。 */
export function postSignature(page: IPage<'post'>) {
  const { data, resources } = page.data.post;
  const headings: Mdx.Nodes[] = [];
  visit(data.ast, (node) => {
    if (node.type === 'heading') {
      headings.push(node);
    }
  });

  return JSON.stringify([
    page.outputPath,
    data.title,
    data.create,
    data.tags,
    data.public,
    data.draft,
    data.template,
    headings,
    resources.getAssetReferences(),
  ]);
}
