/* eslint-disable @typescript-eslint/no-require-imports -- 在独立的 Node 进程中验证服务端模块加载。 */
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { Builder } = require('../../builder');

async function main() {
  const command = process.argv[2];
  const production = process.argv[3] === 'true';
  if (command === 'watch') {
    delete process.env.NODE_ENV;
  }

  const previous = process.env.NODE_ENV;
  const watch = command.startsWith('watch');
  const mode = watch ? 'development' : 'production';
  const builder = new Builder({
    mode,
    watch,
    hmr: watch,
    defined: { CUSTOM: '"yes"', 'process.env.NODE_ENV': '"custom"' },
    debug: command.endsWith(':debug'),
    port: 0,
    logLevel: 'Silence',
    typeCheck: false,
  });

  await builder.init();
  assert.equal(process.env.NODE_ENV, previous);
  assert.equal(builder.options.defined['process.env.NODE_ENV'], JSON.stringify(mode));
  assert.equal(builder.options.defined['process.env.HMR'], String(watch));
  assert.equal(builder.options.defined.CUSTOM, '"yes"');

  const load = createRequire(builder.options.entry);
  const React = load('react');
  const { jsx } = load('react/jsx-runtime');
  const { renderToStaticMarkup } = load('react-dom/server');
  function Page() {
    const [text] = React.useState('正文');
    return jsx('p', { children: text });
  }

  // 开发版会冻结元素，并在渲染缺少 key 的列表时发出警告。
  assert.equal(Object.isFrozen(React.createElement(Page)), !production);
  assert.equal(Object.isFrozen(jsx(Page, {})), !production);
  const html = renderToStaticMarkup(jsx('div', { children: [jsx(Page, {})] }));
  assert.equal(html, '<div><p>正文</p></div>');
  await builder.stop();
}

main().then(() => process.exit(0)).catch((error) => {
  console.error(error);
  process.exit(1);
});
