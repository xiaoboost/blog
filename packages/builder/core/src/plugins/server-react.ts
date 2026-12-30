import { createRequire } from 'node:module';
import type { BuilderPlugin } from '@blog/types';

export interface ServerReactOption {
  production: boolean;
}

/** 服务端 React 由 Node 加载，独立于页面和浏览器脚本的编译模式。 */
export const ServerReact = ({ production }: ServerReactOption): BuilderPlugin => ({
  name: 'server-react',
  apply({ options }) {
    if (options.entry !== require.resolve('@blog/builder-generator')) {
      return;
    }

    const load = createRequire(options.entry);

    // 宿主已加载 React 时沿用它的选择，避免同一进程混用两套运行时。
    if (load.cache[load.resolve('react')]) {
      return;
    }

    // React 在首次 require 时选择版本。同步加载完相关入口后立即恢复环境。
    const env: { NODE_ENV?: string } = process.env;
    const previous = env.NODE_ENV;
    try {
      env.NODE_ENV = production ? 'production' : 'development';
      load('react');
      load('react/jsx-runtime');
      load('react-dom');
      load('react-dom/server');
    }
    finally {
      if (previous === undefined) {
        delete env.NODE_ENV;
      }
      else {
        env.NODE_ENV = previous;
      }
    }
  },
});
