import { rejects } from 'node:assert/strict';
import { callHook } from '@blog/context/runtime';
import { describe, expect, it } from '@blog/test-toolkit';
import React from 'react';
import {
  FadeIn,
  Player,
  Sequence,
  Step,
} from '../animation';
import { Section } from '../slide/section';
import { Slide } from '../slide/slide';
import {
  buildContext,
  page,
  renderContext,
  renderPage,
} from './fixtures';

describe('动画资源构建插件', () => {
  it('构建时分别发布静态和动画幻灯片的完整配置，正式渲染不覆盖配置', async () => {
    const first = renderContext();
    const second = renderContext();
    const build = buildContext(first, second);
    await callHook('afterReady', build);
    renderPage(
      <Slide>
        <Section>开场</Section>
        <Section><Player><Step><FadeIn target="last" /></Step></Player></Section>
      </Slide>, first);
    renderPage(<Slide><Section title="静态页" chapter>正文</Section></Slide>, second);
    expect(first.page.getBrowserConfig()).deep.eq({});
    expect(first.page.data.post.config).deep.eq({});

    await callHook('beforeBuild', build);
    const config = first.page.data.post.config.slide!;
    expect(config.sections).length(2);
    expect(config.sections[0].steps).length(0);
    expect(config.sections[1].steps[0].actions[0].target).eq('last');
    expect(first.page.getBrowserConfig().slide).deep.eq(config);
    expect(second.page.data.post.config.slide?.sections).deep.eq([{ title: '静态页', chapter: '静态页', steps: [] }]);
    expect(first.page.getAssets()).length(0);
    expect(first.page.getPreScripts()).length(0);

    renderPage(page(null), { ...first, isPreBuild: false });
    expect(first.page.data.post.config.slide?.sections).length(2);
  });

  it('拒绝同页第二个 Slide', () => {
    expect(() => renderPage(
      <>
        {page(null)}
        {page(null)}
      </>, renderContext())).throw(/只能包含一个 Slide/);
  });

  it('空 Slide 的完整性校验在 beforeBuild 执行', async () => {
    const context = renderContext();
    const build = buildContext(context);
    await callHook('afterReady', build);
    expect(() => renderPage(<Slide>{null}</Slide>, context)).not.throw();
    await rejects(() => callHook('beforeBuild', build), /至少一个 Section/);
    expect(context.page.getBrowserConfig()).deep.eq({});
  });

  it('编排错误在 beforeBuild 报错，不发布半成品，下一轮可正常构建', async () => {
    const context = renderContext();
    const build = buildContext(context);
    await callHook('afterReady', build);
    expect(() => renderPage(page(
      <Player>
        <Step>
          <FadeIn target="title" />
          <Sequence at={{ ref: 'missing', edge: 'end' }} />
        </Step>
      </Player>,
    ), context)).not.throw();
    await rejects(() => callHook('beforeBuild', build), /引用.*无效/);
    expect(context.page.getBrowserConfig()).deep.eq({});
    expect(context.page.data.post.config).deep.eq({});

    await callHook('afterReady', build);
    renderPage(page(<Player><Step><FadeIn target="fixed" /></Step></Player>), context);
    await callHook('beforeBuild', build);
    expect(context.page.getBrowserConfig().slide!.sections[0].steps[0].actions[0].target).eq('fixed');
  });

  it('新一轮构建清理旧配置，删除 Slide 后不会复用旧数据', async () => {
    const context = renderContext();
    const build = buildContext(context);
    await callHook('afterReady', build);
    renderPage(page(<Player><Step><FadeIn target="old" /></Step></Player>), context);
    await callHook('beforeBuild', build);
    expect(context.page.getBrowserConfig().slide!.sections[0].steps[0].actions[0].target).eq('old');
    await callHook('afterReady', build);
    expect(context.page.data.post.config.slide).eq(undefined);
    renderPage(<div>已删除 Slide</div>, context);
    await rejects(() => callHook('beforeBuild', build), /必须包含一个 Slide/);
    expect(context.page.data.post.config.slide).eq(undefined);
  });

  it('普通文章不需要 Slide，也不附加幻灯片配置', async () => {
    const context = renderContext();
    context.page.data.post.data.template = 'post';
    const build = buildContext(context);
    await callHook('afterReady', build);
    renderPage(<div>文章</div>, context);
    await callHook('beforeBuild', build);
    expect(context.page.data.post.config).deep.eq({});
    expect(context.page.getBrowserConfig()).deep.eq({});
  });
});
