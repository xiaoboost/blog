import { ContentPage } from '../../components/content-page';
import { opening } from '../data';
import styles from './style.jss';

const title = '「书荒时还是可以看看的」';
const { advice } = opening.profile;

export function ReadingAdvice() {
  const c = styles.classes;
  return (
    <ContentPage label="序章 · 员丘给人推的书" title={title}
      lead={<>《{advice[0].title}》读到第 146 章，员丘决定弃书。写到末尾，又觉得书荒了倒也能看。</>}
      closing={<p className={c.question}>我在想啊，要是哪天这位尝遍百草的「神农」自己也书荒了，我能给他推荐一本什么小说呢？</p>}>
      <div className={c.reviews}>
        {advice.map(({ title, stars, date, quote }) => (
          <figure key={title}>
            <figcaption>
              <h3>《{title}》</h3>
              <time dateTime={date}>{date}</time>
              <span aria-label={`${stars} 星`}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
            </figcaption>
            <blockquote>{quote}</blockquote>
          </figure>
        ))}
      </div>
    </ContentPage>
  );
}
