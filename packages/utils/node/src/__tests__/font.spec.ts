import { Buffer } from 'buffer';
import { expect, describe, it } from '@blog/test-toolkit';
import { FontBucket } from '../font';

describe('FontBucket 字重声明', () => {
  it('显式字重同时用于字体声明和文字样式', async () => {
    const bucket = new FontBucket({
      fontContent: Buffer.from('font-fixture'),
      fontFamily: 'heading',
      fontWeight: 600,
    });
    bucket.addText('标题');
    await bucket.build({ format: ({ path }) => path, minify: false });
    expect(bucket.getFontFaceCss()).include('font-weight:600');
    expect(bucket.getClassNameCss()).include('font-weight:600');
  });

  it('未指定字重时声明常规字体，并保留原有元素的字重继承', async () => {
    const bucket = new FontBucket({
      fontContent: Buffer.from('font-fixture'),
      fontFamily: 'custom',
    });
    bucket.addText('正文');
    await bucket.build({ format: ({ path }) => path, minify: false });

    expect(bucket.getFontFaceCss()).include('font-weight:400;');
    expect(bucket.getClassNameCss()).not.include('font-weight');
  });
});
