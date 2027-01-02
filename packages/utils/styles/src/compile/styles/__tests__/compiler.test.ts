import { describe, expect, it } from '@blog/test-toolkit';
import { compileStyles, createFontFaceStyles, mergeStyles } from '../compiler';

describe('样式编译', () => {
  it('为尺寸补单位，保留零值、无单位属性和自定义变量', () => {
    const sheet = compileStyles({
      text: {
        '--gap': '1em',
        fontSize: 14,
        padding: [0, 8],
        lineHeight: 1.5,
        fontWeight: 600,
        marginTop: 'var(--gap)',
      },
    });
    const css = sheet.toString();
    expect(css).include('--gap: 1em').include('margin-top: var(--gap)');
    expect(css).include('font-size: 14px').include('padding: 0 8px');
    expect(css).include('line-height: 1.5;').include('font-weight: 600;');
  });

  it('同一输入类名稳定，合并时后者覆盖同名映射，保留两份规则的顺序', () => {
    const styles = { btn: { color: 'red' }, icon: {} };
    const a = compileStyles(styles);
    const b = compileStyles({ btn: { color: 'blue' } });
    expect(compileStyles(styles).classes).deep.eq(a.classes);
    expect(a.classes.btn).not.eq(b.classes.btn);
    expect(a.toString()).not.include(a.classes.icon);
    const merged = mergeStyles(a, b);
    expect(merged.classes).deep.eq({ btn: b.classes.btn, icon: a.classes.icon });
    expect(merged.toString().trim()).eq(`${a.toString()}\n${b.toString()}`);
  });

  it('保留嵌套引用、隐式子选择器和媒体查询的作用范围', () => {
    const sheet = compileStyles({
      active: {},
      link: {
        '&$active': { display: 'block' },
        '> *': { margin: 0 },
        '@media (max-width: 900px)': {
          '&:hover, &:focus': { opacity: 0.8 },
        },
      },
    });
    const { active, link } = sheet.classes;
    const css = sheet.toString().replace(/\s+/g, ' ');
    expect(css).include(`.${link}.${active} { display: block; }`);
    expect(css).include(`.${link} > * { margin: 0; }`);
    expect(css).include(`@media (max-width: 900px) { .${link}:hover, .${link}:focus { opacity: 0.8; } }`);
  });

  it('全局主题规则不生成局部类名，深色覆盖只在媒体查询内生效', () => {
    const sheet = compileStyles({
      '@global': {
        ':root': { '--bg': 'white' },
        '@media (prefers-color-scheme: dark)': { ':root': { '--bg': 'black' } },
      },
    });
    expect(sheet.classes).empty;
    expect(sheet.toString().replace(/\s+/g, ' ')).eq(
      ':root { --bg: white; } @media (prefers-color-scheme: dark) { :root { --bg: black; } }',
    );
  });

  it('字体声明使用 WOFF2，只有显式指定才输出加载策略', () => {
    const face = createFontFaceStyles('"Lato"', 'normal', 'bold', '/fonts/Lato-Bold').toString();
    expect(face).include('@font-face').include('font-weight: bold;');
    expect(face).include("url('/fonts/Lato-Bold.woff2') format('woff2')").not.include('font-display');
    const optional = createFontFaceStyles('"Lato"', 'normal', 'normal', '/fonts/Lato', 'optional');
    expect(optional.toString()).include('font-display: optional;');
  });

  it('顶层 @import（string 值）', () => {
    const s = compileStyles({
      '@import': "'highlight.js/styles/atom-one-light.css'",
    } as any);
    expect(s.toString()).to.equal(
      "@import 'highlight.js/styles/atom-one-light.css';",
    );
  });
});
