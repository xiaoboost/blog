import { ChapterIntro } from '../../components/chapter-intro';

export function Afterword() {
  return (
    <ChapterIntro label="谢谢你看到这里" title="写在最后" chapter={false}>
      <p>在大肥鱼的帮助下，总算把这篇文章写完了。</p>
      <p>「动画真的没以前好看了吗？」网上为这事吵了很多年，我也算是做了点微小的工作。</p>
    </ChapterIntro>
  );
}
