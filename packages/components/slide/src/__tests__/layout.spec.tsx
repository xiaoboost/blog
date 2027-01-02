import { describe, expect, it } from '@blog/test-toolkit';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Box,
  Flex,
  Grid,
  Place,
  PageLayout,
  Background,
} from '../layout';
import { Eyebrow } from '../typo';

describe('幻灯片布局', () => {
  it('页内布局不新建幻灯片，保留作者间距和可访问属性', () => {
    const html = renderToStaticMarkup(
      <PageLayout aria-label="正文" padding={{ horizontal: 120 }} style={{ paddingLeft: 80 }}>
        <Background src="/cover.svg" />
        <Eyebrow marginBottom={0}>引言</Eyebrow>
      </PageLayout>,
    );
    expect(html).not.include('<section').not.include('data-slide-section');
    expect(html).include('aria-label="正文"').include('padding-left:80px').include('padding-right:120px');
    expect(html).include('aria-hidden="true"').include('alt=""');
    expect(html).include('margin-bottom:0').include('引言').not.match(/\s(?:marginBottom|padding)=/i);
  });

  it('显式的 false 和 0 能覆盖布局默认值', () => {
    const html = renderToStaticMarkup(
      <Flex wrap={false} gap={0}>
        <Grid columns={2} gap={24} columnGap={0} />
      </Flex>,
    );
    expect(html).include('flex-wrap:nowrap').include('gap:0');
    expect(html).include('column-gap:0').include('row-gap:24px');
  });

  it('保留 0，style 最后覆盖，盒子配置不泄漏到 DOM 属性', () => {
    const props = {
      className: 'custom-box',
      flex: 'fill' as const,
      radius: 12,
      padding: { horizontal: 0, vertical: 24 },
      border: { thickness: 0 },
      minWidth: 100,
      style: { minWidth: 200, borderRadius: 8 },
    };
    const html = renderToStaticMarkup(<Flex><Box {...props}>内容</Box></Flex>);
    expect(html).include('custom-box').include('min-width:200px');
    expect(html).include('padding-left:0').include('padding-right:0').include('padding-top:24px');
    expect(html).include('border-radius:8px').include('border-width:0');
    expect(html).not.match(/\s(?:radius|flex|padding|border)=/);
  });

  it('Place 的坐标保留 0 且不占用 transform，允许作者继续配置动画变换', () => {
    const html = renderToStaticMarkup(<Place x={0} y={0} style={{ transform: 'rotate(3deg)' }} />);
    expect(html).include('left:0').include('top:0').include('transform:rotate(3deg)');
  });
});
