import { describe, expect, it } from '@blog/test-toolkit';
import React, { type ReactNode } from 'react';
import {
  Player,
  Step,
  MoveIn,
  MoveOut,
  ScaleOut,
  RotateIn,
  WipeIn,
  WipeOut,
  Pulse,
} from '../animation';
import { collect, page } from './fixtures';

function action(effect: ReactNode) {
  const { config } = collect(page(<Player><Step>{effect}</Step></Player>));
  return config.sections[0].steps[0].actions[0];
}

describe('幻灯片动画效果', () => {
  const directions = [
    ['left', '-12px 0px', 'inset(0 100% 0 0)'],
    ['right', '12px 0px', 'inset(0 0 0 100%)'],
    ['top', '0px -12px', 'inset(0 0 100% 0)'],
    ['bottom', '0px 12px', 'inset(100% 0 0 0)'],
  ] as const;

  for (const [direction, translate, clipPath] of directions) {
    it(`${direction} 方向用于进入和退出，关闭 fade 时保留原透明度`, () => {
      const props = {
        target: 'title',
        direction,
        distance: 12,
        fade: false,
      };
      const enter = action(<MoveIn {...props} />);
      const exit = action(<MoveOut {...props} />);
      expect(enter.before).deep.include({ visibility: 'visible' });
      expect(enter.keyframes).deep.eq([{ translate }, { translate: '0px 0px' }]);
      expect(exit.keyframes).deep.eq([{ translate }]);
      expect(exit.after).deep.eq({ visibility: 'hidden' });
      expect(action(<WipeIn target="title" direction={direction} />).keyframes[0]).deep.eq({ clipPath });
      expect(action(<WipeOut target="title" direction={direction} />).keyframes[1]).deep.eq({ clipPath });
    });
  }

  it('独立的 translate / scale / rotate 不覆盖作者的 transform，保留 0 参数', () => {
    const { html, config } = collect(page(
      <Player>
        <Step>
          <MoveIn target="title" distance={0} fade={false} />
          <ScaleOut
            target="title"
            scale={0}
            origin="left top"
            fade={false}
          />
          <RotateIn target="title" angle={0} fade={false} />
        </Step>
      </Player>, <div id="title" style={{ transform: 'skewX(12deg)' }}>内容</div>));
    const [move, scale, rotate] = config.sections[0].steps[0].actions;
    expect(move.keyframes[0]).deep.eq({ translate: '0px 0px' });
    expect(scale.keyframes).deep.eq([{ scale: 0 }]);
    expect(scale.before).deep.eq({ transformOrigin: 'left top' });
    expect(rotate.keyframes).deep.eq([{ rotate: '0deg' }, { rotate: '0deg' }]);
    expect(html).include('transform:skewX(12deg)').not.include('<script');
  });

  it('Pulse 保持首尾状态并允许修改幅度、原点及动作时间', () => {
    const result = action(
      <Pulse
        target="title"
        scale={1.2}
        origin="right bottom"
        transition={{ duration: 0, delay: 0 }}
      />,
    );
    expect(result.keyframes).deep.eq([{ scale: 1 }, { scale: 1.2 }, { scale: 1 }]);
    expect(result.before).deep.eq({ transformOrigin: 'right bottom' });
    expect(result.start).eq(0);
    expect(result.transition.duration).eq(0);
  });
});
