import { describe, expect, it } from '@blog/test-toolkit';
import { renderToStaticMarkup } from 'react-dom/server';
import { Table } from '../table';

describe('Slide 表格', () => {
  it('将列定义渲染为列标题、行标题和对应的数据单元格', () => {
    const html = renderToStaticMarkup(
      <Table
        aria-label="发行数量"
        rows={[{ year: 1991, count: 43 }]}
        rowKey={(row) => row.year}
        columns={[
          {
            key: 'year',
            heading: '年份',
            rowHeader: true,
            render: (row) => row.year,
          },
          { key: 'count', heading: '部数', render: (row) => <strong>{row.count}</strong> },
        ]}
      />,
    );
    expect(html).include('aria-label="发行数量"').include('<th scope="col">年份</th>');
    expect(html).include('<th scope="row">1991</th><td><strong>43</strong></td>');
  });
});
