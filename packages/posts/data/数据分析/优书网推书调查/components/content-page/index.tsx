import { Center, Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import type { ReactNode } from 'react';
import sharedStyles from '../../pages/shared.jss';
import { PageTitle } from '../page-title';
import styles from './style.jss';

interface ContentPageProps {
  label: string;
  title: string;
  lead?: ReactNode;
  leadClassName?: string;
  children: ReactNode;
  /** 书架、网格等自己分配剩余高度的内容可关闭居中。 */
  centered?: boolean;
  closing?: ReactNode;
  note?: ReactNode;
}

export function ContentPage({
  label, title, lead, leadClassName, children, centered = true, closing, note,
}: ContentPageProps) {
  const c = styles.classes;
  return (
    <Section title={title} className={sharedStyles.classes.page}>
      <PageLayout className={c.layout}>
        <header>
          <Eyebrow>{label}</Eyebrow>
          <PageTitle>{title}</PageTitle>
          {lead && <p className={leadClassName ?? c.lead}>{lead}</p>}
        </header>
        {centered ? <Center flex={1}>{children}</Center> : children}
        {closing && <div className={c.closing}>{closing}</div>}
        {note && <footer className={c.note}>{note}</footer>}
      </PageLayout>
    </Section>
  );
}
