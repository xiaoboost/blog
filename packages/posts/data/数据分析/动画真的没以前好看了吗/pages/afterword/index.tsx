import { ChapterIntro } from '../../components/chapter-intro';

export function Afterword() {
  return (
    <ChapterIntro label="谢谢你看到这里" title="写在最后" chapter={false}>
      <p>网上总有人争论，到底是动画没以前好看了，还是观众变了，欣赏不了当年的神作？</p>
      <p>光靠各自的印象总少了点说服力，于是在大肥鱼的帮助下，做了这份简单的数据分析。</p>
      <p>至少对 Bangumi 的网友来说，两种说法都有一定道理。现在的动画确实不如过去了，追番的观众也确实换了一批，新时代观众的喜好和厌恶，跟过去的宅宅们也确实不同。</p>
      <p>不过数据只能看清变化，判不了哪一代的眼光更高明。Bangumi 终究也只是看动画人群里的一小块切片，下次再聊起这个话题时，希望这些数字能多提供一点实在的参考吧~</p>
    </ChapterIntro>
  );
}
