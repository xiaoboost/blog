import assert from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  it,
} from 'mocha';
import { LanguageService } from '../plugins/type-checker/server/server';

describe('Watch 类型检查', () => {
  let root: string;
  let server: LanguageService;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'blog-watch-types-'));
  });

  afterEach(async () => {
    server?.dispose();
    await rm(root, { recursive: true, force: true });
  });

  async function start(files: Record<string, string>) {
    for (const [name, content] of Object.entries(files)) {
      await writeFile(join(root, name), content);
    }

    await writeFile(join(root, 'tsconfig.json'), JSON.stringify({
      files: Object.keys(files),
      compilerOptions: { strict: true, types: [], noEmit: true },
    }));
    server = new LanguageService({
      basePath: root,
      configFile: 'tsconfig.json',
      configOverwrite: {},
      typescriptPath: require.resolve('typescript'),
    });
  }

  async function edit(name: string, content: string) {
    const file = join(root, name).replaceAll('\\', '/');
    await writeFile(file, content);
    server.filesChanged(file);
  }

  it('忽略图片、字体和目录事件，仍检查修改后的源码', async () => {
    const image = join(root, 'image.svg');
    const font = join(root, 'font.woff2');
    const pages = join(root, 'pages');
    await mkdir(pages);
    await writeFile(image, '<svg><text>resource</text></svg>');
    await writeFile(font, Buffer.from([
      0,
      1,
      2,
      255,
    ]));
    await start({ 'entry.ts': 'export const value: number = 1;' });
    assert.deepEqual(server.getDiagnostics(), []);
    server.filesChanged(image, font, pages);
    assert.deepEqual(server.getDiagnostics(), []);

    await edit('entry.ts', 'export const value: number = "invalid";');
    assert.ok(server.getDiagnostics().some((error) => error.name === 'TS2322'));
  });

  it('导出类型变化时重新检查引用者，修改无关文件不会丢失历史错误', async () => {
    const original = 'export const value = 1;';
    await start({
      'dep.ts': original,
      'entry.ts': 'import { value } from "./dep"; export const count: number = value;',
      'other.ts': 'export const other = 0;',
    });
    assert.deepEqual(server.getDiagnostics(), []);

    await edit('dep.ts', 'export const value = "invalid";');
    const errors = server.getDiagnostics();
    assert.equal(errors.length, 1);
    assert.equal(errors[0].name, 'TS2322');
    assert.ok(errors[0].filePath?.endsWith('entry.ts'));
    assert.deepEqual(server.getDiagnostics(), errors);

    await edit('other.ts', 'export const other = 2;');
    assert.deepEqual(server.getDiagnostics(), errors);
    await edit('dep.ts', original);
    assert.deepEqual(server.getDiagnostics(), []);
  });

  it('新增、重命名和删除文件时，诊断跟随当前路径', async () => {
    await start({ 'entry.ts': 'export const count = 1;' });
    assert.deepEqual(server.getDiagnostics(), []);
    const from = join(root, 'new.ts').replaceAll('\\', '/');
    const to = join(root, 'renamed.ts').replaceAll('\\', '/');
    const errorFiles = () => server.getDiagnostics().map((error) => error.filePath);

    await edit('new.ts', 'export const count: number = "invalid";');
    assert.deepEqual(errorFiles(), [from]);
    await rename(from, to);
    server.filesChanged(from, to);
    assert.deepEqual(errorFiles(), [to]);
    await rm(to);
    server.filesChanged(to);
    assert.deepEqual(server.getDiagnostics(), []);
  });

  it('跳过仅在导出声明时出现的 TS4094，仍报告语法错误并在修复后清除', async () => {
    const source = 'export const example = class { private value = 1; };';
    await start({ 'entry.ts': source });
    assert.deepEqual(server.getDiagnostics(), []);
    await edit('entry.ts', 'export const example = ;');
    assert.ok(server.getDiagnostics().some((error) => error.name === 'TS1109'));
    await edit('entry.ts', source);
    assert.deepEqual(server.getDiagnostics(), []);
  });
});
