import { runInNewContext } from 'vm';
import { defineResources, mergeResources } from '@blog/context/runtime';
import type { PostExportData, TemplateAsset } from '@blog/types';
import {
  JsxEmit,
  ModuleKind,
  ScriptTarget,
  transpileModule,
} from 'typescript';
import { transform } from '../post';

export function postSource(content: string, meta = '') {
  return `---\ntitle: 测试\ncreate: 2026-01-01\nupdate: 2026-01-02\n${meta}---\n\n${content}`;
}

/** 执行编译后的模块；只替换外部组件和资源，验证实际导出与渲染结果。 */
export async function compilePost(
  content: string,
  meta = '',
  format = false,
  assetsBySource: Record<string, TemplateAsset[]> = {},
) {
  const code = await transform(postSource(content, meta), '/test/post.mdx', format);
  const js = transpileModule(code, {
    compilerOptions: {
      module: ModuleKind.CommonJS, jsx: JsxEmit.ReactJSX, target: ScriptTarget.ES2022,
    },
  }).outputText;
  const exports = {} as Pick<PostExportData, 'data' | 'resources'> & { default: (props?: object) => unknown };
  const jsx = (type: string | ((props: object) => unknown), props: object): unknown => (
    typeof type === 'function' ? type(props) : { type, props }
  );
  runInNewContext(js, {
    exports,
    require(source: string) {
      if (source.endsWith('/jsx-runtime')) {
        return { jsx, jsxs: jsx, Fragment: 'Fragment' };
      }

      if (source === '@blog/context/runtime') {
        return { mergeResources, defineResources };
      }

      if (source.startsWith('assets:') || /\.script(?:\.[cm]?[jt]s)?$/.test(source)) {
        return { __esModule: true, default: assetsBySource[source] ?? [] };
      }

      return new Proxy({ resources: defineResources(assetsBySource[source] ?? [source]) }, {
        get(target, key) {
          return key === 'resources' ? target.resources : `${source}.${String(key)}`;
        },
      });
    },
  });
  return { code, ...exports };
}
