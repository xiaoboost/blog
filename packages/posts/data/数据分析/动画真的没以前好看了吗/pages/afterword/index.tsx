import { ChapterIntro } from '../../components/chapter-intro';

export function Afterword() {
  return (
    <ChapterIntro label="谢谢你看到这里" title="写在最后" chapter={false}>
      <p>网上总有人争论，到底是动画没以前好看了，还是观众变了，欣赏不了当年的神作？</p>
      <p>光靠各自的印象总少了点说服力，于是在大肥鱼的帮助下，做了这份简单的数据分析。</p>
      <p>在 Bangumi 上，低分番确实多了，高分番里续作占的比例也更大了。追番留评的主力换了一批，大家在乎的点跟以前不一样。就连同样一句「好看」，今天也往往换不来当年的分数。</p>
      <p>当然，动画到底好不好看，数据给不出标准答案，也判不了哪一代的眼光更高明。Bangumi 终究只是看动画人群里的一小块切片，下次再聊起这个话题时，希望这些数字能多提供一点实在的参考吧~</p>
    </ChapterIntro>
  );
}
