import { builtinPlugins, optimize, type CustomPlugin } from 'svgo';

const numericAttributes = new Set([
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'dx',
  'dy',
  'width',
  'height',
  'viewBox',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'stroke-width',
  'stroke-dashoffset',
  'stroke-miterlimit',
  'font-size',
  'letter-spacing',
  'word-spacing',
  'offset',
  'pathLength',
]);
const cleanupNumericValues = builtinPlugins.find((plugin) => plugin.name === 'cleanupNumericValues')!;

// 复用 SVGO 的数值转换，只处理图形属性，避免把 data-stage="7.0" 改成 "7"。
const cleanupChartNumbers: CustomPlugin = {
  name: 'cleanupChartNumbers',
  fn(root, params, info) {
    const visitor = cleanupNumericValues.fn(root, params, info);
    return {
      element: {
        enter(node, parent) {
          if (parent.type === 'root') {
            return;
          }

          const attributes = Object.fromEntries(
            Object.entries(node.attributes).filter(([name]) => numericAttributes.has(name)),
          );
          visitor?.element?.enter?.({ ...node, attributes }, parent);
          Object.assign(node.attributes, attributes);
        },
      },
    };
  },
};

const removeVisxClasses: CustomPlugin = {
  name: 'removeVisxClasses',
  fn: () => ({
    element: {
      enter(node) {
        const classes = node.attributes.class;

        if (classes === undefined) {
          return;
        }

        const retained = classes.split(/\s+/).filter((name) => name && !name.startsWith('visx-'));

        if (retained.length) {
          node.attributes.class = retained.join(' ');
        }
        else {
          delete node.attributes.class;
        }
      },
    },
  }),
};

// 根 SVG 仍由 Chart 渲染，借用 SVGO 的语法树和序列化器输出内部内容。
const extractSvgContents: CustomPlugin = {
  name: 'extractSvgContents',
  fn: () => ({
    root: {
      exit(root) {
        const svg = root.children.find((node) => node.type === 'element' && node.name === 'svg');

        if (!svg || svg.type !== 'element') {
          throw new Error('[mdx-chart] 缺少 SVG 根节点。');
        }

        root.children = svg.children;
      },
    },
  }),
};

export function optimizeSvgContents(source: string): string {
  return optimize(source, {
    multipass: false,
    floatPrecision: 3,
    plugins: [
      cleanupChartNumbers,
      'convertColors',
      {
        name: 'convertPathData',
        params: { applyTransforms: false },
      },
      'removeComments',
      removeVisxClasses,
      extractSvgContents,
    ],
  }).data;
}
