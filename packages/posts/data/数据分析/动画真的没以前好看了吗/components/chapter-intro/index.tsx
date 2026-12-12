import { Box, Eyebrow, Flex, PageLayout, Section } from '@blog/mdx-slide';
import type { ReactNode } from 'react';
import sharedStyles from '../../pages/shared.jss';
import { PageTitle } from '../page-title';
import styles from './style.jss';

interface ChapterIntroProps {
  label: string;
  title: string;
  chapter?: boolean;
  children: ReactNode;
}

export function ChapterIntro({ label, title, chapter = true, children }: ChapterIntroProps) {
  return (
    <Section title={title} chapter={chapter && `${label} · ${title}`} className={sharedStyles.classes.page}>
      <PageLayout>
        <Flex direction="column" justify="center" height="100%">
          <Box width="100%" className={styles.classes.chapter}>
            <Eyebrow className={styles.classes.label} marginBottom={0}>{label}</Eyebrow>
            <PageTitle>{title}</PageTitle>
            <div className={styles.classes.description}>{children}</div>
          </Box>
        </Flex>
      </PageLayout>
    </Section>
  );
}
