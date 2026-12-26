import { Grid } from '@blog/mdx-slide';
import { ContentPage } from '../../components/content-page';
import { RatingBars } from '../../components/rating-bars';
import { community, formatMonth, formatNumber, opening, total } from '../data';
import { total as yuanqiuTotal } from '../chapter-taste/yuanqiu-a25.json';
import styles from './style.jss';

const title = '一位叫「员丘」的书友';
const { stars, profile } = opening;
const { firstMonth, lastMonth, meanLength, oneStarMean, protagonist } = profile;

export function ReaderProfile() {
  const c = styles.classes;
  return (
    <ContentPage label="序章 · 给这位书友推本书" title={title}
      leadClassName={c.activity}
      lead={<>活跃于 {formatMonth(firstMonth)} 至 {formatMonth(lastMonth)}</>}
      centered={false}>
      <Grid columns="1fr 624px" gap={56} align="center" flex={1}>
        <div className={c.story}>
          <p>这不到一年里，员丘一共评了 {formatNumber(yuanqiuTotal)} 本书，其中 <strong>{formatNumber(total(stars))} 本</strong>都集中在 2024 年这大半年，光一星就有 <strong>{formatNumber(stars[0])} 本</strong>。我当时想着，这一星也太多了，别是什么水军吧？</p>
          <p>翻了好些书评才发现，这老哥还真是一本本看，一篇篇写。平均每篇 <strong>{meanLength} 字</strong>，一星书评也有 {oneStarMean} 字，里头 <strong>{community.reasons} 篇</strong>还工工整整写着「弃书理由」。真是个尝百草的神农啊。</p>
        </div>
        <div>
          <h3>员丘在 2024 年给这些书打的分</h3>
          <RatingBars stars={stars} label="员丘在 2024 年的书评" />
        </div>
      </Grid>
      <div className={c.openings}>
        <p>员丘写书评，习惯先交代一下男主是谁。光是拿「男主」两个字起头的，就有 {formatNumber(protagonist.starts)} 篇。</p>
        {protagonist.firstLines.map(({ title, stars, quote }) => (
          <figure key={title}>
            <figcaption>
              《{title}》
              <span aria-label={`${stars} 星`}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
            </figcaption>
            <blockquote>{quote}</blockquote>
          </figure>
        ))}
      </div>
    </ContentPage>
  );
}
