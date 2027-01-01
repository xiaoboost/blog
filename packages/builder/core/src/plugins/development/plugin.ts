import { type Server as HTTPServer, createServer } from 'http';
import path from 'path';
import { type AssetData, type BuilderPlugin } from '@blog/types';
import { remove, delay } from '@xiao-ai/utils';
import Koa from 'koa';
import Ws from 'koa-websocket';

import type { WebSocket } from 'ws';
import { staticServe, transformServe } from './middleware';
import {
  type HMRData,
  type DevOptions,
  HMRKind,
  HMRUpdateKind,
} from './types';
import { isFileEqual, getHtmlDiff, getAllLocalIp } from './utils';

const pluginName = 'development';

/** 获取文件差异 */
function getFilesDiff(files: AssetData[], vfs: Map<string, Buffer>) {
  const data: HMRData = {
    kind: HMRKind.Update,
    updates: [],
  };

  for (const file of files) {
    const oldFile = vfs.get(file.path);

    if (!oldFile || isFileEqual(oldFile, file.content)) {
      continue;
    }

    const ext = path.extname(file.path);

    if (ext === '.js') {
      data.updates.push({
        kind: HMRUpdateKind.JS,
        path: file.path,
        code: file.content.toString(),
      });
    }
    else if (ext === '.css') {
      data.updates.push({
        kind: HMRUpdateKind.CSS,
        path: file.path,
      });
    }
    else if (ext === '.html') {
      data.updates.push(...getHtmlDiff(oldFile.toString(), file.content.toString(), file.path));
    }
  }

  return data;
}

/** 向前端广播数据 */
function broadcast(sockets: WebSocket[], data: HMRData) {
  for (const socket of sockets) {
    socket.send(JSON.stringify(data));
  }
}

export const Development = (opt?: DevOptions): BuilderPlugin => ({
  name: pluginName,
  apply(builder) {
    const {
      options: { watch, hmr },
      logger,
    } = builder;

    if (!watch) {
      return;
    }

    const app = Ws(new Koa());
    const vfs = new Map<string, Buffer>();
    const sockets: WebSocket[] = [];
    const port = opt?.port ?? 6060;

    let server: HTTPServer | undefined = createServer(app.callback());

    if (hmr) {
      app.use(transformServe(vfs, builder)).use(staticServe(vfs, builder)).listen(port);
      app.ws.server?.on('connection', (socket: WebSocket) => {
        sockets.push(socket);

        socket.on('message', (data: any) => {
          logger.info(`接收消息: ${JSON.stringify(data.toString())}`);
        });

        socket.on('close', () => {
          remove(sockets, socket);
        });
      });
    }
    else {
      app.use(staticServe(vfs, builder)).listen(port);
    }

    builder.hooks.success.tapPromise(pluginName, async () => {
      const assets = builder.getAssets();
      const ips = getAllLocalIp().map((ip) => `http://${ip}:${port}/`);
      const log = () => logger.info(`网站已生成，部署至：${ips.join(', ')}`);
      const diff = hmr ? getFilesDiff(assets, vfs) : undefined;

      // 清理上一轮产物
      vfs.clear();

      for (const file of assets) {
        vfs.set(file.path, file.content);
      }

      if (!hmr) {
        log();
        return;
      }

      return delay().then(() => {
        if (diff && 'updates' in diff && diff.updates.length > 0) {
          broadcast(sockets, diff);
        }

        log();
      });
    });

    builder.hooks.done.tapPromise(pluginName, () => {
      sockets.forEach((socket) => socket.terminate());
      sockets.length = 0;

      return new Promise<void>((resolve) => {
        if (server) {
          server.close(() => {
            server = undefined;
            resolve();
          });
        }
        else {
          resolve();
        }
      });
    });
  },
});
