import { rejects } from 'node:assert/strict';
import { callHook } from '@blog/context/runtime';
import { describe, expect, it } from '@blog/test-toolkit';
import React, { type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Player,
  Step,
  Animate,
  FadeIn,
  FadeOut,
} from '../animation';
import type { AnimationState } from '../animation/types';
import { Section } from '../slide/section';
import { Slide } from '../slide/slide';
import {
  collect,
  buildContext,
  page,
  renderContext,
  renderPage,
} from './fixtures';

describe('SSR 动画收集', () => {
  it('缺少 RenderContext 时拒绝直接渲染 Slide', () => {
    expect(() => renderToStaticMarkup(page(null))).throw(/Slide 需要在 RenderContext 中渲染/);
  });

  it('正式渲染不校验 Player 参数、不展开动画子树，也不输出资源标签', () => {
    function MustNotRender(): never {
      throw new Error('预渲染之外不应执行动画子树');
    }
    const tree = page(<Player transition={{ duration: -1 }}><MustNotRender /></Player>);
    const html = renderPage(tree, { ...renderContext(), isPreBuild: false });
    expect(html).include('标题').not.include('<script');
  });

  it('各页的 Player 和默认 transition 独立，结束标记不生成 HTML', () => {
    const { html, config } = collect(
      <Slide>
        <Section>
          <div id="first" />
          <Player transition={{ duration: 800 }}>
            <Step transition={{ duration: 500 }}><FadeIn target="first" /></Step>
            <Step><FadeOut target="first" /></Step>
          </Player>
        </Section>
        <Section>
          <div id="second" />
          <Player transition={{ duration: 200 }}><Step><FadeIn target="second" /></Step></Player>
        </Section>
      </Slide>,
    );
    const durations = config.sections.map(({ steps }) => (
      steps.map(({ actions }) => actions[0].transition.duration)
    ));
    expect(durations).deep.eq([[500, 800], [200]]);
    expect(html).not.include('ScopeEnd').not.include('<script');
  });

  it('同一步对同一目标的动作按作者顺序保存，目标可在播放时绑定', () => {
    const id = 'title&detail';
    const { config } = collect(page(
      <Player>
        <Step>
          <FadeIn target={id} />
          <FadeOut target={id} />
        </Step>
        <Step><FadeIn target={id} /></Step>
      </Player>,
    ));
    const [first, second] = config.sections[0].steps;
    expect(first.actions.map(({ keyframes }) => keyframes.at(-1)!.opacity)).deep.eq([1, 0]);
    expect(second.actions[0].target).eq(id);
  });

  it('标题与章节按真实页序收集，章节名可沿用标题或单独指定', () => {
    const { html, config } = collect(
      <Slide>
        <Section title="引言" chapter={false}>开场</Section>
        <Section title="数据" chapter>数据</Section>
        <Section title="分析" chapter="第二节 · 分析">分析</Section>
      </Slide>,
    );
    expect(config.sections).deep.eq([
      { title: '引言', steps: [] },
      { title: '数据', chapter: '数据', steps: [] },
      { title: '分析', chapter: '第二节 · 分析', steps: [] },
    ]);
    expect(html).include('data-slide-chapter="数据"').include('data-slide-chapter="第二节 · 分析"');
    expect(html).not.include(' chapter=');
    expect(() => collect(<Slide><Section chapter>无标题</Section></Slide>)).throw(/章节首页/);
    expect(() => collect(<Slide><Section title="标题" chapter=" ">正文</Section></Slide>)).throw(/章节首页/);
  });

  it('id 只保留在 DOM，标题与步骤按实际渲染顺序排列', () => {
    const { html, config } = collect(
      <Slide>
        {false && <Section>不存在</Section>}
        <Section id="cover" title="封面">封面</Section>
        <Section title="正文">
          <Player>
            {[1, 2].map((index) => <Step key={index}><Animate target="title" to={{ width: index * 100 }} /></Step>)}
          </Player>
        </Section>
      </Slide>,
    );
    expect(config.sections[0]).deep.eq({ title: '封面', steps: [] });
    expect(config.sections[1].title).eq('正文');
    const widths = config.sections[1].steps.map(({ actions }) => actions[0].keyframes[0].width);
    expect(widths).deep.eq([100, 200]);
    expect(html).include('id="cover"').include('data-slide-title="封面"');
    expect(html).include('data-slide-section="0"').include('data-slide-section="1"');
  });

  it('from 和 to 变成可序列化的关键帧，保留零值、单位和前后状态', () => {
    const from = { width: 0, filter: 'blur(8px)' };
    const to = { width: 120, borderRadius: '1em', opacity: '50%' };
    const before = { zIndex: 0 };
    const after = { color: 'var(--color-text-primary)' };
    const { config } = collect(page(
      <Player>
        <Step>
          <Animate
            target="title"
            {...{
              from,
              to,
              before,
              after,
            }}
          />
        </Step>
      </Player>,
    ));
    const action = config.sections[0].steps[0].actions[0];
    expect(action.keyframes).deep.eq([from, to]);
    expect(action.before).deep.eq(before);
    expect(action.after).deep.eq(after);
    expect(JSON.parse(JSON.stringify(config))).deep.eq(config);
  });

  it('只给 to 时保持起点未指定，多段关键帧保持顺序且继承 transition', () => {
    const frames = Object.freeze([
      Object.freeze({ scale: 1 }),
      Object.freeze({ scale: 1.2 }),
      Object.freeze({ scale: 1 }),
    ]);
    const { config } = collect(page(
      <Player transition={{ duration: 900, delay: 10 }}>
        <Step transition={{ duration: 400 }}>
          <Animate target="title" to={{ color: 'red', margin: undefined }} />
          <Animate target="title" keyframes={frames} transition={{ delay: 0 }} />
        </Step>
      </Player>,
    ));
    const [single, multiple] = config.sections[0].steps[0].actions;
    expect(single.keyframes).deep.eq([{ color: 'red' }]);
    expect(single.start).eq(10);
    expect(single.transition.duration).eq(400);
    expect(multiple.keyframes).deep.eq(frames);
    expect(multiple.start).eq(0);
    expect(multiple.transition.duration).eq(400);
  });

  it('作者后续修改关键帧时，已生成的配置不变', () => {
    const keyframes = [{ scale: 1 }, { scale: 2 }];
    const before: AnimationState = { display: 'block' };
    const { config } = collect(page(
      <Player><Step><Animate target="title" keyframes={keyframes} before={before} /></Step></Player>,
    ));
    keyframes[1].scale = 9;
    before.display = 'none';
    const action = config.sections[0].steps[0].actions[0];
    expect(action.keyframes).deep.eq([{ scale: 1 }, { scale: 2 }]);
    expect(action.before?.display).eq('block');
  });

  it('部分动作已登记后渲染失败，同一页面的下一轮收集仍干净', async () => {
    const context = renderContext();
    function Broken(): never {
      throw new Error('动作之后失败');
    }
    expect(() => collect(page(
      <Player>
        <Step>
          <FadeIn target="title" />
          <Broken />
        </Step>
      </Player>,
    ), context))
      .throw(/动作之后失败/);
    await rejects(() => callHook('beforeBuild', buildContext(context)), /范围尚未结束/);
    await callHook('afterReady', buildContext(context));
    const { config } = collect(<Slide><Section title="重试">成功</Section></Slide>, context);
    expect(config.sections).deep.eq([{ title: '重试', steps: [] }]);
  });
});

describe('不符合规范时构建报错', () => {
  const invalidTrees: [string, ReactNode, RegExp][] = [
    ['嵌套 Slide', <Slide><Section><Slide><Section>内页</Section></Slide></Section></Slide>, /Slide 不能嵌套/],
    ['嵌套 Section', <Slide><Section><Section>内页</Section></Section></Slide>, /Section 不能嵌套/],
    ['Section 没有 Slide', <Section>一页</Section>, /PPT 组件必须属于 Slide/],
    [
      '同页多个 Player',
      page(
        <>
          <Player><Step /></Player>
          <Player><Step /></Player>
        </>,
      ),
      /第 1 页发现多个 Player/,
    ],
    ['嵌套 Player', page(<Player><Player><Step><FadeIn target="title" /></Step></Player></Player>), /Player 不能嵌套/],
    [
      '动作位于 Step 之后',
      page(
        <Player>
          <Step />
          <FadeOut target="title" />
        </Player>,
      ),
      /必须属于 Step/,
    ],
    [
      'Step 位于 Player 之后',
      page(
        <>
          <Player><Step /></Player>
          <Step />
        </>,
      ),
      /Step 必须属于 Player/,
    ],
    [
      'Player 位于 Section 之后',
      <Slide>
        <Section>正文</Section>
        <Player><Step /></Player>
      </Slide>,
      /Player 必须属于一个 Section/,
    ],
    ['嵌套 Step', page(<Player><Step><Step><FadeIn target="title" /></Step></Step></Player>), /Step 不能嵌套/],
    ['空 Player', page(<Player>{null}</Player>), /至少需要一个 Step/],
  ];
  for (const [name, tree, message] of invalidTrees) {
    it(name, () => {
      expect(() => collect(tree)).throw(message);
    });
  }
});
