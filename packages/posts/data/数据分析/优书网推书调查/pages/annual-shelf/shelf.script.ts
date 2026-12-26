import { ModuleLoader } from '@blog/context/web';
import { bookLabel, rankings, spineSize, years } from './ranking';

function active() {
  const root = document.querySelector<HTMLElement>('[data-annual-shelf]');
  if (!root) return () => {};

  const events = new AbortController();
  const { signal } = events;
  const slider = root.querySelector('input')!;
  const ticks = root.querySelectorAll<HTMLButtonElement>('[data-year]');
  const spines = root.querySelectorAll<HTMLButtonElement>('[data-book]');
  const history = root.querySelectorAll<HTMLElement>('[data-current]');
  const position = root.querySelector<HTMLElement>('[data-position]')!;
  const title = root.querySelector('h3')!;
  const author = root.querySelector<HTMLElement>('[data-author]')!;
  const count = root.querySelector('strong')!;
  const currentBooks = () => rankings[slider.valueAsNumber - years[0]].list;

  function select(index: number) {
    const book = currentBooks()[index];
    const peak = Math.max(...book.people);
    spines.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    position.textContent = `${slider.value} 年 · 第 ${book.rank} 名`;
    title.textContent = `《${book.title}》`;
    author.textContent = book.author;
    count.textContent = book.count.toLocaleString('zh-CN');
    history.forEach((bar, i) => {
      bar.style.height = `${100 * book.people[i] / peak}%`;
      bar.title = `${years[i]} 年，${book.people[i]} 人`;
      bar.dataset.current = String(years[i] === slider.valueAsNumber);
    });
    history[0].parentElement!.setAttribute('aria-label', Array.from(history, bar => bar.title).join('，'));
  }

  function showYear() {
    const books = currentBooks();
    ticks.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.year === slider.value)));
    spines.forEach((button, i) => {
      const book = books[i];
      button.setAttribute('aria-label', bookLabel(book));
      const name = button.querySelector('span')!;
      name.textContent = book.title;
      name.style.fontSize = `${spineSize(book.title)}px`;
      button.querySelector('b')!.textContent = String(book.rank);
    });
    select(0);
  }

  slider.addEventListener('input', showYear, { signal });
  ticks.forEach(button => button.addEventListener('click', () => {
    slider.value = button.dataset.year!;
    showYear();
  }, { signal }));
  spines.forEach((button, i) => button.addEventListener('click', () => select(i), { signal }));
  showYear();
  return () => events.abort();
}

const script = document.currentScript;
const currentScript = script?.getAttribute('data-script-src') ?? script?.getAttribute('src');
if (ModuleLoader && currentScript) {
  ModuleLoader.install({ currentScript, active });
}
else {
  active();
}
