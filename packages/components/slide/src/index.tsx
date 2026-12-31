import './slide/collect/plugin';

import { defineResources } from '@blog/context/runtime';
import assets from './index.script';

export { Slide } from './slide/slide';
export { Section } from './slide/section';
export { Table, type TableColumn, type TableProps } from './table';
export { Sign, type SignProps } from './sign';
export type { SlideProps, SectionProps } from './slide/types';
export type { VisualProps, Alignment } from './types';
export * from './typo';
export * from './layout';
export * from './animation';

export const resources = defineResources(assets);
