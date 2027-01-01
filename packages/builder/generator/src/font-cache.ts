import { getAccessor } from '@blog/context/runtime';
import { FontBucket } from '@blog/node';

/** 每轮构建创建一次，站点和所有页面共享这份字体缓存 */
export const fontCache = FontBucket.createCache(getAccessor);
