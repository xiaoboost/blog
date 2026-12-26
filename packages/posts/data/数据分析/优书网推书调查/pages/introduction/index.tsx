import { Box, Center, Eyebrow, PageLayout, Section, Sign } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import { formatNumber, opening } from '../data';
import sharedStyles from '../shared.jss';
import styles from './style.jss';

const title = '书荒了，有什么好看的小说推荐吗？';

export function Introduction() {
  return (
    <Section title={title} className={sharedStyles.classes.page}>
      <PageLayout>
        <Center>
          <Box width="100%" padding="0 0 25px" className={styles.classes.cover}>
            <Eyebrow marginBottom={36}>优书网读者观察 · 2011〜2024</Eyebrow>
            <PageTitle as="h1">{title}</PageTitle>
            <div className={styles.classes.lead}>
              <p>在优书网的 172 万多条书评里，有位书友一年给 <strong>{formatNumber(opening.stars[0])} 本</strong>小说打了一星。</p>
              <p>要是让我给这位如此严苛的读者推一本书，要怎么选呢？</p>
            </div>
            <Sign style={{ marginTop: 72 }} />
          </Box>
        </Center>
      </PageLayout>
    </Section>
  );
}
