import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import type { ReactNode } from 'react';
import styles from '../../pages/shared.jss';
import { PageTitle } from '../page-title';

interface AnalysisPageProps {
  eyebrow?: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
  note?: string;
}

export function ArchiveSource() {
  return <><a href="https://github.com/bangumi/Archive">Bangumi Wiki 归档</a>，截至 2026 年 12 月 2 日（北京时间）</>;
}

export function AnalysisPage({ eyebrow, title, description, children, note }: AnalysisPageProps) {
  return (
    <Section title={title} className={styles.classes.page}>
      <PageLayout className={styles.classes.layout}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <PageTitle>{title}</PageTitle>
        <p className={styles.classes.lead}>{description}</p>
        {children}
        {note && <footer className={styles.classes.note}>{note}</footer>}
      </PageLayout>
    </Section>
  );
}
