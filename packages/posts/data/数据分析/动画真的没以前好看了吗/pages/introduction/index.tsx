import { Box, Center, Eyebrow, PageLayout, Section, Sign } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import sharedStyles from '../shared.jss';
import styles from './style.jss';

export function Introduction() {
  return (
    <Section title="动画真的没以前好看了吗？" className={sharedStyles.classes.page}>
      <PageLayout>
        <Center>
          <Box width="100%" padding="0 0 25px" className={styles.classes.cover}>
            <Eyebrow marginBottom={36}>Bangumi 评分观察 · 1980〜2026</Eyebrow>
            <PageTitle as="h1">动画真的没以前好看了吗？</PageTitle>
            <p className={styles.classes.lead}>
              万余部动画，三百多万条评论
              <br />
              翻开这些年的分数与短评，看看动画与观众都发生了什么变化
            </p>
            <Sign style={{ marginTop: 72 }} />
          </Box>
        </Center>
      </PageLayout>
    </Section>
  );
}
