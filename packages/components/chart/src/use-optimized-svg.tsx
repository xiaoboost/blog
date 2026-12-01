import { RenderContext, useRenderContext } from '@blog/context/runtime';
import React, { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { optimizeSvgContents } from './optimize-svg';

/** 构建时优化静态图层；开发及预构建阶段保留原来的 React 子树。 */
export function useOptimizedSvg(
  children: ReactNode,
  svgProps: ComponentPropsWithoutRef<'svg'>,
  enabled: boolean,
): string | undefined {
  const context = useRenderContext();
  const id = useId();

  if (!enabled || context?.dev || context?.isPreBuild) {
    return undefined;
  }

  const source = renderToStaticMarkup(
    <RenderContext.Provider value={context}>
      <svg {...svgProps}>{children}</svg>
    </RenderContext.Provider>,
    { identifierPrefix: `chart-${id}-` },
  );

  return optimizeSvgContents(source);
}
