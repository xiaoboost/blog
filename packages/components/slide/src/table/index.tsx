import { stringifyClass } from '@xiao-ai/utils';
import type { ComponentPropsWithoutRef, Key, ReactNode } from 'react';
import styles from './style.jss';

export interface TableColumn<Row> {
  key: string;
  heading: ReactNode;
  render: (row: Row) => ReactNode;
  rowHeader?: boolean;
  className?: string;
}

export interface TableProps<Row> extends Omit<ComponentPropsWithoutRef<'table'>, 'children'> {
  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  rowKey: (row: Row) => Key;
}

/** 幻灯片数据表。列可以渲染文本、数值或自定义内容。 */
export function Table<Row>({
  rows,
  columns,
  rowKey,
  className,
  ...props
}: TableProps<Row>) {
  return (
    <table {...props} className={stringifyClass(styles.classes.table, className)}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} scope="col" className={column.className}>{column.heading}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)}>
            {columns.map((column) => column.rowHeader
              ? <th key={column.key} scope="row" className={column.className}>{column.render(row)}</th>
              : <td key={column.key} className={column.className}>{column.render(row)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
