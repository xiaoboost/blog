import { RenderContext, useRenderContext } from '@blog/context/runtime';
import { describe, expect, it } from '@blog/test-toolkit';
import React, { createContext, useContext, useId } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import {
  Bar,
  Chart,
  Group,
  LinePath,
} from '..';

describe('静态 SVG 图表', () => {
  it('允许自定义 viewBox、样式和 SVG 图层，不接管原组件的配置', () => {
    const svg = renderToStaticMarkup(
      <Chart
        width={300}
        height={200}
        viewBox="-10 -20 600 400"
        className="custom-chart"
        style={{ maxWidth: 'none', height: 240, background: '#fff' }}
      >
        <defs>
          <linearGradient id="chart-gradient">
            <stop offset="0%" stopColor="red" />
            <stop offset="100%" stopColor="blue" />
          </linearGradient>
        </defs>
        <LinePath
          data={[{ x: 0, y: 0 }, { x: 10, y: 20 }]}
          x={(d) => d.x}
          y={(d) => d.y}
          stroke="url(#chart-gradient)"
          strokeDasharray="4 2"
          data-series="custom"
        />
      </Chart>,
    );
    expect(svg).include('viewBox="-10 -20 600 400"').include('class="custom-chart"');
    expect(svg).include('max-width:none').include('height:240px');
    expect(svg).include('<linearGradient').include('stroke="url(#chart-gradient)"');
    expect(svg).include('stroke-dasharray="4 2"').include('data-series="custom"');
  });

  it('只精简图形值和 visx 类名，保留业务标记、标题、ID 与引用', () => {
    const svg = renderToStaticMarkup(
      <Chart
        width={300.123456}
        height={200}
        viewBox="0 0 300.123456 200"
        fill="blue"
      >
        <defs><clipPath id="7.0"><rect width={300} height={200} /></clipPath></defs>
        <Group
          className="annotation"
          data-stage="7.0"
          aria-label="7.0"
          clipPath="url(#7.0)"
        >
          <title>{'提示 < & >'}</title>
          <Bar width={100.123456} height={20} fill="#ff0000" />
          <text className="custom-label" id="1.0">{'7.0 < 8.0 & 更多'}</text>
        </Group>
      </Chart>,
    );
    expect(svg).include('width="300.123456"').include('viewBox="0 0 300.123456 200"');
    expect(svg).include('fill="blue"').include('width="100.123"').include('fill="red"');
    expect(svg).include('class="annotation"').include('class="custom-label"').not.include('visx-');
    expect(svg).include('data-stage="7.0"').include('aria-label="7.0"');
    expect(svg).include('id="7.0"').include('id="1.0"').include('clip-path="url(#7.0)"');
    expect(svg).include('<title>提示 &lt; &amp; &gt;</title>').include('7.0 &lt; 8.0 &amp; 更多');
  });

  it('独立渲染传递构建上下文，每张图的子组件只执行一次且 useId 不冲突', () => {
    const context = { dev: false, isPreBuild: false } as ReturnType<typeof useRenderContext>;
    let renders = 0;
    function Content() {
      renders++;
      expect(useRenderContext()).eq(context);
      const id = useId();
      return (
        <>
          <defs><linearGradient id={id} /></defs>
          <rect fill={`url(#${id})`} />
        </>
      );
    }
    const svg = renderToString(
      <RenderContext.Provider value={context}>
        <Chart width={100} height={100}><Content /></Chart>
        <Chart width={100} height={100}><Content /></Chart>
      </RenderContext.Provider>,
    );
    const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), (match) => match[1]);
    expect(renders).eq(2);
    expect(ids).length(2);
    expect(new Set(ids).size).eq(2);
    for (const id of ids) {
      expect(svg).include(`fill="url(#${id})"`);
    }
  });

  it('开发和预构建阶段保持子树，关闭优化时也保留任意外层 Context', () => {
    const LabelContext = createContext('缺失');
    function Content() {
      return <Group><text>{useContext(LabelContext)}</text></Group>;
    }
    for (const mode of ['development', 'prebuild', 'disabled']) {
      const context = {
        dev: mode === 'development',
        isPreBuild: mode === 'prebuild',
      } as ReturnType<typeof useRenderContext>;
      const svg = renderToStaticMarkup(
        <RenderContext.Provider value={context}>
          <LabelContext.Provider value="外层上下文">
            <Chart width={100} height={100} optimize={mode !== 'disabled'}><Content /></Chart>
          </LabelContext.Provider>
        </RenderContext.Provider>,
      );
      expect(svg, mode).include('visx-group').include('外层上下文');
      expect(svg).not.include('optimize=');
    }
  });

  it('空图表和嵌套图表不会多包一层 SVG', () => {
    const empty = renderToStaticMarkup(<Chart width={10} height={10} />);
    expect(empty.match(/<svg\b/g)).length(1);
    const nested = renderToStaticMarkup(
      <Chart width={100} height={100}>
        <Chart width={10} height={10}><Bar width={5} height={5} /></Chart>
      </Chart>,
    );
    expect(nested.match(/<svg\b/g)).length(2);
    expect(nested.match(/<rect\b/g)).length(1);
  });
});
