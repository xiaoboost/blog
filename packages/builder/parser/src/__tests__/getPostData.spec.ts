import assert from 'node:assert/strict';
import { expect, describe, it } from '@blog/test-toolkit';
import { getPostData } from '../post';

describe('getPostData', () => {
  it('保留正文和发布设置，按 UTC 解析两种日期格式', async () => {
    const content = "import { MathBlock } from '@blog/mdx-katex';\n\n<MathBlock>test</MathBlock>";
    const data = await getPostData(
      `---\ntitle: 标题\ncreate: 2045/01/01\nupdate: 2045-01-02\npathname: posts/test\npublic: false\ncoverImage: ./cover.jpg\n---\n\n${content}`,
      '/test/test.md',
    );
    expect(data.content).eq(content);
    expect(data.template).eq('post');
    expect(data.pathname).eq('posts/test');
    expect(data.public).false;
    expect(data.coverImage).eq('./cover.jpg');
    expect(data.create).eq(Date.UTC(2045, 0, 1));
    expect(data.update).eq(Date.UTC(2045, 0, 2));
  });

  it('没有 update 时与 create 保持一致，不读取文件 mtime', async () => {
    const data = await getPostData(
      '---\ntitle: 标题\ncreate: 2045/01/01\n---\n\n正文',
      '/test/not-exists.md',
    );
    expect(data.update).eq(data.create);
    expect(data.coverImage).eq(null);
  });

  it('格式、必填字段、日期和 LSP 配置有误时指出源文件', async () => {
    const file = '/test/broken.mdx';
    const invalid = [
      '',
      '---\npublic: false\n---\n正文',
      '---\ntitle: 标题\ncreate: 2045/02/30\n---\n正文',
      '---\ntitle: 标题\ncreate: 2045/01/01\nlsp: "false"\n---\n正文',
    ];
    for (const source of invalid) {
      await assert.rejects(
        () => getPostData(source, file),
        { message: /\/test\/broken\.mdx/ },
        source,
      );
    }
  });
});
