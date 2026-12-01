import React, { type ComponentPropsWithoutRef } from 'react';
import { useOptimizedSvg } from './use-optimized-svg';

export interface ChartProps extends Omit<ComponentPropsWithoutRef<'svg'>, 'width' | 'height'> {
  /** 绘图宽度 */
  width: number;
  /** 绘图高度 */
  height: number;
  /** 优化静态 SVG */
  optimize?: boolean;
}

/** 图表画布 */
export function Chart({
  width,
  height,
  children,
  style,
  optimize = true,
  ...props
}: ChartProps) {
  const svgProps = {
    xmlns: 'http://www.w3.org/2000/svg',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    ...props,
    style: { maxWidth: '100%', height: 'auto', ...style },
  };
  const html = useOptimizedSvg(children, svgProps, optimize);

  if (html !== undefined) {
    return <svg {...svgProps} dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return (
    <svg {...svgProps}>
      {children}
    </svg>
  );
}
