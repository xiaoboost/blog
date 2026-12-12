import type { ReactNode } from 'react';
import type { VisualProps } from '../types';

export interface SlideProps extends VisualProps {
  children: ReactNode;
}

export interface SectionProps extends VisualProps {
  children: ReactNode;
  title?: string;
  /** true 使用本页标题，也可以直接传入目录名称。 */
  chapter?: boolean | string;
}
